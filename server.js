import express from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { promisify } from 'util';
import { fileURLToPath } from 'url';

const scryptAsync = promisify(crypto.scrypt);
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const DATA_DIR = path.resolve(__dirname, '.data');
const COVERS_DIR = path.resolve(DATA_DIR, 'covers');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');

const ALLOWED_STATUSES = new Set(['tbr', 'reading', 'read', 'dnf']);
const ALLOWED_FORMATS = new Set(['novel', 'webnovel', 'light-novel', 'manhwa', 'manhua', 'manga']);
const ALLOWED_RELEASE_STATUSES = new Set(['completed', 'ongoing', 'hiatus']);
const ALLOWED_UPDATE_DAYS = new Set(['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun']);
const ALLOWED_QUOTE_CARD_STYLES = new Set(['linen', 'parchment', 'botanical', 'candlelight', 'midnight', 'rose']);
const ALLOWED_AVATARS = new Set([
  'default', 'sleepy-cat', 'tea-bunny', 'bookish-fox',
  'froggy-reader', 'cloud-bear', 'moon-owl',
]);
const ALLOWED_GENRES = new Set([
  'Literary Fiction', 'Contemporary', 'Historical', 'Mystery',
  'Thriller', 'Horror', 'Psychological', 'Non-Fiction',
  'Fantasy', 'Sci-Fi', 'Action', 'Supernatural', 'Dark Fantasy',
  'Isekai / Regression', 'Murim / Martial Arts',
  'Xianxia / Cultivation', 'System / LitRPG',
  'Romance', 'Romantasy', 'Historical Romance',
  'Slice of Life', 'Comedy', 'Drama', 'BL / GL',
  // Legacy labels preserved for compatibility
  'Fiction', 'Academic', 'Dark', 'Manhwa', 'Manhua',
]);
const GENRE_LABEL_RE = /^[a-zA-Z0-9][a-zA-Z0-9 &/\-'()]*$/;
const MAX_CUSTOM_GENRES = 30;
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_BOOKS_PER_USER = 2500;

function sanitizeGenreLabel(raw) {
  if (typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 32);
  if (!cleaned || !GENRE_LABEL_RE.test(cleaned)) return '';
  return cleaned;
}

function sanitizeActivityMap(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const dateRe = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;
  const clamp = (val, max) => {
    const n = Math.floor(Number(val) || 0);
    return Number.isFinite(n) && n > 0 ? Math.min(max, n) : 0;
  };
  const out = {};
  const entries = Object.entries(input)
    .filter(([k]) => dateRe.test(k))
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-400);
  for (const [dateKey, val] of entries) {
    if (!val || typeof val !== 'object') continue;
    const chapters = clamp(val.chapters, 9999);
    const journalEntries = clamp(val.journalEntries, 999);
    const booksFinished = clamp(val.booksFinished, 99);
    const sessions = clamp(val.sessions, 99);
    if (chapters + journalEntries + booksFinished + sessions <= 0) continue;
    out[dateKey] = {
      date: dateKey,
      chapters,
      journalEntries,
      booksFinished,
      sessions,
    };
  }
  return out;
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

// In-memory rate limiter for auth endpoints (per IP)
const authAttempts = new Map();
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 25;

// In-memory active sessions (opaque random bearer tokens)
const sessions = new Map();

// In-memory Spotify OAuth state & token sessions (tokens stay strictly server-side)
const spotifyOAuthStates = new Map();
const spotifySessions = new Map();
const SPOTIFY_COOKIE_NAME = 'rn_spotify_sid';
const SPOTIFY_STATE_TTL_MS = 10 * 60 * 1000;
const SPOTIFY_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

function ensureDataDir() {
  if (!STORE_PATH.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid store path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
  }
  if (!fs.existsSync(COVERS_DIR)) {
    fs.mkdirSync(COVERS_DIR, { recursive: true, mode: 0o700 });
  }
}

function loadStore() {
  ensureDataDir();
  if (!fs.existsSync(STORE_PATH)) {
    return { users: [], libraries: {}, quotes: {} };
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      libraries: parsed.libraries && typeof parsed.libraries === 'object' ? parsed.libraries : {},
      quotes: parsed.quotes && typeof parsed.quotes === 'object' ? parsed.quotes : {},
    };
  } catch {
    return { users: [], libraries: {}, quotes: {} };
  }
}

function saveStore(store) {
  ensureDataDir();
  const tempPath = path.resolve(DATA_DIR, `store.${process.pid}.tmp`);
  fs.writeFileSync(tempPath, JSON.stringify(store, null, 2), { mode: 0o600 });
  fs.renameSync(tempPath, STORE_PATH);
}

let store = loadStore();

async function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = await scryptAsync(password, salt, 64);
  return `${salt}:${derived.toString('hex')}`;
}

async function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = await scryptAsync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (keyBuf.length !== derived.length) return false;
  return crypto.timingSafeEqual(keyBuf, derived);
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    userId,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });
  return token;
}

function getAuthenticatedUser(req) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  if (!token) return null;

  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    sessions.delete(token);
    return null;
  }

  const user = store.users.find(u => u.id === session.userId);
  if (!user) {
    sessions.delete(token);
    return null;
  }
  return { user, token };
}

function requireAuth(req, res, next) {
  const auth = getAuthenticatedUser(req);
  if (!auth) {
    return res.status(401).json({ error: 'Please sign in to continue.' });
  }
  req.user = auth.user;
  req.authToken = auth.token;
  next();
}

function checkRateLimit(req, res, next) {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const record = authAttempts.get(key);
  if (!record || record.resetAt < now) {
    authAttempts.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }
  record.count += 1;
  if (record.count > RATE_LIMIT_MAX) {
    return res.status(429).json({ error: 'Too many attempts. Please wait a few minutes and try again.' });
  }
  next();
}

