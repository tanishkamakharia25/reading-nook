import { initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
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
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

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
const ALLOWED_FORMATS = new Set(['novel', 'webnovel', 'light-novel', 'manhwa', 'manhua', 'manga']);
const ALLOWED_RELEASE_STATUSES = new Set(['completed', 'ongoing', 'hiatus']);
const ALLOWED_STATUSES = new Set(['tbr', 'reading', 'read', 'dnf']);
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

const app = initializeApp(firebaseConfig);
const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

function handleFirestoreError(error, operationType, path) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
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
  if (typeof raw !== 'string' || !raw.trim()) return '';
  try {
    const parsed = new URL(raw.trim());
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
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
  const progressCurrent = normalizeProgressInt(book.progressCurrent);
  const progressTotal = normalizeProgressInt(book.progressTotal);
  const cover = sanitizeHttpsOrEmpty(book.cover, 1000);
  const defaultLink = (format === 'manhwa' || format === 'manhua' || format === 'manga')
    ? `https://anilist.co/search/manga?search=${encodeURIComponent(title)}`
    : `https://www.amazon.in/s?k=${encodeURIComponent(`${title} ${author}`)}`;
  const shopUrl = sanitizeHttpsOrEmpty(book.shopUrl, 500) || defaultLink.slice(0, 500);

  const rawGenres = Array.isArray(book.genres) ? book.genres : [];
  const genres = rawGenres.filter(g => typeof g === 'string' && ALLOWED_GENRES.has(g)).slice(0, 6);
  const status = ALLOWED_STATUSES.has(book.status) ? book.status : 'tbr';
  const ratingNum = Number(book.rating);
  const rating = Number.isInteger(ratingNum) && ratingNum >= 0 && ratingNum <= 5 ? ratingNum : 0;
  const note = String(book.note || '').trim().slice(0, 140);

  return {
    id,
    ownerId: uid,
    title,
    author,
    format,
    isSeries,
    releaseStatus,
    progressCurrent,
    progressTotal,
    cover,
    shopUrl,
    genres: genres.length ? genres : ['Fantasy'],
    status,
    rating,
    note,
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

    // Backfill newly introduced profile fields on older documents without overwriting user choices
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

async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

async function signOutGoogle() {
  await signOut(auth);
}

function subscribeAuth(callback) {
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
          title: data.title,
          author: data.author,
          format: inferredFormat,
          isSeries: Boolean(data.isSeries),
          releaseStatus: ALLOWED_RELEASE_STATUSES.has(data.releaseStatus) ? data.releaseStatus : 'completed',
          progressCurrent: normalizeProgressInt(data.progressCurrent),
          progressTotal: normalizeProgressInt(data.progressTotal),
          cover: data.cover || null,
          shopUrl: data.shopUrl,
          genres: Array.isArray(data.genres) ? data.genres : ['Literary Fiction'],
          status: data.status,
          rating: typeof data.rating === 'number' ? data.rating : 0,
          note: data.note || '',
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
  try {
    const batch = writeBatch(db);
    books.slice(0, 200).forEach(book => {
      const normalized = normalizeBookForFirestore(book, uid);
      const docId = getBookDocId(normalized.id);
      batch.set(doc(db, 'users', uid, 'books', docId), {
        ...normalized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, colPath);
  }
}

async function updateBookStatus(uid, bookId, newStatus) {
  const status = ALLOWED_STATUSES.has(newStatus) ? newStatus : 'tbr';
  const docId = getBookDocId(bookId);
  const bookPath = `users/${uid}/books/${docId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'books', docId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookPath);
  }
}

async function updateBookRating(uid, bookId, rating, note) {
  const ratingInt = Math.min(5, Math.max(1, Math.floor(Number(rating) || 5)));
  const cleanNote = String(note || '').trim().slice(0, 140);
  const docId = getBookDocId(bookId);
  const bookPath = `users/${uid}/books/${docId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'books', docId), {
      status: 'read',
      rating: ratingInt,
      note: cleanNote,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookPath);
  }
}

async function updateBookCover(uid, bookId, coverUrl) {
  const cleanCover = sanitizeHttpsOrEmpty(coverUrl, 1000);
  if (!cleanCover) return '';
  const docId = getBookDocId(bookId);
  const bookPath = `users/${uid}/books/${docId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'books', docId), {
      cover: cleanCover,
      updatedAt: serverTimestamp(),
    });
    return cleanCover;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookPath);
  }
}

async function updateBookDetails(uid, bookId, updates) {
  const docId = getBookDocId(bookId);
  const bookPath = `users/${uid}/books/${docId}`;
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
  if (updates.progressCurrent !== undefined) {
    payload.progressCurrent = normalizeProgressInt(updates.progressCurrent);
  }
  if (updates.progressTotal !== undefined) {
    payload.progressTotal = normalizeProgressInt(updates.progressTotal);
  }
  if (Array.isArray(updates.genres)) {
    const cleanGenres = updates.genres.filter(g => typeof g === 'string' && ALLOWED_GENRES.has(g)).slice(0, 6);
    if (cleanGenres.length > 0) {
      payload.genres = cleanGenres;
    }
  }
  if (updates.shopUrl !== undefined) {
    const cleanUrl = sanitizeHttpsOrEmpty(updates.shopUrl, 500);
    if (cleanUrl) {
      payload.shopUrl = cleanUrl;
    }
  }

  try {
    await updateDoc(doc(db, 'users', uid, 'books', docId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, bookPath);
  }
}

async function removeBook(uid, bookId) {
  const docId = getBookDocId(bookId);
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
  try {
    const batch = writeBatch(db);
    bookIds.forEach(id => {
      batch.delete(doc(db, 'users', uid, 'books', getBookDocId(id)));
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, colPath);
  }
}

export {
  auth,
  db,
  ensureUserProfile,
  updateUserProfile,
  updateYearlyGoal,
  signInWithGoogle,
  signOutGoogle,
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
};
