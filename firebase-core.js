const ALLOWED_GENRES = new Set([
  'Literary Fiction', 'Contemporary', 'Historical', 'Mystery',
  'Thriller', 'Horror', 'Psychological', 'Non-Fiction',
  'Fantasy', 'Sci-Fi', 'Action', 'Supernatural', 'Dark Fantasy',
  'Isekai / Regression', 'Murim / Martial Arts',
  'Xianxia / Cultivation', 'System / LitRPG',
  'Romance', 'Romantasy', 'Historical Romance',
  'Slice of Life', 'Comedy', 'Drama', 'BL / GL',
  // Legacy labels preserved for older saved books
  'Fiction', 'Academic', 'Dark', 'Manhwa', 'Manhua',
]);

const ALLOWED_TROPES = new Set([
  'Found Family', 'Slow Burn', 'Enemies to Lovers', 'Friends to Lovers',
  'Grumpy x Sunshine', 'Forced Proximity', 'Second Chance', 'Morally Grey',
  'Unreliable Narrator', 'Chosen One', 'Political Intrigue', 'Time Loop',
  'Academic Rivals', 'Overpowered MC', 'Revenge Arc', 'Cozy & Low-Stakes',
]);

const ALLOWED_FORMATS = new Set(['novel', 'webnovel', 'light-novel', 'manhwa', 'manhua', 'manga']);
const ALLOWED_RELEASE_STATUSES = new Set(['completed', 'ongoing', 'hiatus']);
const ALLOWED_UPDATE_DAYS = new Set(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
const ALLOWED_QUOTE_CARD_STYLES = new Set(['linen', 'parchment', 'botanical', 'candlelight', 'midnight', 'rose']);
const ALLOWED_STATUSES = new Set(['tbr', 'reading', 'read', 'dnf']);
const ALLOWED_LORE_CATEGORIES = new Set(['character', 'faction', 'place', 'term']);
const GENRE_LABEL_RE = /^[a-zA-Z0-9][a-zA-Z0-9 &/\-'()]*$/;
const MAX_CUSTOM_GENRES = 30;

function normalizeUpdateDays(raw) {
  if (!Array.isArray(raw)) return [];
  const order = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const picked = new Set();
  for (const item of raw) {
    if (typeof item === 'string') {
      const code = item.trim().toLowerCase();
      if (ALLOWED_UPDATE_DAYS.has(code)) picked.add(code);
    }
  }
  return order.filter(day => picked.has(day));
}

function sanitizeGenreLabel(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 32);
  if (!cleaned || !GENRE_LABEL_RE.test(cleaned)) return '';
  return cleaned;
}

function normalizeGenresList(raw, limit = 6) {
  if (!Array.isArray(raw)) return [];
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    const label = sanitizeGenreLabel(item);
    if (!label) continue;
    const key = label.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(label);
    if (out.length >= limit) break;
  }
  return out;
}

function normalizeCustomGenres(raw) {
  return normalizeGenresList(raw, MAX_CUSTOM_GENRES);
}

const ALLOWED_AVATARS = new Set([
  'default', 'sleepy-cat', 'tea-bunny', 'bookish-fox',
  'froggy-reader', 'cloud-bear', 'moon-owl',
]);

const OperationType = Object.freeze({
  CREATE: 'create',
  UPDATE: 'update',
  DELETE: 'delete',
  LIST: 'list',
  GET: 'get',
  WRITE: 'write',
});