function sanitizeHttpsUrl(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^(javascript|data|vbscript|file|blob|mailto|tel):/i.test(trimmed)) return null;
  const candidate = /^https?:\/\//i.test(trimmed)
    ? trimmed
    : (/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]+)+([/:?#].*)?$/.test(trimmed) ? `https://${trimmed}` : '');
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    if (!parsed.hostname || !parsed.hostname.includes('.')) return null;
    parsed.protocol = 'https:';
    const str = parsed.toString();
    return str.length <= 500 ? str : null;
  } catch {
    return null;
  }
}

function normalizeProgressInt(val) {
  const num = Math.floor(Number(val));
  if (Number.isInteger(num) && num >= 0 && num <= 99999) return num;
  return 0;
}

function sanitizeBooks(input) {
  if (!Array.isArray(input)) return null;
  const cleaned = [];
  for (const item of input.slice(0, MAX_BOOKS_PER_USER)) {
    if (!item || typeof item !== 'object') continue;
    const title = typeof item.title === 'string' ? item.title.trim().slice(0, 180) : '';
    if (!title) continue;

    const author = typeof item.author === 'string' && item.author.trim()
      ? item.author.trim().slice(0, 120)
      : 'Unknown Author';

    const format = ALLOWED_FORMATS.has(item.format) ? item.format : 'novel';
    const isSeries = Boolean(item.isSeries);
    const releaseStatus = ALLOWED_RELEASE_STATUSES.has(item.releaseStatus)
      ? item.releaseStatus
      : (format === 'novel' ? 'completed' : 'ongoing');
    const hiatusNote = format !== 'novel' && typeof item.hiatusNote === 'string'
      ? item.hiatusNote.trim().slice(0, 140)
      : '';
    const updateDaysOrder = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    const rawUpdateDays = Array.isArray(item.updateDays) ? item.updateDays : [];
    const pickedDays = new Set(
      rawUpdateDays
        .map(d => (typeof d === 'string' ? d.trim().toLowerCase() : ''))
        .filter(d => ALLOWED_UPDATE_DAYS.has(d))
    );
    const updateDays = format !== 'novel' && releaseStatus === 'ongoing'
      ? updateDaysOrder.filter(d => pickedDays.has(d))
      : [];
    const progressCurrent = normalizeProgressInt(item.progressCurrent);
    const progressTotal = normalizeProgressInt(item.progressTotal);
    const status = ALLOWED_STATUSES.has(item.status) ? item.status : 'tbr';
    const genres = normalizeGenresList(item.genres, 6);
    const ratingNum = Number(item.rating);
    const rating = Number.isFinite(ratingNum) && ratingNum >= 0 && ratingNum <= 5
      ? Math.round(ratingNum * 2) / 2
      : 0;
    const note = typeof item.note === 'string' ? item.note.trim().slice(0, 140) : '';
    const idNum = Number(item.id);
    const id = Number.isFinite(idNum) && idNum > 0 ? Math.floor(idNum) : Date.now() + cleaned.length;

    const cover = sanitizeHttpsUrl(item.cover);
    const defaultLink = (format === 'manhwa' || format === 'manhua' || format === 'manga')
      ? `https://anilist.co/search/manga?search=${encodeURIComponent(title)}`
      : `https://www.amazon.in/s?k=${encodeURIComponent(`${title} ${author}`)}`;
    const shopUrl = sanitizeHttpsUrl(item.shopUrl) || defaultLink;

    const finishedNum = Number(item.finishedAt);
    const finishedAt = Number.isFinite(finishedNum) && finishedNum > 946684800000 ? Math.floor(finishedNum) : null;

    cleaned.push({
      id,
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
      status,
      rating,
      note,
      ...(finishedAt ? { finishedAt } : {}),
    });
  }
  return cleaned;
}

function sanitizeQuotes(input) {
  if (!Array.isArray(input)) return null;
  const cleaned = [];
  const seen = new Set();
  for (const item of input.slice(0, 300)) {
    if (!item || typeof item !== 'object') continue;
    const text = typeof item.text === 'string' ? item.text.trim().slice(0, 800) : '';
    if (!text) continue;
    const rawId = typeof item.id === 'string' ? item.id.trim().slice(0, 64) : '';
    const id = /^[a-zA-Z0-9_\-]+$/.test(rawId) && !seen.has(rawId)
      ? rawId
      : `q_${Date.now()}_${cleaned.length}`;
    seen.add(id);
    const bookIdNum = Math.floor(Number(item.bookId) || 0);
    const bookId = Number.isInteger(bookIdNum) && bookIdNum >= 0 ? bookIdNum : 0;
    const bookTitle = typeof item.bookTitle === 'string' && item.bookTitle.trim()
      ? item.bookTitle.trim().slice(0, 180)
      : 'Untitled';
    const bookAuthor = typeof item.bookAuthor === 'string' ? item.bookAuthor.trim().slice(0, 120) : '';
    const speaker = typeof item.speaker === 'string' ? item.speaker.trim().slice(0, 80) : '';
    const marker = typeof item.marker === 'string' ? item.marker.trim().slice(0, 48) : '';
    const cardStyle = ALLOWED_QUOTE_CARD_STYLES.has(item.cardStyle) ? item.cardStyle : 'linen';
    const createdAtNum = Number(item.createdAt);
    const createdAt = Number.isFinite(createdAtNum) && createdAtNum > 0 ? Math.floor(createdAtNum) : Date.now();
    cleaned.push({
      id,
      bookId,
      bookTitle,
      bookAuthor,
      text,
      speaker,
      marker,
      cardStyle,
      createdAt,
      updatedAt: Date.now(),
    });
  }
  return cleaned;
}

function normalizeYearlyGoal(val) {
  const num = Math.floor(Number(val));
  if (Number.isInteger(num) && num >= 1 && num <= 365) return num;
  return 12;
}

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatarId: ALLOWED_AVATARS.has(user.avatarId) ? user.avatarId : 'default',
    yearlyGoal: normalizeYearlyGoal(user.yearlyGoal),
    customGenres: normalizeCustomGenres(user.customGenres),
  };
}

app.use(express.json({ limit: '4mb' }));

// Block access to server source, config, and private data files (allow static avatar images)
const BLOCKED_FILES = new Set([
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/firebase-applet-config.json',
  '/firebase-blueprint.json',
  '/firestore.rules',
  '/security_spec.md',
  '/eslint.config.mjs',
  '/bun.lock',
  '/.env',
  '/.env.example',
]);

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  const isBlockedSrc = req.path.startsWith('/src/') && !req.path.startsWith('/src/assets/images/');
  if (BLOCKED_FILES.has(req.path) || req.path.startsWith('/.data') || req.path.startsWith('/.env') || isBlockedSrc) {
    return res.status(404).send('Not Found');
  }
  next();
});

/* ==========================================================================
   Auth API Routes
   ========================================================================== */
app.post('/api/auth/register', checkRateLimit, async (req, res) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (name.length < 1 || name.length > 80) {
      return res.status(400).json({ error: 'Please enter your name (1–80 characters).' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 160) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be at least 8 characters.' });
    }

    if (store.users.some(u => u.email === email)) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    const avatarId = ALLOWED_AVATARS.has(req.body?.avatarId) ? req.body.avatarId : 'default';
    const yearlyGoal = normalizeYearlyGoal(req.body?.yearlyGoal);
    const customGenres = normalizeCustomGenres(req.body?.customGenres);
    const passwordHash = await hashPassword(password);
    const user = {
      id: crypto.randomUUID(),
      name,
      email,
      avatarId,
      yearlyGoal,
      customGenres,
      passwordHash,
      createdAt: new Date().toISOString(),
    };

    const initialBooks = Array.isArray(req.body?.initialBooks)
      ? sanitizeBooks(req.body.initialBooks) || []
      : [];

    store.users.push(user);
    store.libraries[user.id] = initialBooks;
    saveStore(store);

    const token = createSession(user.id);
    return res.status(201).json({
      token,
      user: publicUser(user),
      books: store.libraries[user.id],
    });
  } catch (err) {
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Could not create account right now.' });
  }
});

app.post('/api/auth/login', checkRateLimit, async (req, res) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({ error: 'Please enter your email and password.' });
    }

    const user = store.users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = createSession(user.id);
    const books = Array.isArray(store.libraries[user.id]) ? store.libraries[user.id] : [];
    return res.json({
      token,
      user: publicUser(user),
      books,
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Could not sign in right now.' });
  }
});

app.post('/api/auth/logout', requireAuth, (req, res) => {
  sessions.delete(req.authToken);
  return res.json({ ok: true });
});

app.get('/api/auth/me', requireAuth, (req, res) => {
  return res.json({ user: publicUser(req.user) });
});

app.patch('/api/auth/profile', requireAuth, (req, res) => {
  if (req.body?.name !== undefined) {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (name.length < 1 || name.length > 80) {
      return res.status(400).json({ error: 'Please enter a display name (1–80 characters).' });
    }
    req.user.name = name;
  }

  if (req.body?.avatarId !== undefined) {
    const avatarId = typeof req.body.avatarId === 'string' ? req.body.avatarId : '';
    if (!ALLOWED_AVATARS.has(avatarId)) {
      return res.status(400).json({ error: 'Invalid avatar selection.' });
    }
    req.user.avatarId = avatarId;
  }

  if (req.body?.yearlyGoal !== undefined) {
    const goalNum = Math.floor(Number(req.body.yearlyGoal));
    if (!Number.isInteger(goalNum) || goalNum < 1 || goalNum > 365) {
      return res.status(400).json({ error: 'Yearly goal must be between 1 and 365 books.' });
    }
    req.user.yearlyGoal = goalNum;
  }

  if (req.body?.customGenres !== undefined) {
    if (!Array.isArray(req.body.customGenres)) {
      return res.status(400).json({ error: 'Custom genres must be a list.' });
    }
    req.user.customGenres = normalizeCustomGenres(req.body.customGenres);
  }

  saveStore(store);
  return res.json({ user: publicUser(req.user) });
});

/* ==========================================================================
   Book Cover & Metadata Lookup (Open Library primary + Google Books fallback)
   ========================================================================== */
async function fetchWithTimeout(url, timeoutMs = 4500) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'TheReadingNook/1.0 (book-cover-lookup)' },
    });
  } finally {
    clearTimeout(timer);
  }
}

async function lookupOpenLibrary(title, author) {
  const queries = [];
  const params = new URLSearchParams({
    title,
    limit: '8',
    fields: 'title,author_name,cover_i',
  });
  if (author) params.set('author', author);
  queries.push(`https://openlibrary.org/search.json?${params.toString()}`);

  // Broad fallback query if structured title+author returns no cover
  const broad = new URLSearchParams({
    q: `${title} ${author}`.trim(),
    limit: '8',
    fields: 'title,author_name,cover_i',
  });
  queries.push(`https://openlibrary.org/search.json?${broad.toString()}`);

  for (const url of queries) {
    try {
      const res = await fetchWithTimeout(url, 4500);
      if (!res.ok) continue;
      const data = await res.json();
      const docs = Array.isArray(data.docs) ? data.docs : [];
      const withCover = docs.find(d => Number.isInteger(d.cover_i) && d.cover_i > 0);
      if (withCover) {
        return {
          cover: `https://covers.openlibrary.org/b/id/${withCover.cover_i}-M.jpg?default=false`,
          author: Array.isArray(withCover.author_name) && withCover.author_name[0]
            ? String(withCover.author_name[0]).trim().slice(0, 120)
            : null,
        };
      }
    } catch {
      // Try next strategy
    }
  }
  return null;
}