export function createFirebaseClient({ firebaseApp, firebaseAuth, firebaseFirestore, firebaseConfig }) {
  const { initializeApp, getApps, getApp } = firebaseApp;
  const {
    getAuth,
    initializeAuth,
    setPersistence,
    browserLocalPersistence,
    indexedDBLocalPersistence,
    browserSessionPersistence,
    inMemoryPersistence,
    browserPopupRedirectResolver,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    signOut,
    onAuthStateChanged,
    onIdTokenChanged,
  } = firebaseAuth;
  const {
    getFirestore,
    doc,
    getDoc,
    getDocFromServer,
    setDoc,
    updateDoc,
    deleteDoc,
    collection,
    query,
    where,
    onSnapshot,
    serverTimestamp,
    writeBatch,
  } = firebaseFirestore;

  let initError = null;
  let app = null;
  let db = null;
  let auth = null;
  const googleProvider = new GoogleAuthProvider();
  googleProvider.setCustomParameters({ prompt: 'select_account' });

  try {
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
    try {
      auth = initializeAuth(app, {
        popupRedirectResolver: browserPopupRedirectResolver,
        persistence: [
          indexedDBLocalPersistence,
          browserLocalPersistence,
          browserSessionPersistence,
          inMemoryPersistence,
        ],
      });
    } catch {
      auth = getAuth(app);
      if (auth && typeof setPersistence === 'function') {
        setPersistence(auth, indexedDBLocalPersistence)
          .catch(() => setPersistence(auth, browserLocalPersistence))
          .catch(() => {});
      }
    }
  } catch (err) {
    initError = err instanceof Error ? err.message : String(err);
    console.error('Firebase initialization failed:', err);
  }

  /* ============================================================================
     Dual Auth Persistence Layer (IndexedDB primary + localStorage mirror)
     Stores Firebase Auth session metadata & ID tokens and validates them
     against Firebase Auth upon app load / mobile OAuth redirect return.
     ============================================================================ */
  const AUTH_IDB_NAME = 'ReadingNookAuthPersistence';
  const AUTH_IDB_VERSION = 1;
  const AUTH_IDB_STORE = 'auth_state';
  const AUTH_SESSION_RECORD_KEY = `rn_fb_session_${firebaseConfig?.projectId || 'default'}`;
  const AUTH_REDIRECT_RECORD_KEY = `rn_fb_oauth_pending_${firebaseConfig?.projectId || 'default'}`;
  const AUTH_PENDING_TTL_MS = 5 * 60 * 1000;

  let authIdbPromise = null;

  function openAuthPersistenceDb() {
    if (typeof indexedDB === 'undefined') return Promise.resolve(null);
    if (authIdbPromise) return authIdbPromise;

    authIdbPromise = new Promise(resolve => {
      try {
        const req = indexedDB.open(AUTH_IDB_NAME, AUTH_IDB_VERSION);
        req.onupgradeneeded = () => {
          const database = req.result;
          if (!database.objectStoreNames.contains(AUTH_IDB_STORE)) {
            database.createObjectStore(AUTH_IDB_STORE);
          }
        };
        req.onsuccess = () => {
          const database = req.result;
          database.onclose = () => {
            authIdbPromise = null;
          };
          database.onversionchange = () => {
            database.close();
            authIdbPromise = null;
          };
          resolve(database);
        };
        req.onerror = () => {
          authIdbPromise = null;
          resolve(null);
        };
        req.onblocked = () => {
          authIdbPromise = null;
          resolve(null);
        };
      } catch {
        authIdbPromise = null;
        resolve(null);
      }
    });
    return authIdbPromise;
  }

  function writeLocalMirror(key, value) {
    try {
      if (typeof localStorage === 'undefined') return;
      if (value === null || value === undefined) {
        localStorage.removeItem(key);
      } else {
        localStorage.setItem(key, JSON.stringify(value));
      }
    } catch {
      // Ignore storage quota or private-mode restrictions
    }
  }

  function readLocalMirror(key) {
    try {
      if (typeof localStorage === 'undefined') return null;
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
      return null;
    }
  }

  async function writePersistedRecord(key, value) {
    writeLocalMirror(key, value);
    const database = await openAuthPersistenceDb();
    if (!database) return;
    await new Promise(resolve => {
      try {
        const tx = database.transaction(AUTH_IDB_STORE, 'readwrite');
        tx.objectStore(AUTH_IDB_STORE).put(value, key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      } catch {
        authIdbPromise = null;
        resolve();
      }
    });
  }

  async function readPersistedRecord(key) {
    const database = await openAuthPersistenceDb();
    if (database) {
      const fromIdb = await new Promise(resolve => {
        try {
          const tx = database.transaction(AUTH_IDB_STORE, 'readonly');
          const req = tx.objectStore(AUTH_IDB_STORE).get(key);
          req.onsuccess = () => resolve(req.result && typeof req.result === 'object' ? req.result : null);
          req.onerror = () => resolve(null);
        } catch {
          authIdbPromise = null;
          resolve(null);
        }
      });
      if (fromIdb) {
        writeLocalMirror(key, fromIdb);
        return fromIdb;
      }
    }
    const fromLocal = readLocalMirror(key);
    if (fromLocal && database) {
      writePersistedRecord(key, fromLocal).catch(() => {});
    }
    return fromLocal;
  }

  async function deletePersistedRecord(key) {
    writeLocalMirror(key, null);
    const database = await openAuthPersistenceDb();
    if (!database) return;
    await new Promise(resolve => {
      try {
        const tx = database.transaction(AUTH_IDB_STORE, 'readwrite');
        tx.objectStore(AUTH_IDB_STORE).delete(key);
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
        tx.onabort = () => resolve();
      } catch {
        authIdbPromise = null;
        resolve();
      }
    });
  }

  function markPendingOAuthFlowSync(method) {
    const marker = {
      method: method === 'redirect' ? 'redirect' : 'popup',
      startedAt: Date.now(),
      origin: typeof window !== 'undefined' ? window.location.origin : '',
    };
    writeLocalMirror(AUTH_REDIRECT_RECORD_KEY, marker);
    writePersistedRecord(AUTH_REDIRECT_RECORD_KEY, marker).catch(() => {});
    return marker;
  }

  async function readPendingOAuthFlow() {
    const record = await readPersistedRecord(AUTH_REDIRECT_RECORD_KEY);
    if (!record || typeof record.startedAt !== 'number') return null;
    if (Date.now() - record.startedAt > AUTH_PENDING_TTL_MS) {
      await deletePersistedRecord(AUTH_REDIRECT_RECORD_KEY);
      return null;
    }
    return record;
  }

  async function clearPendingOAuthFlow() {
    await deletePersistedRecord(AUTH_REDIRECT_RECORD_KEY);
  }

  const AUTH_REVOKED_CODES = new Set([
    'auth/user-token-expired',
    'auth/user-disabled',
    'auth/invalid-user-token',
    'auth/user-not-found',
  ]);

  async function persistFirebaseUserSession(fbUser, forceRefresh = false) {
    if (!fbUser?.uid) return null;
    try {
      let tokenResult = typeof fbUser.getIdTokenResult === 'function'
        ? await fbUser.getIdTokenResult(forceRefresh)
        : { token: await fbUser.getIdToken(forceRefresh), expirationTime: null };

      let parsedExp = tokenResult?.expirationTime ? Date.parse(tokenResult.expirationTime) : NaN;
      // Only perform a network refresh when the cached token is missing or expiring within 5 minutes
      if (!forceRefresh && (!tokenResult?.token || (Number.isFinite(parsedExp) && parsedExp - Date.now() < 5 * 60 * 1000))) {
        try {
          tokenResult = typeof fbUser.getIdTokenResult === 'function'
            ? await fbUser.getIdTokenResult(true)
            : { token: await fbUser.getIdToken(true), expirationTime: null };
          parsedExp = tokenResult?.expirationTime ? Date.parse(tokenResult.expirationTime) : NaN;
        } catch (refreshErr) {
          if (AUTH_REVOKED_CODES.has(refreshErr?.code || '')) {
            throw refreshErr;
          }
          // Keep existing cached token if device is temporarily offline or waking up
        }
      }

      const expiresAt = Number.isFinite(parsedExp) ? parsedExp : Date.now() + 55 * 60 * 1000;
      const record = {
        uid: fbUser.uid,
        email: fbUser.email || '',
        displayName: fbUser.displayName || '',
        photoURL: sanitizeHttpsOrEmpty(fbUser.photoURL || '', 500),
        idToken: tokenResult?.token || '',
        expiresAt,
        providerId: 'google.com',
        projectId: firebaseConfig?.projectId || '',
        validatedAt: Date.now(),
      };
      await writePersistedRecord(AUTH_SESSION_RECORD_KEY, record);
      return record;
    } catch (err) {
      const code = err?.code || '';
      if (AUTH_REVOKED_CODES.has(code)) {
        await clearPersistedAuthSession();
        throw err;
      }
      return null;
    }
  }

  async function clearPersistedAuthSession() {
    await Promise.all([
      deletePersistedRecord(AUTH_SESSION_RECORD_KEY),
      deletePersistedRecord(AUTH_REDIRECT_RECORD_KEY),
    ]);
  }

  function getPersistedAuthHint() {
    const local = readLocalMirror(AUTH_SESSION_RECORD_KEY);
    if (!local || typeof local.uid !== 'string' || !local.uid) return null;
    return {
      uid: local.uid,
      email: local.email || '',
      displayName: local.displayName || '',
      photoURL: local.photoURL || '',
      expiresAt: Number(local.expiresAt) || 0,
      validatedAt: Number(local.validatedAt) || 0,
    };
  }

  async function validateStoredTokenWithFirebase(record) {
    if (!record?.idToken || !firebaseConfig?.apiKey) {
      return { valid: false, reason: 'missing-token' };
    }
    if (record.projectId && firebaseConfig.projectId && record.projectId !== firebaseConfig.projectId) {
      return { valid: false, reason: 'project-mismatch' };
    }
    try {
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseConfig.apiKey)}`;
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken: record.idToken }),
      });
      if (!res.ok) {
        const errBody = await res.json().catch(() => ({}));
        const reason = errBody?.error?.message || `HTTP_${res.status}`;
        return { valid: false, reason };
      }
      const data = await res.json();
      const matched = Array.isArray(data?.users)
        ? data.users.find(u => u && u.localId === record.uid)
        : null;
      if (!matched || matched.disabled) {
        return { valid: false, reason: 'user-mismatch-or-disabled' };
      }
      return {
        valid: true,
        profile: {
          uid: matched.localId,
          email: matched.email || record.email || '',
          displayName: matched.displayName || record.displayName || '',
          photoURL: sanitizeHttpsOrEmpty(matched.photoUrl || record.photoURL || '', 500),
        },
      };
    } catch {
      return { valid: false, reason: 'network-error', transient: true };
    }
  }

  function waitForFirebaseAuthHydration(timeoutMs = 3000) {
    if (!auth) return Promise.resolve(null);
    if (auth.currentUser) return Promise.resolve(auth.currentUser);
    return new Promise(resolve => {
      let settled = false;
      let unsub = () => {};
      const finish = user => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        try {
          unsub();
        } catch {
          // Ignore unsubscribe cleanup issues
        }
        resolve(user || auth.currentUser || null);
      };
      const timer = setTimeout(() => finish(auth.currentUser || null), timeoutMs);
      unsub = onAuthStateChanged(auth, user => {
        if (user) finish(user);
      });
    });
  }

  if (auth && typeof onIdTokenChanged === 'function') {
    onIdTokenChanged(auth, fbUser => {
      if (fbUser?.uid) {
        persistFirebaseUserSession(fbUser, false).catch(() => {});
      }
    });
  }

  let restoreSessionInFlight = null;

  async function restoreAndValidateAuthSession() {
    if (!auth) {
      return { status: 'uninitialized', user: null, error: initError };
    }
    if (restoreSessionInFlight) {
      return restoreSessionInFlight;
    }

    restoreSessionInFlight = (async () => {
      const pendingFlow = await readPendingOAuthFlow();
      let redirectUser = null;
      let redirectError = null;

      if (typeof getRedirectResult === 'function') {
        try {
          const redirectResult = await getRedirectResult(auth, browserPopupRedirectResolver);
          if (redirectResult?.user) {
            redirectUser = redirectResult.user;
          }
        } catch (err) {
          redirectError = err;
        }
      }

      if (typeof auth.authStateReady === 'function') {
        try {
          await auth.authStateReady();
        } catch {
          // Proceed with currentUser / persisted token checks
        }
      }

      const activeUser = redirectUser || auth.currentUser || null;
      if (activeUser) {
        try {
          await persistFirebaseUserSession(activeUser, false);
          await clearPendingOAuthFlow();
          return {
            status: 'authenticated',
            user: activeUser,
            source: redirectUser ? 'redirect' : 'firebase-sdk',
            redirectError: null,
          };
        } catch (tokenErr) {
          if (AUTH_REVOKED_CODES.has(tokenErr?.code || '')) {
            try {
              await signOut(auth);
            } catch {
              // Best-effort cleanup
            }
            await clearPersistedAuthSession();
            return {
              status: 'expired',
              user: null,
              source: 'firebase-validation',
              error: tokenErr,
            };
          }
          // Transient error (e.g. mobile browser waking offline): keep the active Firebase user signed in
          return {
            status: 'authenticated',
            user: activeUser,
            source: redirectUser ? 'redirect' : 'firebase-sdk-offline',
            redirectError: null,
          };
        }
      }

      // No live Firebase SDK user yet: inspect IndexedDB / localStorage token and validate against Firebase
      const persisted = await readPersistedRecord(AUTH_SESSION_RECORD_KEY);
      if (persisted?.idToken) {
        const validation = await validateStoredTokenWithFirebase(persisted);
        if (validation.valid) {
          // Token is genuinely valid in Firebase — wait for SDK IndexedDB hydration on mobile browsers
          const hydratedUser = await waitForFirebaseAuthHydration(3000);
          if (hydratedUser) {
            await persistFirebaseUserSession(hydratedUser, false).catch(() => {});
            await clearPendingOAuthFlow();
            return {
              status: 'authenticated',
              user: hydratedUser,
              source: 'persisted-token-hydrated',
              redirectError: null,
            };
          }
          return {
            status: 'session-needs-refresh',
            user: null,
            cachedProfile: validation.profile,
            source: 'persisted-token-validated',
            redirectError,
          };
        }

        if (validation.transient) {
          // Device is offline or switching networks — still allow local IndexedDB hydration to complete
          const hydratedOfflineUser = await waitForFirebaseAuthHydration(2000);
          if (hydratedOfflineUser) {
            return {
              status: 'authenticated',
              user: hydratedOfflineUser,
              source: 'offline-hydrated',
              redirectError: null,
            };
          }
          return {
            status: 'offline-cached',
            user: null,
            cachedProfile: {
              uid: persisted.uid,
              email: persisted.email || '',
              displayName: persisted.displayName || '',
              photoURL: persisted.photoURL || '',
            },
            source: 'persisted-offline',
            redirectError,
          };
        }

        await deletePersistedRecord(AUTH_SESSION_RECORD_KEY);
      }

      if (pendingFlow) {
        await clearPendingOAuthFlow();
        if (pendingFlow.method === 'redirect') {
          return {
            status: 'redirect-incomplete',
            user: null,
            source: 'redirect',
            redirectError,
          };
        }
      }

      return {
        status: redirectError ? 'redirect-error' : 'signed-out',
        user: null,
        source: 'none',
        redirectError,
      };
    })();

    try {
      return await restoreSessionInFlight;
    } finally {
      restoreSessionInFlight = null;
    }
  }

  function handleFirestoreError(error, operationType, path, debugContext = null) {
    const errInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: auth?.currentUser?.uid ?? null,
        email: auth?.currentUser?.email ?? null,
        emailVerified: auth?.currentUser?.emailVerified ?? null,
        isAnonymous: auth?.currentUser?.isAnonymous ?? null,
        tenantId: auth?.currentUser?.tenantId ?? null,
        providerInfo: auth?.currentUser?.providerData?.map(provider => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
      },
      operationType,
      path,
      ...(debugContext ? { debugContext } : {}),
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  }

  async function testConnection() {
    if (!db) return;
    try {
      await getDocFromServer(doc(db, 'test', 'connection'));
    } catch (error) {
      if (error instanceof Error && error.message.includes('the client is offline')) {
        console.error('Please check your Firebase configuration.');
      }
    }
  }
  testConnection();

  function sanitizeHttpsOrEmpty(raw, maxLen = 500) {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim();
    if (!trimmed) return '';
    if (/^(javascript|data|vbscript|file|blob|mailto|tel):/i.test(trimmed)) return '';
    const candidate = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/:?#].*)?$/.test(trimmed) ? `https://${trimmed}` : '');
    if (!candidate) return '';
    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
      if (!parsed.hostname || !parsed.hostname.includes('.')) return '';
      parsed.protocol = 'https:';
      const str = parsed.toString();
      return str.length <= maxLen ? str : '';
    } catch {
      return '';
    }
  }

  function normalizeProgressInt(val) {
    const num = Math.floor(Number(val));
    if (Number.isInteger(num) && num >= 0 && num <= 99999) return num;
    return 0;
  }

  function normalizeRereadCount(val) {
    const num = Math.floor(Number(val));
    if (Number.isInteger(num) && num >= 0 && num <= 99) return num;
    return 0;
  }

  function normalizeHalfStarRating(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return Math.min(5, Math.max(0, Math.round(num * 2) / 2));
  }

  function normalizeDateString(val) {
    if (typeof val !== 'string') return '';
    const trimmed = val.trim();
    return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(trimmed) ? trimmed : '';
  }

  function normalizeTropes(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      if (typeof item === 'string' && ALLOWED_TROPES.has(item) && !seen.has(item)) {
        seen.add(item);
        out.push(item);
        if (out.length >= 6) break;
      }
    }
    return out;
  }

  function normalizeBookForFirestore(book, uid) {
    const title = String(book.title || '').trim().slice(0, 180) || 'Untitled';
    const author = String(book.author || '').trim().slice(0, 120) || 'Unknown Author';
    const idNum = Number(book.id);
    const id = Number.isInteger(idNum) && idNum >= 1 ? idNum : Date.now();
    const format = ALLOWED_FORMATS.has(book.format) ? book.format : 'novel';
    const isSeries = Boolean(book.isSeries);
    const releaseStatus = ALLOWED_RELEASE_STATUSES.has(book.releaseStatus)
      ? book.releaseStatus
      : (format === 'novel' ? 'completed' : 'ongoing');
    const hiatusNote = format !== 'novel'
      ? String(book.hiatusNote || '').trim().slice(0, 140)
      : '';
    const updateDays = format !== 'novel' && releaseStatus === 'ongoing'
      ? normalizeUpdateDays(book.updateDays)
      : [];
    const progressCurrent = normalizeProgressInt(book.progressCurrent);
    const progressTotal = normalizeProgressInt(book.progressTotal);
    const cover = sanitizeHttpsOrEmpty(book.cover, 1000);
    const defaultLink = (format === 'manhwa' || format === 'manhua' || format === 'manga')
      ? `https://anilist.co/search/manga?search=${encodeURIComponent(title)}`
      : `https://www.amazon.in/s?k=${encodeURIComponent(`${title} ${author}`)}`;
    const shopUrl = sanitizeHttpsOrEmpty(book.shopUrl, 500) || defaultLink.slice(0, 500);

    const genres = normalizeGenresList(book.genres, 6);
    const tropes = normalizeTropes(book.tropes);
    const status = ALLOWED_STATUSES.has(book.status) ? book.status : 'tbr';
    const rating = normalizeHalfStarRating(book.rating);
    const note = String(book.note || '').trim().slice(0, 140);
    const startedDate = normalizeDateString(book.startedDate);
    const finishedDate = normalizeDateString(book.finishedDate);
    const rereadCount = normalizeRereadCount(book.rereadCount);
    const isPublic = Boolean(book.isPublic);

    return {
      id,
      ownerId: uid,
      title,
      author,
      format,
      isSeries,
      releaseStatus,
      hiatusNote,
      updateDays,
      progressCurrent,
      progressTotal,
      cover,
      shopUrl,
      genres: genres.length ? genres : ['Fantasy'],
      tropes,
      status,
      rating,
      note,
      startedDate,
      finishedDate,
      rereadCount,
      isPublic,
    };
  }

  function normalizeYearlyGoal(val) {
    const num = Math.floor(Number(val));
    if (Number.isInteger(num) && num >= 1 && num <= 365) return num;
    return 12;
  }

  function getBookDocId(bookId) {
    const safeNum = Math.max(1, Math.floor(Number(bookId) || Date.now()));
    return `book_${safeNum}`;
  }

  function resolveBookDocId(bookId, fallbackBook = null) {
    const candidate = fallbackBook && typeof fallbackBook.docId === 'string'
      ? fallbackBook.docId.trim()
      : '';
    if (candidate && candidate.length <= 128 && /^[a-zA-Z0-9_\-]+$/.test(candidate)) {
      return candidate;
    }
    return getBookDocId(bookId);
  }

  function isNotFoundFirestoreError(error) {
    const code = String(error?.code || '').toLowerCase();
    const message = String(error?.message || '').toLowerCase();
    return code === 'not-found'
      || code === 'firestore/not-found'
      || message.includes('no document to update')
      || message.includes('not_found');
  }

  function isPermissionDeniedFirestoreError(error) {
    const code = String(error?.code || '').toLowerCase();
    const message = String(error?.message || '').toLowerCase();
    return code === 'permission-denied'
      || code === 'firestore/permission-denied'
      || message.includes('missing or insufficient permissions');
  }

  const profileEnsureInFlight = new Map();

  async function ensureUserProfile(user) {
    if (!user?.uid) return null;
    if (profileEnsureInFlight.has(user.uid)) {
      return profileEnsureInFlight.get(user.uid);
    }

    const task = (async () => {
      const userPath = `users/${user.uid}`;
      const ref = doc(db, 'users', user.uid);
      const defaultName = (user.displayName || user.email?.split('@')[0] || 'Reader').trim().slice(0, 80) || 'Reader';
      const defaultPhoto = sanitizeHttpsOrEmpty(user.photoURL || '', 500);

      let existingSnap = null;
      try {
        existingSnap = await getDocFromServer(ref);
      } catch (serverErr) {
        if (serverErr instanceof Error && serverErr.message.includes('the client is offline')) {
          try {
            existingSnap = await getDoc(ref);
          } catch (error) {
            handleFirestoreError(error, OperationType.GET, userPath);
          }
        } else {
          handleFirestoreError(serverErr, OperationType.GET, userPath);
        }
      }

      if (!existingSnap.exists()) {
        const profile = {
          uid: user.uid,
          displayName: defaultName,
          photoURL: defaultPhoto,
          avatarId: 'default',
          yearlyGoal: 12,
          customGenres: [],
        };
        try {
          await setDoc(ref, {
            ...profile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.CREATE, userPath);
        }
        return profile;
      }

      const data = existingSnap.data() || {};
      const savedName = typeof data.displayName === 'string' && data.displayName.trim()
        ? data.displayName.trim().slice(0, 80)
        : defaultName;
      const savedPhoto = typeof data.photoURL === 'string'
        ? sanitizeHttpsOrEmpty(data.photoURL, 500)
        : defaultPhoto;
      const savedAvatar = ALLOWED_AVATARS.has(data.avatarId) ? data.avatarId : 'default';
      const hasValidGoal = Number.isInteger(data.yearlyGoal) && data.yearlyGoal >= 1 && data.yearlyGoal <= 365;
      const savedGoal = hasValidGoal ? data.yearlyGoal : 12;

      const backfill = {};
      if (!ALLOWED_AVATARS.has(data.avatarId)) backfill.avatarId = savedAvatar;
      if (!hasValidGoal) backfill.yearlyGoal = savedGoal;
      if (Object.keys(backfill).length > 0) {
        try {
          await updateDoc(ref, {
            ...backfill,
            updatedAt: serverTimestamp(),
          });
        } catch (error) {
          handleFirestoreError(error, OperationType.UPDATE, userPath);
        }
      }

      return {
        uid: user.uid,
        displayName: savedName,
        photoURL: savedPhoto,
        avatarId: savedAvatar,
        yearlyGoal: savedGoal,
        customGenres: normalizeCustomGenres(data.customGenres),
      };
    })();

    profileEnsureInFlight.set(user.uid, task);
    try {
      return await task;
    } finally {
      profileEnsureInFlight.delete(user.uid);
    }
  }

  async function updateUserProfile(uid, displayName, avatarId) {
    const userPath = `users/${uid}`;
    const cleanName = String(displayName || '').trim().slice(0, 80) || 'Reader';
    const cleanAvatar = ALLOWED_AVATARS.has(avatarId) ? avatarId : 'default';
    try {
      await updateDoc(doc(db, 'users', uid), {
        displayName: cleanName,
        avatarId: cleanAvatar,
        updatedAt: serverTimestamp(),
      });
      return { displayName: cleanName, avatarId: cleanAvatar };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  async function updateYearlyGoal(uid, yearlyGoal) {
    const userPath = `users/${uid}`;
    const cleanGoal = normalizeYearlyGoal(yearlyGoal);
    try {
      await updateDoc(doc(db, 'users', uid), {
        yearlyGoal: cleanGoal,
        updatedAt: serverTimestamp(),
      });
      return cleanGoal;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  async function updateCustomGenres(uid, customGenres) {
    const userPath = `users/${uid}`;
    const cleanGenres = normalizeCustomGenres(customGenres);
    try {
      await updateDoc(doc(db, 'users', uid), {
        customGenres: cleanGenres,
        updatedAt: serverTimestamp(),
      });
      return cleanGenres;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, userPath);
    }
  }

  async function signInWithGoogle() {
    if (!auth) {
      throw new Error(initError || 'Firebase Auth is not initialized.');
    }
    markPendingOAuthFlowSync('popup');
    try {
      const result = await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
      if (result?.user) {
        await persistFirebaseUserSession(result.user, false).catch(() => {});
      }
      return result.user;
    } finally {
      await clearPendingOAuthFlow().catch(() => {});
    }
  }

  async function signInWithGoogleRedirect() {
    if (!auth) {
      throw new Error(initError || 'Firebase Auth is not initialized.');
    }
    markPendingOAuthFlowSync('redirect');
    if (typeof setPersistence === 'function') {
      await setPersistence(auth, indexedDBLocalPersistence)
        .catch(() => setPersistence(auth, browserLocalPersistence))
        .catch(() => {});
    }
    await signInWithRedirect(auth, googleProvider, browserPopupRedirectResolver);
  }

  async function signOutGoogle() {
    await clearPersistedAuthSession();
    if (!auth) return;
    await signOut(auth);
  }

  function subscribeAuth(callback) {
    if (!auth) return () => {};
    return onAuthStateChanged(auth, callback);
  }

  function subscribeUserBooks(uid, onBooks, onError) {
    const colPath = `users/${uid}/books`;
    const q = query(collection(db, 'users', uid, 'books'), where('ownerId', '==', uid));
    return onSnapshot(
      q,
      snapshot => {
        const books = snapshot.docs.map(d => {
          const data = d.data();
          const inferredFormat = ALLOWED_FORMATS.has(data.format)
            ? data.format
            : (Array.isArray(data.genres) && data.genres.includes('Manhwa')
              ? 'manhwa'
              : Array.isArray(data.genres) && data.genres.includes('Manhua')
                ? 'manhua'
                : 'novel');
          return {
            id: data.id,
            docId: d.id,
            title: data.title,
            author: data.author,
            format: inferredFormat,
            isSeries: Boolean(data.isSeries),
            releaseStatus: ALLOWED_RELEASE_STATUSES.has(data.releaseStatus) ? data.releaseStatus : 'completed',
            hiatusNote: typeof data.hiatusNote === 'string' ? data.hiatusNote.trim().slice(0, 140) : '',
            updateDays: normalizeUpdateDays(data.updateDays),
            progressCurrent: normalizeProgressInt(data.progressCurrent),
            progressTotal: normalizeProgressInt(data.progressTotal),
            cover: data.cover || null,
            shopUrl: data.shopUrl,
            genres: Array.isArray(data.genres) ? data.genres : ['Literary Fiction'],
            tropes: normalizeTropes(data.tropes),
            status: data.status,
            rating: normalizeHalfStarRating(data.rating),
            note: data.note || '',
            startedDate: normalizeDateString(data.startedDate),
            finishedDate: normalizeDateString(data.finishedDate),
            rereadCount: normalizeRereadCount(data.rereadCount),
            isPublic: Boolean(data.isPublic),
            createdAt: typeof data.createdAt?.toMillis === 'function' ? data.createdAt.toMillis() : null,
            updatedAt: typeof data.updatedAt?.toMillis === 'function' ? data.updatedAt.toMillis() : null,
          };
        });
        onBooks(books);
      },
      error => {
        try {
          handleFirestoreError(error, OperationType.LIST, colPath);
        } catch (wrapped) {
          if (typeof onError === 'function') onError(wrapped);
        }
      }
    );
  }

  async function createBook(uid, book) {
    const normalized = normalizeBookForFirestore(book, uid);
    const docId = getBookDocId(normalized.id);
    const bookPath = `users/${uid}/books/${docId}`;
    try {
      await setDoc(doc(db, 'users', uid, 'books', docId), {
        ...normalized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, bookPath);
    }
  }

  async function createBooksBatch(uid, books) {
    if (!Array.isArray(books) || !books.length) return;
    const colPath = `users/${uid}/books`;
    const BATCH_LIMIT = 450;
    try {
      for (let i = 0; i < books.length; i += BATCH_LIMIT) {
        const chunk = books.slice(i, i + BATCH_LIMIT);
        const batch = writeBatch(db);
        chunk.forEach(book => {
          const normalized = normalizeBookForFirestore(book, uid);
          const docId = getBookDocId(normalized.id);
          batch.set(doc(db, 'users', uid, 'books', docId), {
            ...normalized,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, colPath);
    }
  }

  function auditAndRepairBookData(existingData, desiredPayload, uid) {
    const merged = { ...existingData, ...desiredPayload };
    const repairs = {};
    const failedChecks = [];

    if (!Number.isInteger(merged.id) || merged.id < 1) failedChecks.push('id');
    if (typeof merged.ownerId !== 'string' || merged.ownerId !== uid) failedChecks.push('ownerId');
    if (typeof merged.title !== 'string' || merged.title.length < 1 || merged.title.length > 180) failedChecks.push('title');
    if (typeof merged.author !== 'string' || merged.author.length < 1 || merged.author.length > 120) failedChecks.push('author');
    if (!merged.createdAt) failedChecks.push('createdAt');

    const title = String(merged.title || 'Untitled').trim().slice(0, 180) || 'Untitled';
    const author = String(merged.author || 'Unknown Author').trim().slice(0, 120) || 'Unknown Author';
    const safeFormat = ALLOWED_FORMATS.has(merged.format) ? merged.format : 'novel';

    if ('format' in merged && !ALLOWED_FORMATS.has(merged.format)) {
      failedChecks.push('format');
      repairs.format = safeFormat;
    }
    if ('isSeries' in merged && typeof merged.isSeries !== 'boolean') {
      failedChecks.push('isSeries');
      repairs.isSeries = Boolean(merged.isSeries);
    }
    if ('releaseStatus' in merged && !ALLOWED_RELEASE_STATUSES.has(merged.releaseStatus)) {
      failedChecks.push('releaseStatus');
      repairs.releaseStatus = safeFormat === 'novel' ? 'completed' : 'ongoing';
    }
    if ('hiatusNote' in merged && (typeof merged.hiatusNote !== 'string' || merged.hiatusNote.length > 140)) {
      failedChecks.push('hiatusNote');
      repairs.hiatusNote = String(merged.hiatusNote || '').trim().slice(0, 140);
    }
    if ('updateDays' in merged) {
      const validDays = Array.isArray(merged.updateDays)
        && merged.updateDays.length <= 7
        && merged.updateDays.every(d => typeof d === 'string' && ALLOWED_UPDATE_DAYS.has(d));
      if (!validDays) {
        failedChecks.push('updateDays');
        repairs.updateDays = normalizeUpdateDays(merged.updateDays);
      }
    }
    if ('progressCurrent' in merged && (!Number.isInteger(merged.progressCurrent) || merged.progressCurrent < 0 || merged.progressCurrent > 99999)) {
      failedChecks.push('progressCurrent');
      repairs.progressCurrent = normalizeProgressInt(merged.progressCurrent);
    }
    if ('progressTotal' in merged && (!Number.isInteger(merged.progressTotal) || merged.progressTotal < 0 || merged.progressTotal > 99999)) {
      failedChecks.push('progressTotal');
      repairs.progressTotal = normalizeProgressInt(merged.progressTotal);
    }
    const validCover = typeof merged.cover === 'string'
      && merged.cover.length <= 1000
      && (merged.cover === '' || (merged.cover.length >= 9 && merged.cover.startsWith('https://')));
    if (!validCover) {
      failedChecks.push('cover');
      repairs.cover = sanitizeHttpsOrEmpty(merged.cover, 1000);
    }
    const validShopUrl = typeof merged.shopUrl === 'string'
      && merged.shopUrl.length >= 9
      && merged.shopUrl.length <= 500
      && merged.shopUrl.startsWith('https://');
    if (!validShopUrl) {
      failedChecks.push('shopUrl');
      const fallbackUrl = (safeFormat === 'manhwa' || safeFormat === 'manhua' || safeFormat === 'manga')
        ? `https://anilist.co/search/manga?search=${encodeURIComponent(title)}`
        : `https://www.amazon.in/s?k=${encodeURIComponent(`${title} ${author}`)}`;
      repairs.shopUrl = sanitizeHttpsOrEmpty(merged.shopUrl, 500) || fallbackUrl.slice(0, 500);
    }
    const validGenres = Array.isArray(merged.genres)
      && merged.genres.length >= 1
      && merged.genres.length <= 6
      && typeof merged.genres[0] === 'string'
      && merged.genres[0].length >= 1
      && merged.genres[0].length <= 32
      && GENRE_LABEL_RE.test(merged.genres[0])
      && merged.genres.every(g => typeof g === 'string' && g.length >= 1 && g.length <= 32);
    if (!validGenres) {
      failedChecks.push('genres');
      const fixedGenres = normalizeGenresList(merged.genres, 6);
      repairs.genres = fixedGenres.length ? fixedGenres : ['Fantasy'];
    }
    if ('tropes' in merged) {
      const validTropes = Array.isArray(merged.tropes)
        && merged.tropes.length <= 6
        && merged.tropes.every(t => typeof t === 'string' && ALLOWED_TROPES.has(t));
      if (!validTropes) {
        failedChecks.push('tropes');
        repairs.tropes = normalizeTropes(merged.tropes);
      }
    }
    if (typeof merged.status !== 'string' || !ALLOWED_STATUSES.has(merged.status)) {
      failedChecks.push('status');
      repairs.status = 'tbr';
    }
    const validRating = typeof merged.rating === 'number'
      && Number.isFinite(merged.rating)
      && merged.rating >= 0
      && merged.rating <= 5
      && Math.round(merged.rating * 2) === merged.rating * 2;
    if (!validRating) {
      failedChecks.push('rating');
      repairs.rating = normalizeHalfStarRating(merged.rating);
    }
    if (typeof merged.note !== 'string' || merged.note.length > 140) {
      failedChecks.push('note');
      repairs.note = String(merged.note || '').trim().slice(0, 140);
    }
    if ('startedDate' in merged && (typeof merged.startedDate !== 'string' || (merged.startedDate !== '' && !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(merged.startedDate)))) {
      failedChecks.push('startedDate');
      repairs.startedDate = normalizeDateString(merged.startedDate);
    }
    if ('finishedDate' in merged && (typeof merged.finishedDate !== 'string' || (merged.finishedDate !== '' && !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(merged.finishedDate)))) {
      failedChecks.push('finishedDate');
      repairs.finishedDate = normalizeDateString(merged.finishedDate);
    }
    if ('rereadCount' in merged && (!Number.isInteger(merged.rereadCount) || merged.rereadCount < 0 || merged.rereadCount > 99)) {
      failedChecks.push('rereadCount');
      repairs.rereadCount = normalizeRereadCount(merged.rereadCount);
    }
    if ('isPublic' in merged && typeof merged.isPublic !== 'boolean') {
      failedChecks.push('isPublic');
      repairs.isPublic = Boolean(merged.isPublic);
    }

    return { repairs, failedChecks };
  }

  async function commitBookUpdate(uid, bookId, payload, methodName, fallbackBook = null, fallbackPatch = {}) {
    const docId = resolveBookDocId(bookId, fallbackBook);
    const bookPath = `users/${uid}/books/${docId}`;
    const docRef = doc(db, 'users', uid, 'books', docId);
    try {
      await updateDoc(docRef, payload);
      return;
    } catch (error) {
      let docExists = null;
      let failedChecks = null;

      if (isNotFoundFirestoreError(error) || isPermissionDeniedFirestoreError(error)) {
        try {
          const snap = await getDoc(docRef);
          docExists = snap.exists();
          if (!docExists && fallbackBook && typeof fallbackBook === 'object') {
            await createBook(uid, { ...fallbackBook, ...fallbackPatch });
            return;
          }
          if (docExists) {
            const existingData = snap.data() || {};
            const audit = auditAndRepairBookData(existingData, payload, uid);
            failedChecks = audit.failedChecks;
            if (Object.keys(audit.repairs).length > 0) {
              await updateDoc(docRef, {
                ...audit.repairs,
                ...payload,
                updatedAt: serverTimestamp(),
              });
              return;
            }
          }
        } catch {
          // Proceed to surface structured error
        }
      }

      handleFirestoreError(error, OperationType.UPDATE, bookPath, {
        method: methodName,
        payloadKeys: Object.keys(payload),
        docExists,
        failedChecks,
      });
    }
  }

  async function updateBookStatus(uid, bookId, newStatus, extra = {}, fallbackBook = null) {
    const status = ALLOWED_STATUSES.has(newStatus) ? newStatus : 'tbr';
    const payload = {
      status,
      updatedAt: serverTimestamp(),
    };
    if (extra.startedDate !== undefined) payload.startedDate = normalizeDateString(extra.startedDate);
    if (extra.finishedDate !== undefined) payload.finishedDate = normalizeDateString(extra.finishedDate);
    if (extra.rereadCount !== undefined) payload.rereadCount = normalizeRereadCount(extra.rereadCount);
    if (extra.isPublic !== undefined) payload.isPublic = Boolean(extra.isPublic);
    await commitBookUpdate(uid, bookId, payload, 'updateBookStatus', fallbackBook, { status, ...extra });
  }

  async function updateBookRating(uid, bookId, rating, note, extra = {}, fallbackBook = null) {
    const ratingVal = normalizeHalfStarRating(rating) || 5;
    const cleanNote = String(note || '').trim().slice(0, 140);
    const payload = {
      status: 'read',
      rating: ratingVal,
      note: cleanNote,
      updatedAt: serverTimestamp(),
    };
    if (extra.finishedDate !== undefined) payload.finishedDate = normalizeDateString(extra.finishedDate);
    if (extra.rereadCount !== undefined) payload.rereadCount = normalizeRereadCount(extra.rereadCount);
    if (extra.isPublic !== undefined) payload.isPublic = Boolean(extra.isPublic);
    await commitBookUpdate(uid, bookId, payload, 'updateBookRating', fallbackBook, {
      status: 'read',
      rating: ratingVal,
      note: cleanNote,
      ...extra,
    });
  }

  async function updateBookCover(uid, bookId, coverUrl, fallbackBook = null) {
    const cleanCover = sanitizeHttpsOrEmpty(coverUrl, 1000);
    if (!cleanCover) return '';
    await commitBookUpdate(
      uid,
      bookId,
      { cover: cleanCover, updatedAt: serverTimestamp() },
      'updateBookCover',
      fallbackBook,
      { cover: cleanCover }
    );
    return cleanCover;
  }

  async function updateBookDetails(uid, bookId, updates, fallbackBook = null) {
    const payload = { updatedAt: serverTimestamp() };

    if (updates.status !== undefined && ALLOWED_STATUSES.has(updates.status)) {
      payload.status = updates.status;
    }
    if (updates.format !== undefined) {
      payload.format = ALLOWED_FORMATS.has(updates.format) ? updates.format : 'novel';
    }
    if (updates.isSeries !== undefined) {
      payload.isSeries = Boolean(updates.isSeries);
    }
    if (updates.releaseStatus !== undefined) {
      payload.releaseStatus = ALLOWED_RELEASE_STATUSES.has(updates.releaseStatus) ? updates.releaseStatus : 'completed';
    }
    if (updates.hiatusNote !== undefined) {
      payload.hiatusNote = String(updates.hiatusNote || '').trim().slice(0, 140);
    }
    if (updates.updateDays !== undefined) {
      payload.updateDays = normalizeUpdateDays(updates.updateDays);
    }
    if (updates.progressCurrent !== undefined) {
      payload.progressCurrent = normalizeProgressInt(updates.progressCurrent);
    }
    if (updates.progressTotal !== undefined) {
      payload.progressTotal = normalizeProgressInt(updates.progressTotal);
    }
    if (Array.isArray(updates.genres)) {
      const cleanGenres = normalizeGenresList(updates.genres, 6);
      if (cleanGenres.length > 0) {
        payload.genres = cleanGenres;
      }
    }
    if (Array.isArray(updates.tropes)) {
      payload.tropes = normalizeTropes(updates.tropes);
    }
    if (updates.shopUrl !== undefined) {
      const cleanUrl = sanitizeHttpsOrEmpty(updates.shopUrl, 500);
      if (cleanUrl) {
        payload.shopUrl = cleanUrl;
      }
    }
    if (updates.startedDate !== undefined) {
      payload.startedDate = normalizeDateString(updates.startedDate);
    }
    if (updates.finishedDate !== undefined) {
      payload.finishedDate = normalizeDateString(updates.finishedDate);
    }
    if (updates.rereadCount !== undefined) {
      payload.rereadCount = normalizeRereadCount(updates.rereadCount);
    }
    if (updates.isPublic !== undefined) {
      payload.isPublic = Boolean(updates.isPublic);
    }
    if (updates.rating !== undefined) {
      payload.rating = normalizeHalfStarRating(updates.rating);
    }
    if (updates.note !== undefined) {
      payload.note = String(updates.note || '').trim().slice(0, 140);
    }

    await commitBookUpdate(uid, bookId, payload, 'updateBookDetails', fallbackBook, updates);
  }

  async function removeBook(uid, bookId, fallbackBook = null) {
    const docId = resolveBookDocId(bookId, fallbackBook);
    const bookPath = `users/${uid}/books/${docId}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'books', docId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, bookPath);
    }
  }

  async function clearUserBooks(uid, bookIds) {
    if (!Array.isArray(bookIds) || !bookIds.length) return;
    const colPath = `users/${uid}/books`;
    const BATCH_LIMIT = 450;
    try {
      for (let i = 0; i < bookIds.length; i += BATCH_LIMIT) {
        const chunk = bookIds.slice(i, i + BATCH_LIMIT);
        const batch = writeBatch(db);
        chunk.forEach(id => {
          batch.delete(doc(db, 'users', uid, 'books', getBookDocId(id)));
        });
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, colPath);
    }
  }

  function generateEntryId(prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix}_${Date.now()}_${rand}`.slice(0, 64);
  }

  /* ============================================================================
     Book Reading Journal Subcollection
     ============================================================================ */
  function subscribeBookJournal(uid, bookId, onEntries, onError) {
    const bookDocId = getBookDocId(bookId);
    const colPath = `users/${uid}/books/${bookDocId}/journal`;
    const q = query(
      collection(db, 'users', uid, 'books', bookDocId, 'journal'),
      where('ownerId', '==', uid)
    );
    return onSnapshot(
      q,
      snapshot => {
        const entries = snapshot.docs.map(d => {
          const data = d.data() || {};
          const createdAt = typeof data.createdAt?.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now();
          const updatedAt = typeof data.updatedAt?.toMillis === 'function'
            ? data.updatedAt.toMillis()
            : createdAt;
          return {
            id: typeof data.id === 'string' ? data.id : d.id,
            bookId: bookDocId,
            heading: typeof data.heading === 'string' ? data.heading : '',
            marker: typeof data.marker === 'string' ? data.marker : '',
            body: typeof data.body === 'string' ? data.body : '',
            createdAt,
            updatedAt,
          };
        });
        entries.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        onEntries(entries);
      },
      error => {
        try {
          handleFirestoreError(error, OperationType.LIST, colPath);
        } catch (wrapped) {
          if (typeof onError === 'function') onError(wrapped);
        }
      }
    );
  }

  async function createJournalEntry(uid, bookId, entry) {
    const bookDocId = getBookDocId(bookId);
    const entryId = generateEntryId('j');
    const entryPath = `users/${uid}/books/${bookDocId}/journal/${entryId}`;
    const heading = String(entry?.heading || '').trim().slice(0, 120);
    const marker = String(entry?.marker || '').trim().slice(0, 48);
    const body = String(entry?.body || '').trim().slice(0, 5000);
    if (!body) {
      throw new Error('Please write a reflection before saving.');
    }
    try {
      await setDoc(doc(db, 'users', uid, 'books', bookDocId, 'journal', entryId), {
        id: entryId,
        ownerId: uid,
        bookId: bookDocId,
        heading,
        marker,
        body,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: entryId, heading, marker, body };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, entryPath);
    }
  }

  async function updateJournalEntry(uid, bookId, entryId, updates) {
    const bookDocId = getBookDocId(bookId);
    const cleanId = String(entryId || '').trim().slice(0, 64);
    const entryPath = `users/${uid}/books/${bookDocId}/journal/${cleanId}`;
    const heading = String(updates?.heading || '').trim().slice(0, 120);
    const marker = String(updates?.marker || '').trim().slice(0, 48);
    const body = String(updates?.body || '').trim().slice(0, 5000);
    if (!cleanId || !body) {
      throw new Error('Please write a reflection before saving.');
    }
    try {
      await updateDoc(doc(db, 'users', uid, 'books', bookDocId, 'journal', cleanId), {
        heading,
        marker,
        body,
        updatedAt: serverTimestamp(),
      });
      return { id: cleanId, heading, marker, body };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, entryPath);
    }
  }

  async function deleteJournalEntry(uid, bookId, entryId) {
    const bookDocId = getBookDocId(bookId);
    const cleanId = String(entryId || '').trim().slice(0, 64);
    const entryPath = `users/${uid}/books/${bookDocId}/journal/${cleanId}`;
    if (!cleanId) return;
    try {
      await deleteDoc(doc(db, 'users', uid, 'books', bookDocId, 'journal', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, entryPath);
    }
  }

  /* ============================================================================
     Character & Lore Cheatsheet Subcollection
     ============================================================================ */
  function subscribeBookLore(uid, bookId, onEntries, onError) {
    const bookDocId = getBookDocId(bookId);
    const colPath = `users/${uid}/books/${bookDocId}/lore`;
    const q = query(
      collection(db, 'users', uid, 'books', bookDocId, 'lore'),
      where('ownerId', '==', uid)
    );
    return onSnapshot(
      q,
      snapshot => {
        const entries = snapshot.docs.map(d => {
          const data = d.data() || {};
          const createdAt = typeof data.createdAt?.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now();
          const updatedAt = typeof data.updatedAt?.toMillis === 'function'
            ? data.updatedAt.toMillis()
            : createdAt;
          return {
            id: typeof data.id === 'string' ? data.id : d.id,
            bookId: bookDocId,
            name: typeof data.name === 'string' ? data.name : '',
            category: ALLOWED_LORE_CATEGORIES.has(data.category) ? data.category : 'character',
            role: typeof data.role === 'string' ? data.role : '',
            notes: typeof data.notes === 'string' ? data.notes : '',
            createdAt,
            updatedAt,
          };
        });
        entries.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        onEntries(entries);
      },
      error => {
        try {
          handleFirestoreError(error, OperationType.LIST, colPath);
        } catch (wrapped) {
          if (typeof onError === 'function') onError(wrapped);
        }
      }
    );
  }

  async function createLoreEntry(uid, bookId, entry) {
    const bookDocId = getBookDocId(bookId);
    const loreId = generateEntryId('l');
    const lorePath = `users/${uid}/books/${bookDocId}/lore/${loreId}`;
    const name = String(entry?.name || '').trim().slice(0, 100);
    const category = ALLOWED_LORE_CATEGORIES.has(entry?.category) ? entry.category : 'character';
    const role = String(entry?.role || '').trim().slice(0, 80);
    const notes = String(entry?.notes || '').trim().slice(0, 1500);
    if (!name) {
      throw new Error('Please enter a name before saving.');
    }
    try {
      await setDoc(doc(db, 'users', uid, 'books', bookDocId, 'lore', loreId), {
        id: loreId,
        ownerId: uid,
        bookId: bookDocId,
        name,
        category,
        role,
        notes,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: loreId, name, category, role, notes };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, lorePath);
    }
  }

  async function updateLoreEntry(uid, bookId, loreId, updates) {
    const bookDocId = getBookDocId(bookId);
    const cleanId = String(loreId || '').trim().slice(0, 64);
    const lorePath = `users/${uid}/books/${bookDocId}/lore/${cleanId}`;
    const name = String(updates?.name || '').trim().slice(0, 100);
    const category = ALLOWED_LORE_CATEGORIES.has(updates?.category) ? updates.category : 'character';
    const role = String(updates?.role || '').trim().slice(0, 80);
    const notes = String(updates?.notes || '').trim().slice(0, 1500);
    if (!cleanId || !name) {
      throw new Error('Please enter a name before saving.');
    }
    try {
      await updateDoc(doc(db, 'users', uid, 'books', bookDocId, 'lore', cleanId), {
        name,
        category,
        role,
        notes,
        updatedAt: serverTimestamp(),
      });
      return { id: cleanId, name, category, role, notes };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, lorePath);
    }
  }

  async function deleteLoreEntry(uid, bookId, loreId) {
    const bookDocId = getBookDocId(bookId);
    const cleanId = String(loreId || '').trim().slice(0, 64);
    const lorePath = `users/${uid}/books/${bookDocId}/lore/${cleanId}`;
    if (!cleanId) return;
    try {
      await deleteDoc(doc(db, 'users', uid, 'books', bookDocId, 'lore', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, lorePath);
    }
  }

  /* ============================================================================
     Reading Milestones Subcollection
     ============================================================================ */
  function subscribeBookMilestones(uid, bookId, onEntries, onError) {
    const bookDocId = getBookDocId(bookId);
    const colPath = `users/${uid}/books/${bookDocId}/milestones`;
    const q = query(
      collection(db, 'users', uid, 'books', bookDocId, 'milestones'),
      where('ownerId', '==', uid)
    );
    return onSnapshot(
      q,
      snapshot => {
        const entries = snapshot.docs.map(d => {
          const data = d.data() || {};
          const createdAt = typeof data.createdAt?.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now();
          const updatedAt = typeof data.updatedAt?.toMillis === 'function'
            ? data.updatedAt.toMillis()
            : createdAt;
          return {
            id: typeof data.id === 'string' ? data.id : d.id,
            bookId: bookDocId,
            title: typeof data.title === 'string' ? data.title : '',
            achievedDate: normalizeDateString(data.achievedDate),
            note: typeof data.note === 'string' ? data.note : '',
            createdAt,
            updatedAt,
          };
        });
        entries.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        onEntries(entries);
      },
      error => {
        try {
          handleFirestoreError(error, OperationType.LIST, colPath);
        } catch (wrapped) {
          if (typeof onError === 'function') onError(wrapped);
        }
      }
    );
  }

  async function createMilestoneEntry(uid, bookId, entry) {
    const bookDocId = getBookDocId(bookId);
    const milestoneId = generateEntryId('m');
    const milestonePath = `users/${uid}/books/${bookDocId}/milestones/${milestoneId}`;
    const title = String(entry?.title || '').trim().slice(0, 120);
    const achievedDate = normalizeDateString(entry?.achievedDate);
    const note = String(entry?.note || '').trim().slice(0, 240);
    if (!title) {
      throw new Error('Please enter a milestone title first.');
    }
    try {
      await setDoc(doc(db, 'users', uid, 'books', bookDocId, 'milestones', milestoneId), {
        id: milestoneId,
        ownerId: uid,
        bookId: bookDocId,
        title,
        achievedDate,
        note,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return { id: milestoneId, title, achievedDate, note };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, milestonePath);
    }
  }

  async function updateMilestoneEntry(uid, bookId, milestoneId, updates) {
    const bookDocId = getBookDocId(bookId);
    const cleanId = String(milestoneId || '').trim().slice(0, 64);
    const milestonePath = `users/${uid}/books/${bookDocId}/milestones/${cleanId}`;
    const title = String(updates?.title || '').trim().slice(0, 120);
    const achievedDate = normalizeDateString(updates?.achievedDate);
    const note = String(updates?.note || '').trim().slice(0, 240);
    if (!cleanId || !title) {
      throw new Error('Please enter a milestone title first.');
    }
    try {
      await updateDoc(doc(db, 'users', uid, 'books', bookDocId, 'milestones', cleanId), {
        title,
        achievedDate,
        note,
        updatedAt: serverTimestamp(),
      });
      return { id: cleanId, title, achievedDate, note };
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, milestonePath);
    }
  }

  async function deleteMilestoneEntry(uid, bookId, milestoneId) {
    const bookDocId = getBookDocId(bookId);
    const cleanId = String(milestoneId || '').trim().slice(0, 64);
    const milestonePath = `users/${uid}/books/${bookDocId}/milestones/${cleanId}`;
    if (!cleanId) return;
    try {
      await deleteDoc(doc(db, 'users', uid, 'books', bookDocId, 'milestones', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, milestonePath);
    }
  }

  /* ============================================================================
     Quote Vault Subcollection (/users/{uid}/quotes/{quoteId})
     ============================================================================ */
  function normalizeQuoteForFirestore(quote, uid, forcedId = '') {
    const rawId = forcedId || (typeof quote?.id === 'string' ? quote.id.trim() : '');
    const safeId = /^[a-zA-Z0-9_\-]+$/.test(rawId) ? rawId.slice(0, 64) : generateEntryId('q');
    const bookIdNum = Math.floor(Number(quote?.bookId) || 0);
    const bookId = Number.isInteger(bookIdNum) && bookIdNum >= 0 ? bookIdNum : 0;
    const bookTitle = String(quote?.bookTitle || '').trim().slice(0, 180) || 'Untitled';
    const bookAuthor = String(quote?.bookAuthor || '').trim().slice(0, 120);
    const text = String(quote?.text || '').trim().slice(0, 800);
    const speaker = String(quote?.speaker || '').trim().slice(0, 80);
    const marker = String(quote?.marker || '').trim().slice(0, 48);
    const cardStyle = ALLOWED_QUOTE_CARD_STYLES.has(quote?.cardStyle) ? quote.cardStyle : 'linen';

    return {
      id: safeId,
      ownerId: uid,
      bookId,
      bookTitle,
      bookAuthor,
      text,
      speaker,
      marker,
      cardStyle,
    };
  }

  function subscribeUserQuotes(uid, onQuotes, onError) {
    const colPath = `users/${uid}/quotes`;
    const q = query(collection(db, 'users', uid, 'quotes'), where('ownerId', '==', uid));
    return onSnapshot(
      q,
      snapshot => {
        const quotes = snapshot.docs.map(d => {
          const data = d.data() || {};
          const createdAt = typeof data.createdAt?.toMillis === 'function'
            ? data.createdAt.toMillis()
            : Date.now();
          const updatedAt = typeof data.updatedAt?.toMillis === 'function'
            ? data.updatedAt.toMillis()
            : createdAt;
          return {
            id: typeof data.id === 'string' ? data.id : d.id,
            bookId: Number.isInteger(Number(data.bookId)) && Number(data.bookId) >= 0 ? Number(data.bookId) : 0,
            bookTitle: typeof data.bookTitle === 'string' ? data.bookTitle : 'Untitled',
            bookAuthor: typeof data.bookAuthor === 'string' ? data.bookAuthor : '',
            text: typeof data.text === 'string' ? data.text : '',
            speaker: typeof data.speaker === 'string' ? data.speaker : '',
            marker: typeof data.marker === 'string' ? data.marker : '',
            cardStyle: ALLOWED_QUOTE_CARD_STYLES.has(data.cardStyle) ? data.cardStyle : 'linen',
            createdAt,
            updatedAt,
          };
        });
        quotes.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        onQuotes(quotes);
      },
      error => {
        try {
          handleFirestoreError(error, OperationType.LIST, colPath);
        } catch (wrapped) {
          if (typeof onError === 'function') onError(wrapped);
        }
      }
    );
  }

  async function createQuote(uid, quote) {
    const normalized = normalizeQuoteForFirestore(quote, uid, generateEntryId('q'));
    if (!normalized.text) {
      throw new Error('Please enter a quote before saving.');
    }
    const quotePath = `users/${uid}/quotes/${normalized.id}`;
    try {
      await setDoc(doc(db, 'users', uid, 'quotes', normalized.id), {
        ...normalized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return normalized;
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, quotePath);
    }
  }

  async function createQuotesBatch(uid, quotes) {
    if (!Array.isArray(quotes) || !quotes.length) return;
    const colPath = `users/${uid}/quotes`;
    try {
      const batch = writeBatch(db);
      let count = 0;
      quotes.slice(0, 100).forEach(q => {
        const normalized = normalizeQuoteForFirestore(q, uid);
        if (!normalized.text) return;
        batch.set(doc(db, 'users', uid, 'quotes', normalized.id), {
          ...normalized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        count += 1;
      });
      if (count > 0) {
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, colPath);
    }
  }

  async function updateQuote(uid, quoteId, updates) {
    const cleanId = String(quoteId || '').trim().slice(0, 64);
    const quotePath = `users/${uid}/quotes/${cleanId}`;
    const normalized = normalizeQuoteForFirestore(updates, uid, cleanId);
    if (!cleanId || !normalized.text) {
      throw new Error('Please enter a quote before saving.');
    }
    try {
      await updateDoc(doc(db, 'users', uid, 'quotes', cleanId), {
        bookId: normalized.bookId,
        bookTitle: normalized.bookTitle,
        bookAuthor: normalized.bookAuthor,
        text: normalized.text,
        speaker: normalized.speaker,
        marker: normalized.marker,
        cardStyle: normalized.cardStyle,
        updatedAt: serverTimestamp(),
      });
      return normalized;
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, quotePath);
    }
  }

  async function deleteQuote(uid, quoteId) {
    const cleanId = String(quoteId || '').trim().slice(0, 64);
    const quotePath = `users/${uid}/quotes/${cleanId}`;
    if (!cleanId) return;
    try {
      await deleteDoc(doc(db, 'users', uid, 'quotes', cleanId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, quotePath);
    }
  }

  /* ============================================================================
     Daily Reading Activity Log (Streak & Activity Heatmap)
     ============================================================================ */
  const DATE_KEY_RE = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

  function clampActivityInt(val, maxVal) {
    const n = Math.floor(Number(val) || 0);
    if (!Number.isFinite(n) || n < 0) return 0;
    return Math.min(maxVal, n);
  }

  function subscribeUserActivity(uid, onActivity, onError) {
    const colPath = `users/${uid}/activity`;
    const q = query(collection(db, 'users', uid, 'activity'), where('ownerId', '==', uid));
    return onSnapshot(
      q,
      snapshot => {
        const map = {};
        snapshot.docs.forEach(d => {
          const data = d.data() || {};
          const key = typeof data.date === 'string' && DATE_KEY_RE.test(data.date) ? data.date : d.id;
          if (!DATE_KEY_RE.test(key)) return;
          map[key] = {
            date: key,
            chapters: clampActivityInt(data.chapters, 9999),
            journalEntries: clampActivityInt(data.journalEntries, 999),
            booksFinished: clampActivityInt(data.booksFinished, 99),
            sessions: clampActivityInt(data.sessions, 99),
          };
        });
        onActivity(map);
      },
      error => {
        try {
          handleFirestoreError(error, OperationType.LIST, colPath);
        } catch (wrapped) {
          if (typeof onError === 'function') onError(wrapped);
        }
      }
    );
  }

  async function logActivityDay(uid, dateKey, deltas = {}) {
    const cleanDate = String(dateKey || '').trim();
    if (!DATE_KEY_RE.test(cleanDate)) return null;
    const dChapters = clampActivityInt(deltas.chapters, 9999);
    const dJournal = clampActivityInt(deltas.journalEntries, 999);
    const dFinished = clampActivityInt(deltas.booksFinished, 99);
    const dSessions = clampActivityInt(deltas.sessions, 99);
    if (dChapters + dJournal + dFinished + dSessions <= 0) return null;

    const docPath = `users/${uid}/activity/${cleanDate}`;
    const ref = doc(db, 'users', uid, 'activity', cleanDate);
    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const prev = snap.data() || {};
        const next = {
          chapters: clampActivityInt((prev.chapters || 0) + dChapters, 9999),
          journalEntries: clampActivityInt((prev.journalEntries || 0) + dJournal, 999),
          booksFinished: clampActivityInt((prev.booksFinished || 0) + dFinished, 99),
          sessions: clampActivityInt((prev.sessions || 0) + dSessions, 99),
          updatedAt: serverTimestamp(),
        };
        await updateDoc(ref, next);
        return { date: cleanDate, ...next };
      }
      const created = {
        date: cleanDate,
        ownerId: uid,
        chapters: dChapters,
        journalEntries: dJournal,
        booksFinished: dFinished,
        sessions: dSessions,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(ref, created);
      return created;
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
  }

  async function mergeActivityBatch(uid, activityMap) {
    if (!activityMap || typeof activityMap !== 'object') return;
    const entries = Object.entries(activityMap)
      .filter(([key, val]) => DATE_KEY_RE.test(key) && val && typeof val === 'object')
      .slice(-200);
    if (!entries.length) return;
    const colPath = `users/${uid}/activity`;
    try {
      const batch = writeBatch(db);
      let count = 0;
      entries.forEach(([key, val]) => {
        const chapters = clampActivityInt(val.chapters, 9999);
        const journalEntries = clampActivityInt(val.journalEntries, 999);
        const booksFinished = clampActivityInt(val.booksFinished, 99);
        const sessions = clampActivityInt(val.sessions, 99);
        if (chapters + journalEntries + booksFinished + sessions <= 0) return;
        batch.set(doc(db, 'users', uid, 'activity', key), {
          date: key,
          ownerId: uid,
          chapters,
          journalEntries,
          booksFinished,
          sessions,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        count += 1;
      });
      if (count > 0) {
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, colPath);
    }
  }

  return {
    auth,
    db,
    initError,
    isReady: Boolean(app && db && auth),
    ensureUserProfile,
    updateUserProfile,
    updateYearlyGoal,
    updateCustomGenres,
    signInWithGoogle,
    signInWithGoogleRedirect,
    signOutGoogle,
    restoreAndValidateAuthSession,
    getPersistedAuthHint,
    clearPersistedAuthSession,
    subscribeAuth,
    subscribeUserBooks,
    createBook,
    createBooksBatch,
    updateBookStatus,
    updateBookRating,
    updateBookCover,
    updateBookDetails,
    removeBook,
    clearUserBooks,
    subscribeBookJournal,
    createJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
    subscribeBookLore,
    createLoreEntry,
    updateLoreEntry,
    deleteLoreEntry,
    subscribeBookMilestones,
    createMilestoneEntry,
    updateMilestoneEntry,
    deleteMilestoneEntry,
    subscribeUserQuotes,
    createQuote,
    createQuotesBatch,
    updateQuote,
    deleteQuote,
    subscribeUserActivity,
    logActivityDay,
    mergeActivityBatch,
  };
}