async function lookupGoogleBooks(title, author) {
  try {
    const q = author ? `intitle:${title} inauthor:${author}` : `intitle:${title}`;
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(q)}&maxResults=5`;
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) return null;
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];
    for (const item of items) {
      const links = item?.volumeInfo?.imageLinks;
      const rawThumb = links?.thumbnail || links?.smallThumbnail;
      if (rawThumb) {
        const clean = sanitizeHttpsUrl(rawThumb.replace(/&edge=curl/gi, ''));
        if (clean) {
          return {
            cover: clean,
            author: Array.isArray(item.volumeInfo?.authors) && item.volumeInfo.authors[0]
              ? String(item.volumeInfo.authors[0]).trim().slice(0, 120)
              : null,
          };
        }
      }
    }
  } catch {
    // Ignore fallback failure
  }
  return null;
}

async function lookupAniList(title, format) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const countryMap = {
      manhwa: 'KR',
      manhua: 'CN',
      manga: 'JP',
    };
    const country = countryMap[format] || null;
    const gql = `
      query ($search: String, $country: CountryCode) {
        Media(search: $search, type: MANGA, countryOfOrigin: $country) {
          chapters
          status
          coverImage { large medium }
          staff(perPage: 2) { nodes { name { full } } }
        }
      }
    `;

    const tryQuery = async countryCode => {
      const res = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'TheReadingNook/1.0 (book-cover-lookup)',
        },
        body: JSON.stringify({
          query: gql,
          variables: countryCode ? { search: title, country: countryCode } : { search: title },
        }),
      });
      if (!res.ok) return null;
      const data = await res.json();
      return data?.data?.Media || null;
    };

    let media = country ? await tryQuery(country) : null;
    if (!media) {
      media = await tryQuery(null);
    }
    if (!media) return null;

    const cover = sanitizeHttpsUrl(media.coverImage?.large || media.coverImage?.medium);
    if (!cover) return null;

    const staffName = media.staff?.nodes?.[0]?.name?.full;
    const statusMap = {
      FINISHED: 'completed',
      RELEASING: 'ongoing',
      HIATUS: 'hiatus',
    };

    return {
      cover,
      author: typeof staffName === 'string' && staffName.trim() ? staffName.trim().slice(0, 120) : null,
      totalChapters: Number.isInteger(media.chapters) && media.chapters > 0 ? media.chapters : null,
      releaseStatus: statusMap[media.status] || null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function lookupAppleBooks(title, author) {
  try {
    const term = `${title} ${author}`.trim();
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=ebook&limit=6`;
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) return null;
    const data = await res.json();
    const items = Array.isArray(data.results) ? data.results : [];
    for (const item of items) {
      const rawArt = item?.artworkUrl100 || item?.artworkUrl60;
      if (rawArt) {
        const hiRes = sanitizeHttpsUrl(rawArt.replace(/\/\d+x\d+bb\./i, '/600x600bb.'));
        if (hiRes) {
          return {
            cover: hiRes,
            author: typeof item.artistName === 'string' && item.artistName.trim()
              ? item.artistName.trim().slice(0, 120)
              : null,
          };
        }
      }
    }
  } catch {
    // Ignore fallback failure
  }
  return null;
}

async function lookupMangaDex(title) {
  try {
    const url = `https://api.mangadex.org/manga?title=${encodeURIComponent(title)}&includes[]=cover_art&includes[]=author&limit=6`;
    const res = await fetchWithTimeout(url, 4500);
    if (!res.ok) return null;
    const data = await res.json();
    const list = Array.isArray(data.data) ? data.data : [];
    for (const manga of list) {
      const rels = Array.isArray(manga?.relationships) ? manga.relationships : [];
      const coverRel = rels.find(r => r.type === 'cover_art' && r.attributes?.fileName);
      if (!coverRel || !manga.id) continue;
      const fileName = String(coverRel.attributes.fileName);
      if (!/^[a-zA-Z0-9._-]+$/.test(fileName)) continue;
      const authorRel = rels.find(r => r.type === 'author' && r.attributes?.name);
      return {
        cover: `https://uploads.mangadex.org/covers/${encodeURIComponent(manga.id)}/${encodeURIComponent(fileName)}.512.jpg`,
        author: authorRel?.attributes?.name ? String(authorRel.attributes.name).trim().slice(0, 120) : null,
      };
    }
  } catch {
    // Ignore fallback failure
  }
  return null;
}

async function searchAniListCovers(query, format) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const countryMap = { manhwa: 'KR', manhua: 'CN', manga: 'JP' };
    const country = countryMap[format] || null;
    const gql = `
      query ($search: String, $country: CountryCode) {
        Page(page: 1, perPage: 6) {
          media(search: $search, type: MANGA, countryOfOrigin: $country) {
            title { english romaji }
            coverImage { large medium }
            staff(perPage: 1) { nodes { name { full } } }
          }
        }
      }
    `;
    const run = async cc => {
      const res = await fetch('https://graphql.anilist.co', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'User-Agent': 'TheReadingNook/1.0 (cover-search)',
        },
        body: JSON.stringify({ query: gql, variables: cc ? { search: query, country: cc } : { search: query } }),
      });
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data?.data?.Page?.media) ? data.data.Page.media : [];
    };
    let list = country ? await run(country) : [];
    if (!list.length) list = await run(null);
    return list
      .map(m => {
        const url = sanitizeHttpsUrl(m?.coverImage?.large || m?.coverImage?.medium);
        if (!url) return null;
        return {
          url,
          title: (m.title?.english || m.title?.romaji || query).slice(0, 120),
          author: m.staff?.nodes?.[0]?.name?.full ? String(m.staff.nodes[0].name.full).slice(0, 80) : '',
          source: 'AniList',
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

async function searchMangaDexCovers(query) {
  try {
    const url = `https://api.mangadex.org/manga?title=${encodeURIComponent(query)}&includes[]=cover_art&includes[]=author&limit=6`;
    const res = await fetchWithTimeout(url, 4500);
    if (!res.ok) return [];
    const data = await res.json();
    const list = Array.isArray(data.data) ? data.data : [];
    return list
      .map(manga => {
        const rels = Array.isArray(manga?.relationships) ? manga.relationships : [];
        const coverRel = rels.find(r => r.type === 'cover_art' && r.attributes?.fileName);
        if (!coverRel || !manga.id) return null;
        const fileName = String(coverRel.attributes.fileName);
        if (!/^[a-zA-Z0-9._-]+$/.test(fileName)) return null;
        const titles = manga.attributes?.title || {};
        const title = titles.en || Object.values(titles)[0] || query;
        const authorRel = rels.find(r => r.type === 'author' && r.attributes?.name);
        return {
          url: `https://uploads.mangadex.org/covers/${encodeURIComponent(manga.id)}/${encodeURIComponent(fileName)}.512.jpg`,
          title: String(title).slice(0, 120),
          author: authorRel?.attributes?.name ? String(authorRel.attributes.name).slice(0, 80) : '',
          source: 'MangaDex',
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function searchAppleBooksCovers(query) {
  try {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=ebook&limit=6`;
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) return [];
    const data = await res.json();
    const items = Array.isArray(data.results) ? data.results : [];
    return items
      .map(item => {
        const rawArt = item?.artworkUrl100 || item?.artworkUrl60;
        if (!rawArt) return null;
        const hiRes = sanitizeHttpsUrl(rawArt.replace(/\/\d+x\d+bb\./i, '/600x600bb.'));
        if (!hiRes) return null;
        return {
          url: hiRes,
          title: String(item.trackName || query).slice(0, 120),
          author: String(item.artistName || '').slice(0, 80),
          source: 'Apple Books',
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

async function searchOpenLibraryCovers(query) {
  try {
    const params = new URLSearchParams({ q: query, limit: '8', fields: 'title,author_name,cover_i' });
    const res = await fetchWithTimeout(`https://openlibrary.org/search.json?${params.toString()}`, 4500);
    if (!res.ok) return [];
    const data = await res.json();
    const docs = Array.isArray(data.docs) ? data.docs : [];
    return docs
      .filter(d => Number.isInteger(d.cover_i) && d.cover_i > 0)
      .slice(0, 6)
      .map(d => ({
        url: `https://covers.openlibrary.org/b/id/${d.cover_i}-M.jpg?default=false`,
        title: String(d.title || query).slice(0, 120),
        author: Array.isArray(d.author_name) && d.author_name[0] ? String(d.author_name[0]).slice(0, 80) : '',
        source: 'Open Library',
      }));
  } catch {
    return [];
  }
}

async function searchGoogleBooksCovers(query) {
  try {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=6`;
    const res = await fetchWithTimeout(url, 4000);
    if (!res.ok) return [];
    const data = await res.json();
    const items = Array.isArray(data.items) ? data.items : [];
    return items
      .map(item => {
        const links = item?.volumeInfo?.imageLinks;
        const rawThumb = links?.thumbnail || links?.smallThumbnail;
        if (!rawThumb) return null;
        const clean = sanitizeHttpsUrl(rawThumb.replace(/&edge=curl/gi, ''));
        if (!clean) return null;
        return {
          url: clean,
          title: String(item.volumeInfo?.title || query).slice(0, 120),
          author: Array.isArray(item.volumeInfo?.authors) && item.volumeInfo.authors[0]
            ? String(item.volumeInfo.authors[0]).slice(0, 80)
            : '',
          source: 'Google Books',
        };
      })
      .filter(Boolean);
  } catch {
    return [];
  }
}

app.get('/api/book-lookup', async (req, res) => {
  const title = typeof req.query.title === 'string' ? req.query.title.trim().slice(0, 180) : '';
  const rawAuthor = typeof req.query.author === 'string' ? req.query.author.trim().slice(0, 120) : '';
  const author = rawAuthor && rawAuthor.toLowerCase() !== 'unknown author' ? rawAuthor : '';
  const rawFormat = typeof req.query.format === 'string' ? req.query.format.trim().toLowerCase() : 'novel';
  const format = ALLOWED_FORMATS.has(rawFormat) ? rawFormat : 'novel';

  if (!title) {
    return res.status(400).json({ error: 'Book title is required.' });
  }

  const isComicOrLightNovel = format === 'manhwa' || format === 'manhua' || format === 'manga' || format === 'light-novel';

  if (isComicOrLightNovel) {
    const al = await lookupAniList(title, format);
    if (al?.cover) {
      return res.json({
        cover: al.cover,
        author: al.author,
        totalChapters: al.totalChapters,
        releaseStatus: al.releaseStatus,
        source: 'anilist',
      });
    }
    const md = await lookupMangaDex(title);
    if (md?.cover) {
      return res.json({ cover: md.cover, author: md.author, totalChapters: null, releaseStatus: null, source: 'mangadex' });
    }
  }

  const ol = await lookupOpenLibrary(title, author);
  if (ol?.cover) {
    return res.json({ cover: ol.cover, author: ol.author, totalChapters: null, releaseStatus: null, source: 'openlibrary' });
  }

  const ab = await lookupAppleBooks(title, author);
  if (ab?.cover) {
    return res.json({ cover: ab.cover, author: ab.author, totalChapters: null, releaseStatus: null, source: 'applebooks' });
  }

  if (!isComicOrLightNovel) {
    const al = await lookupAniList(title, format);
    if (al?.cover) {
      return res.json({
        cover: al.cover,
        author: al.author,
        totalChapters: al.totalChapters,
        releaseStatus: al.releaseStatus,
        source: 'anilist',
      });
    }
  }

  const gb = await lookupGoogleBooks(title, author);
  if (gb?.cover) {
    return res.json({ cover: gb.cover, author: gb.author, totalChapters: null, releaseStatus: null, source: 'googlebooks' });
  }

  return res.json({ cover: null, author: null, totalChapters: null, releaseStatus: null, source: null });
});

app.get('/api/cover-search', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 180) : '';
  const rawFormat = typeof req.query.format === 'string' ? req.query.format.trim().toLowerCase() : 'novel';
  const format = ALLOWED_FORMATS.has(rawFormat) ? rawFormat : 'novel';

  if (!q) {
    return res.status(400).json({ error: 'Search query is required.' });
  }

  const isComic = format === 'manhwa' || format === 'manhua' || format === 'manga' || format === 'light-novel';
  const tasks = isComic
    ? [
        searchAniListCovers(q, format),
        searchMangaDexCovers(q),
        searchAppleBooksCovers(q),
        searchOpenLibraryCovers(q),
        searchGoogleBooksCovers(q),
      ]
    : [
        searchAppleBooksCovers(q),
        searchOpenLibraryCovers(q),
        searchGoogleBooksCovers(q),
        searchAniListCovers(q, format),
        searchMangaDexCovers(q),
      ];

  const settled = await Promise.allSettled(tasks);
  const seen = new Set();
  const results = [];

  for (const bucket of settled) {
    if (bucket.status !== 'fulfilled' || !Array.isArray(bucket.value)) continue;
    for (const item of bucket.value) {
      if (!item?.url || seen.has(item.url) || item.url.length > 980) continue;
      seen.add(item.url);
      results.push(item);
      if (results.length >= 18) break;
    }
    if (results.length >= 18) break;
  }

  return res.json({ results });
});

/* ==========================================================================
   Direct Cover Image Upload (JPEG / PNG / WebP)
   ========================================================================== */
function getAppOrigin() {
  const raw = typeof process.env.APP_URL === 'string' ? process.env.APP_URL.trim().replace(/\/+$/, '') : '';
  if (raw && /^https?:\/\/.+/.test(raw)) return raw;
  return `http://localhost:${PORT}`;
}

app.post('/api/covers/upload', (req, res) => {
  try {
    const dataUrl = typeof req.body?.dataUrl === 'string' ? req.body.dataUrl.trim() : '';
    const match = dataUrl.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP image.' });
    }

    const mimeSubtype = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (!buffer.length || buffer.length > 512 * 1024) {
      return res.status(400).json({ error: 'Cover image is too large (max 512 KB after compression).' });
    }

    // Validate image magic bytes
    const isJpeg = buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    const isPng = buffer.length >= 4 && buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
    const isWebp = buffer.length >= 12 && buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP';

    let ext = null;
    if (mimeSubtype === 'jpeg' && isJpeg) ext = 'jpg';
    else if (mimeSubtype === 'png' && isPng) ext = 'png';
    else if (mimeSubtype === 'webp' && isWebp) ext = 'webp';

    if (!ext) {
      return res.status(400).json({ error: 'Uploaded file does not match a valid image format.' });
    }

    ensureDataDir();
    const filename = `${crypto.randomUUID()}.${ext}`;
    const destPath = path.resolve(COVERS_DIR, filename);
    if (!destPath.startsWith(COVERS_DIR + path.sep)) {
      return res.status(400).json({ error: 'Invalid upload destination.' });
    }

    fs.writeFileSync(destPath, buffer, { mode: 0o600 });
    const origin = getAppOrigin();
    const coverUrl = origin.startsWith('https://')
      ? `${origin}/api/covers/${filename}`
      : `${origin}/api/covers/${filename}`;

    return res.status(201).json({ url: coverUrl });
  } catch (err) {
    console.error('Cover upload error:', err);
    return res.status(500).json({ error: 'Could not save uploaded cover right now.' });
  }
});

app.get('/api/covers/:filename', (req, res) => {
  const filename = String(req.params.filename || '');
  if (!/^[0-9a-f-]{36}\.(jpg|png|webp)$/.test(filename)) {
    return res.status(404).send('Not Found');
  }
  const filePath = path.resolve(COVERS_DIR, filename);
  if (!filePath.startsWith(COVERS_DIR + path.sep) || !fs.existsSync(filePath)) {
    return res.status(404).send('Not Found');
  }
  const mimeMap = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };
  const ext = filename.split('.').pop();
  res.setHeader('Content-Type', mimeMap[ext] || 'application/octet-stream');
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  return res.sendFile(filePath);
});

/* ==========================================================================
   Spotify OAuth 2.0 Account Connection & Apple Music MusicKit Status
   ========================================================================== */
function parseCookies(req) {
  const raw = req.headers.cookie || '';
  const map = {};
  raw.split(';').forEach(part => {
    const idx = part.indexOf('=');
    if (idx === -1) return;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (key) map[key] = decodeURIComponent(val);
  });
  return map;
}

function getSpotifySession(req) {
  const cookies = parseCookies(req);
  const sid = cookies[SPOTIFY_COOKIE_NAME];
  if (!sid) return null;
  const session = spotifySessions.get(sid);
  if (!session) return null;
  if (session.expiresAt < Date.now()) {
    spotifySessions.delete(sid);
    return null;
  }
  return { sid, session };
}

function setSpotifyCookie(res, sid) {
  res.setHeader(
    'Set-Cookie',
    `${SPOTIFY_COOKIE_NAME}=${encodeURIComponent(sid)}; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=${Math.floor(SPOTIFY_SESSION_TTL_MS / 1000)}`
  );
}

function clearSpotifyCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${SPOTIFY_COOKIE_NAME}=; Path=/; HttpOnly; Secure; SameSite=None; Partitioned; Max-Age=0`
  );
}

function getSpotifyConfig() {
  const clientId = (process.env.SPOTIFY_CLIENT_ID || '').trim();
  const clientSecret = (process.env.SPOTIFY_CLIENT_SECRET || '').trim();
  const redirectUri = `${getAppOrigin()}/auth/spotify/callback`;
  return {
    clientId,
    clientSecret,
    redirectUri,
    configured: Boolean(clientId && clientSecret),
  };
}

async function refreshSpotifyAccessToken(session) {
  const { clientId, clientSecret } = getSpotifyConfig();
  if (!clientId || !clientSecret || !session.refreshToken) return null;

  const body = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: session.refreshToken,
  });
  const basic = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');
  const res = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${basic}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data.access_token) return null;
  session.accessToken = data.access_token;
  if (data.refresh_token) session.refreshToken = data.refresh_token;
  session.tokenExpiresAt = Date.now() + Math.max(60, Number(data.expires_in) || 3600) * 1000 - 30000;
  return session.accessToken;
}

app.get('/api/spotify/status', (req, res) => {
  const cfg = getSpotifyConfig();
  const active = getSpotifySession(req);
  return res.json({
    configured: cfg.configured,
    connected: Boolean(active),
    user: active?.session?.user || null,
    redirectUri: cfg.redirectUri,
  });
});

app.get('/api/spotify/auth-url', (_req, res) => {
  const cfg = getSpotifyConfig();
  if (!cfg.configured) {
    return res.status(503).json({
      error: 'Spotify connection needs SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in environment settings.',
      configured: false,
      redirectUri: cfg.redirectUri,
    });
  }

  // Clean stale states
  const now = Date.now();
  for (const [k, exp] of spotifyOAuthStates.entries()) {
    if (exp < now) spotifyOAuthStates.delete(k);
  }

  const state = crypto.randomBytes(16).toString('hex');
  spotifyOAuthStates.set(state, now + SPOTIFY_STATE_TTL_MS);

  const params = new URLSearchParams({
    client_id: cfg.clientId,
    response_type: 'code',
    redirect_uri: cfg.redirectUri,
    scope: 'playlist-read-private playlist-read-collaborative user-library-read',
    state,
    show_dialog: 'true',
  });

  return res.json({
    url: `https://accounts.spotify.com/authorize?${params.toString()}`,
    redirectUri: cfg.redirectUri,
  });
});

async function handleSpotifyCallback(req, res) {
  const code = typeof req.query.code === 'string' ? req.query.code : '';
  const state = typeof req.query.state === 'string' ? req.query.state : '';
  const oauthError = typeof req.query.error === 'string' ? req.query.error : '';

  const renderPopupResult = (type, message) => {
    const safeType = JSON.stringify(type);
    const safeMsg = JSON.stringify(message);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><title>Spotify Connection</title></head>
<body style="font-family: system-ui, sans-serif; padding: 32px; text-align: center; color: #2b2433; background: #faf5f0;">
  <p>${message.replace(/[<>&"]/g, '')}</p>
  <script>
    if (window.opener) {
      window.opener.postMessage({ type: ${safeType}, message: ${safeMsg} }, '*');
      window.close();
    } else {
      window.location.href = '/';
    }
  </script>
</body>
</html>`);
  };

  if (oauthError) {
    return renderPopupResult('SPOTIFY_OAUTH_ERROR', 'Spotify authorization was cancelled.');
  }

  const stateExp = spotifyOAuthStates.get(state);
  spotifyOAuthStates.delete(state);
  if (!state || !stateExp || stateExp < Date.now()) {
    return res.status(400).send('Invalid or expired Spotify authorization state. Please close this window and try again.');
  }

  const cfg = getSpotifyConfig();
  if (!cfg.configured || !code) {
    return renderPopupResult('SPOTIFY_OAUTH_ERROR', 'Spotify could not complete sign-in.');
  }

  try {
    const tokenBody = new URLSearchParams({
      grant_type: 'authorization_code',
      code,
      redirect_uri: cfg.redirectUri,
    });
    const basic = Buffer.from(`${cfg.clientId}:${cfg.clientSecret}`).toString('base64');
    const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: tokenBody.toString(),
    });
    if (!tokenRes.ok) {
      return renderPopupResult('SPOTIFY_OAUTH_ERROR', 'Spotify rejected the sign-in request.');
    }
    const tokenData = await tokenRes.json();
    if (!tokenData.access_token) {
      return renderPopupResult('SPOTIFY_OAUTH_ERROR', 'No Spotify access token returned.');
    }

    let user = { displayName: 'Spotify Listener', image: null };
    try {
      const meRes = await fetch('https://api.spotify.com/v1/me', {
        headers: { 'Authorization': `Bearer ${tokenData.access_token}` },
      });
      if (meRes.status === 403) {
        return renderPopupResult(
          'SPOTIFY_OAUTH_ERROR',
          'Spotify blocked this account because the Spotify app is still in Development Mode. Request Extended Quota Mode (or add users under User Management) in Spotify Developer Dashboard.'
        );
      }
      if (meRes.ok) {
        const me = await meRes.json();
        user = {
          displayName: String(me.display_name || me.id || 'Spotify Listener').slice(0, 80),
          image: sanitizeHttpsUrl(me.images?.[0]?.url || ''),
        };
      }
    } catch {
      // Non-fatal profile fetch failure
    }

    const sid = crypto.randomBytes(32).toString('hex');
    spotifySessions.set(sid, {
      accessToken: tokenData.access_token,
      refreshToken: tokenData.refresh_token || null,
      tokenExpiresAt: Date.now() + Math.max(60, Number(tokenData.expires_in) || 3600) * 1000 - 30000,
      expiresAt: Date.now() + SPOTIFY_SESSION_TTL_MS,
      user,
    });

    setSpotifyCookie(res, sid);
    return renderPopupResult('SPOTIFY_OAUTH_SUCCESS', 'Connected to Spotify. Returning to your reading nook...');
  } catch (err) {
    console.error('Spotify callback error:', err);
    return renderPopupResult('SPOTIFY_OAUTH_ERROR', 'Could not complete Spotify connection.');
  }
}

app.get(['/auth/spotify/callback', '/auth/spotify/callback/'], handleSpotifyCallback);

app.get('/api/spotify/playlists', async (req, res) => {
  const active = getSpotifySession(req);
  if (!active) {
    return res.status(401).json({ connected: false, error: 'Spotify is not connected.' });
  }

  let { accessToken } = active.session;
  if (Date.now() >= active.session.tokenExpiresAt) {
    accessToken = await refreshSpotifyAccessToken(active.session);
    if (!accessToken) {
      spotifySessions.delete(active.sid);
      clearSpotifyCookie(res);
      return res.status(401).json({ connected: false, error: 'Spotify session expired. Please reconnect.' });
    }
  }

  try {
    const spRes = await fetch('https://api.spotify.com/v1/me/playlists?limit=24', {
      headers: { 'Authorization': `Bearer ${accessToken}` },
    });
    if (spRes.status === 401) {
      const refreshed = await refreshSpotifyAccessToken(active.session);
      if (!refreshed) {
        spotifySessions.delete(active.sid);
        clearSpotifyCookie(res);
        return res.status(401).json({ connected: false, error: 'Spotify session expired. Please reconnect.' });
      }
      const retryRes = await fetch('https://api.spotify.com/v1/me/playlists?limit=24', {
        headers: { 'Authorization': `Bearer ${refreshed}` },
      });
      if (!retryRes.ok) {
        return res.status(502).json({ error: 'Could not load your Spotify playlists right now.' });
      }
      const retryData = await retryRes.json();
      const playlists = (Array.isArray(retryData.items) ? retryData.items : [])
        .filter(p => p && p.id)
        .map(p => ({
          id: String(p.id),
          name: String(p.name || 'Untitled Playlist').slice(0, 100),
          owner: String(p.owner?.display_name || '').slice(0, 60),
          tracksTotal: Number(p.tracks?.total) || 0,
          image: sanitizeHttpsUrl(p.images?.[0]?.url || ''),
          embedUrl: `https://open.spotify.com/embed/playlist/${encodeURIComponent(p.id)}?utm_source=generator`,
        }));
      return res.json({ connected: true, user: active.session.user, playlists });
    }

    if (spRes.status === 403) {
      return res.status(403).json({
        error: 'Spotify is currently limiting sign-ins to Development Mode testers. Switch your Spotify app to Extended Quota Mode in Spotify Developer Dashboard so anyone can connect.',
      });
    }

    if (!spRes.ok) {
      return res.status(502).json({ error: 'Could not load your Spotify playlists right now.' });
    }

    const data = await spRes.json();
    const playlists = (Array.isArray(data.items) ? data.items : [])
      .filter(p => p && p.id)
      .map(p => ({
        id: String(p.id),
        name: String(p.name || 'Untitled Playlist').slice(0, 100),
        owner: String(p.owner?.display_name || '').slice(0, 60),
        tracksTotal: Number(p.tracks?.total) || 0,
        image: sanitizeHttpsUrl(p.images?.[0]?.url || ''),
        embedUrl: `https://open.spotify.com/embed/playlist/${encodeURIComponent(p.id)}?utm_source=generator`,
      }));

    return res.json({ connected: true, user: active.session.user, playlists });
  } catch (err) {
    console.error('Spotify playlists error:', err);
    return res.status(500).json({ error: 'Could not fetch Spotify playlists right now.' });
  }
});

app.post('/api/spotify/disconnect', (req, res) => {
  if (req.headers['x-requested-with'] !== 'ReadingNook') {
    return res.status(403).json({ error: 'Forbidden request.' });
  }
  const active = getSpotifySession(req);
  if (active) {
    spotifySessions.delete(active.sid);
  }
  clearSpotifyCookie(res);
  return res.json({ ok: true });
});

app.get('/api/apple-music/status', (_req, res) => {
  const token = (process.env.APPLE_MUSIC_DEVELOPER_TOKEN || '').trim();
  return res.json({
    configured: Boolean(token),
    developerToken: token || null,
  });
});

/* ==========================================================================
   Authenticated Library API Routes
   ========================================================================== */
app.get('/api/books', requireAuth, (req, res) => {
  const books = Array.isArray(store.libraries[req.user.id]) ? store.libraries[req.user.id] : [];
  return res.json({ books });
});

app.put('/api/books', requireAuth, (req, res) => {
  const sanitized = sanitizeBooks(req.body?.books);
  if (sanitized === null) {
    return res.status(400).json({ error: 'Invalid library payload.' });
  }
  store.libraries[req.user.id] = sanitized;
  saveStore(store);
  return res.json({ books: sanitized });
});

app.get('/api/quotes', requireAuth, (req, res) => {
  const quotes = Array.isArray(store.quotes?.[req.user.id]) ? store.quotes[req.user.id] : [];
  return res.json({ quotes });
});

app.put('/api/quotes', requireAuth, (req, res) => {
  const sanitized = sanitizeQuotes(req.body?.quotes);
  if (sanitized === null) {
    return res.status(400).json({ error: 'Invalid quotes payload.' });
  }
  if (!store.quotes || typeof store.quotes !== 'object') {
    store.quotes = {};
  }
  store.quotes[req.user.id] = sanitized;
  saveStore(store);
  return res.json({ quotes: sanitized });
});

app.get('/api/activity', requireAuth, (req, res) => {
  const activity = store.activity && typeof store.activity[req.user.id] === 'object'
    ? store.activity[req.user.id]
    : {};
  return res.json({ activity });
});

app.put('/api/activity', requireAuth, (req, res) => {
  const sanitized = sanitizeActivityMap(req.body?.activity);
  if (sanitized === null) {
    return res.status(400).json({ error: 'Invalid activity payload.' });
  }
  if (!store.activity || typeof store.activity !== 'object') {
    store.activity = {};
  }
  store.activity[req.user.id] = sanitized;
  saveStore(store);
  return res.json({ activity: sanitized });
});

/* ==========================================================================
   Static Assets & SPA Fallback
   ========================================================================== */
app.use(express.static(__dirname, {
  dotfiles: 'ignore',
  setHeaders(res, filePath) {
    if (filePath.endsWith('.js') || filePath.endsWith('.css') || filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache');
    }
  },
}));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/') || req.path.startsWith('/public/') || /\.[a-z0-9]{2,5}$/i.test(req.path)) {
    return res.status(404).send('Not Found');
  }
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
});
