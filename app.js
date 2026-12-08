const STORAGE_KEY = 'myLibrary';
const THEME_KEY = 'theme';
const GUEST_PROFILE_KEY = 'nookGuestProfile';
const CUSTOM_GENRES_KEY = 'nookCustomGenres';
const INSIGHTS_EXPANDED_KEY = 'nookInsightsExpanded';
let insightsExpanded = false;
const MAX_CUSTOM_GENRES = 30;
const CUSTOM_GENRE_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9 &/\-'()]*$/;
const CUSTOM_GENRE_SWATCHES = [
    '#E6D5F5', '#D4ECE5', '#FBE0CF', '#D5E5FA', '#F7D7E4',
    '#E5EBC8', '#F8E7BE', '#D6E9F0', '#ECD8E4', '#DFDDD2'
];

const CUTE_AVATARS = [
    { id: 'sleepy-cat', label: 'Sleepy Cat', src: './src/assets/images/avatar_cat_gouache_1796100361156.jpg' },
    { id: 'tea-bunny', label: 'Tea Bunny', src: './src/assets/images/avatar_bunny_gouache_1796100361248.jpg' },
    { id: 'bookish-fox', label: 'Bookish Fox', src: './src/assets/images/avatar_fox_gouache_1796100362879.jpg' },
    { id: 'froggy-reader', label: 'Froggy', src: './src/assets/images/avatar_frog_gouache_1796100362045.jpg' },
    { id: 'cloud-bear', label: 'Cloud Bear', src: './src/assets/images/avatar_bear_gouache_1796100363948.jpg' },
    { id: 'moon-owl', label: 'Moon Owl', src: './src/assets/images/avatar_owl_gouache_1796100365103.jpg' }
];

const FORMAT_META = {
    'novel': { label: 'Novel', plural: 'Novels', tracksChapters: false, defaultRelease: 'completed' },
    'manhwa': { label: 'Manhwa', plural: 'Manhwa', tracksChapters: true, defaultRelease: 'ongoing' },
    'manhua': { label: 'Manhua', plural: 'Manhua', tracksChapters: true, defaultRelease: 'ongoing' },
    'manga': { label: 'Manga', plural: 'Manga', tracksChapters: true, defaultRelease: 'ongoing' },
    'webnovel': { label: 'Webnovel', plural: 'Webnovels', tracksChapters: true, defaultRelease: 'ongoing' },
    'light-novel': { label: 'Light Novel', plural: 'Light Novels', tracksChapters: true, defaultRelease: 'ongoing' }
};

const GENRE_CATALOG = [
    // Core Fiction & Moods
    { name: 'Literary Fiction', category: 'fiction', color: '#CDE4FB' },
    { name: 'Contemporary', category: 'fiction', color: '#D7E8F7' },
    { name: 'Historical', category: 'fiction', color: '#F6E2C8' },
    { name: 'Mystery', category: 'fiction', color: '#E3D5FA' },
    { name: 'Thriller', category: 'fiction', color: '#C7DDF7' },
    { name: 'Horror', category: 'fiction', color: '#F9CFC9' },
    { name: 'Psychological', category: 'fiction', color: '#DDD4EC' },
    { name: 'Non-Fiction', category: 'fiction', color: '#CFE9DC' },

    // Speculative, Action & Manhwa/Manhua Tropes
    { name: 'Fantasy', category: 'speculative', color: '#F9EDCA' },
    { name: 'Sci-Fi', category: 'speculative', color: '#D5F0D2' },
    { name: 'Action', category: 'speculative', color: '#FCD5C5' },
    { name: 'Supernatural', category: 'speculative', color: '#D9D2F8' },
    { name: 'Dark Fantasy', category: 'speculative', color: '#DDD6DC' },
    { name: 'Isekai / Regression', category: 'speculative', color: '#CBEAF2' },
    { name: 'Murim / Martial Arts', category: 'speculative', color: '#F7D8C4' },
    { name: 'Xianxia / Cultivation', category: 'speculative', color: '#D3ECE2' },
    { name: 'System / LitRPG', category: 'speculative', color: '#C8E1FA' },

    // Romance & Slice of Life
    { name: 'Romance', category: 'romance', color: '#FAD2DF' },
    { name: 'Romantasy', category: 'romance', color: '#F5CAE4' },
    { name: 'Historical Romance', category: 'romance', color: '#F9DFD8' },
    { name: 'Slice of Life', category: 'romance', color: '#DCEFD6' },
    { name: 'Comedy', category: 'romance', color: '#FCF0C5' },
    { name: 'Drama', category: 'romance', color: '#EAD3E8' },
    { name: 'BL / GL', category: 'romance', color: '#F7CEE8' }
];

const GENRE_COLORS = {
    ...Object.fromEntries(GENRE_CATALOG.map(g => [g.name, g.color])),
    // Legacy colors for older saved books
    'Fiction': '#CDE4FB',
    'Academic': '#FCE0CC',
    'Dark': '#DDD8D3',
    'Manhwa': '#CCEBF2',
    'Manhua': '#DDD6FB'
};

const TROPE_CATALOG = [
    'Found Family', 'Slow Burn', 'Enemies to Lovers', 'Friends to Lovers',
    'Grumpy x Sunshine', 'Forced Proximity', 'Second Chance', 'Morally Grey',
    'Unreliable Narrator', 'Chosen One', 'Political Intrigue', 'Time Loop',
    'Academic Rivals', 'Overpowered MC', 'Revenge Arc', 'Cozy & Low-Stakes'
];

const BOOKISH_THEMES = {
    light: { label: 'Light', swatch: '#B86B82', isDark: false },
    parchment: { label: 'Warm Parchment', swatch: '#9E5338', isDark: false },
    sage: { label: 'Sage Library', swatch: '#4B755D', isDark: false },
    candlelight: { label: 'Candlelight', swatch: '#DDA15E', isDark: true },
    dark: { label: 'Midnight', swatch: '#E4A3B6', isDark: true }
};

const SPINE_PALETTES = [
    { bg: '#6C4B5E', ink: '#FBF7F4' },
    { bg: '#3E5569', ink: '#F6F8FA' },
    { bg: '#4E6655', ink: '#F6FAF6' },
    { bg: '#8C5B46', ink: '#FCF8F2' },
    { bg: '#564C6D', ink: '#F8F6FC' },
    { bg: '#7A6847', ink: '#FCF9F0' },
    { bg: '#475D63', ink: '#F4F9FA' },
    { bg: '#844F5A', ink: '#FDF6F7' },
    { bg: '#5A6146', ink: '#F9FAF3' },
    { bg: '#5B463B', ink: '#FAF4EE' }
];

const RATING_LABELS = {
    5: 'Perfection',
    4.5: 'Nearly flawless',
    4: 'Great',
    3.5: 'Really enjoyed',
    3: 'Decent',
    2.5: 'Mixed feelings',
    2: 'Not for me',
    1.5: 'Struggled through',
    1: 'Disliked',
    0.5: 'Rough read'
};

const SAMPLE_BOOKS = [
    {
        id: 1700000001,
        title: 'Piranesi',
        author: 'Susanna Clarke',
        format: 'novel',
        isSeries: false,
        releaseStatus: 'completed',
        progressCurrent: 0,
        progressTotal: 0,
        cover: null,
        shopUrl: 'https://www.amazon.in/s?k=Piranesi%20Susanna%20Clarke',
        genres: ['Fantasy', 'Mystery'],
        status: 'reading',
        rating: 0,
        note: ''
    },
    {
        id: 1700000002,
        title: 'Omniscient Reader',
        author: 'Singsyong',
        format: 'manhwa',
        isSeries: false,
        releaseStatus: 'ongoing',
        progressCurrent: 184,
        progressTotal: 0,
        cover: null,
        shopUrl: 'https://anilist.co/search/manga?search=Omniscient%20Reader',
        genres: ['Action', 'System / LitRPG', 'Fantasy'],
        status: 'reading',
        rating: 0,
        note: ''
    },
    {
        id: 1700000003,
        title: "Heaven Official's Blessing",
        author: 'Mo Xiang Tong Xiu',
        format: 'manhua',
        isSeries: false,
        releaseStatus: 'ongoing',
        progressCurrent: 0,
        progressTotal: 0,
        cover: null,
        shopUrl: "https://anilist.co/search/manga?search=Heaven%20Official's%20Blessing",
        genres: ['Xianxia / Cultivation', 'Romance', 'Fantasy'],
        status: 'tbr',
        rating: 0,
        note: ''
    },
    {
        id: 1700000004,
        title: 'The Secret History',
        author: 'Donna Tartt',
        format: 'novel',
        isSeries: false,
        releaseStatus: 'completed',
        progressCurrent: 0,
        progressTotal: 0,
        cover: null,
        shopUrl: 'https://www.amazon.in/s?k=The%20Secret%20History%20Donna%20Tartt',
        genres: ['Literary Fiction', 'Psychological'],
        status: 'read',
        rating: 5,
        note: 'Atmospheric, sharp, and impossible to put down.'
    }
];

const SPOTIFY_PLAYLISTS = [
    { id: 'lofi', label: 'Lo-Fi Beats', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWWQRwui0ExPn?utm_source=generator' },
    { id: 'piano', label: 'Peaceful Piano', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO?utm_source=generator' },
    { id: 'study', label: 'Instrumental Study', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX9sIqqvKsjG8?utm_source=generator' },
    { id: 'ambient', label: 'Ambient Relaxation', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DX3Ogo9pFvBkY?utm_source=generator' },
    { id: 'jazz', label: 'Rainy Café Jazz', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWV7EzJMK2FUI?utm_source=generator' },
    { id: 'classical', label: 'Classical Reading', embed: 'https://open.spotify.com/embed/playlist/37i9dQZF1DWWEJlAGA9gs0?utm_source=generator' }
];

const APPLE_PLAYLISTS = [
    { id: 'pure-focus', label: 'Pure Focus', embed: 'https://embed.music.apple.com/us/playlist/pure-focus/pl.dbd712beded846528443d09593261040' },
    { id: 'classical-chill', label: 'Classical Chill', embed: 'https://embed.music.apple.com/us/playlist/classical-chill/pl.a515916b850a496f85c49022a6668018' },
    { id: 'beatstrumentals', label: 'Lo-Fi Beats', embed: 'https://embed.music.apple.com/us/playlist/beatstrumentals/pl.f54198ad42404535be13eabf3835fb22' },
    { id: 'acoustic-chill', label: 'Acoustic Chill', embed: 'https://embed.music.apple.com/us/playlist/acoustic-chill/pl.11b03c1421524148b70c6e59500f14e5' },
    { id: 'piano-chill', label: 'Piano Chill', embed: 'https://embed.music.apple.com/us/playlist/piano-chill/pl.b62f18a91a984049927067162502138b' }
];

const AMBIENT_LABELS = {
    rain: 'Soft Rain',
    fireplace: 'Fireplace',
    library: 'Quiet Library',
    breeze: 'Evening Breeze'
};

const DEFAULT_YEARLY_GOAL = 12;
const GOAL_RING_RADIUS = 24;
const GOAL_RING_CIRCUMFERENCE = 2 * Math.PI * GOAL_RING_RADIUS;
const READING_MODE_PREFS_KEY = 'nookReadingModePrefs';
const JOURNAL_STORAGE_KEY = 'nookBookJournals';
const LORE_STORAGE_KEY = 'nookBookLore';
const MILESTONES_STORAGE_KEY = 'nookBookMilestones';
const READ_VIEW_KEY = 'nookReadShelfView';
const QUOTES_STORAGE_KEY = 'nookQuoteVaultV1';
const CALENDAR_MODE_KEY = 'nookReleaseCalendarMode';
const ACTIVITY_STORAGE_KEY = 'nookActivityLogV1';

const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
];
const MONTH_SHORT_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const WEEKDAYS = [
    { code: 'mon', short: 'Mon', full: 'Monday', jsDay: 1 },
    { code: 'tue', short: 'Tue', full: 'Tuesday', jsDay: 2 },
    { code: 'wed', short: 'Wed', full: 'Wednesday', jsDay: 3 },
    { code: 'thu', short: 'Thu', full: 'Thursday', jsDay: 4 },
    { code: 'fri', short: 'Fri', full: 'Friday', jsDay: 5 },
    { code: 'sat', short: 'Sat', full: 'Saturday', jsDay: 6 },
    { code: 'sun', short: 'Sun', full: 'Sunday', jsDay: 0 }
];
const WEEKDAY_ORDER = WEEKDAYS.map(d => d.code);

const QUOTE_CARD_THEMES = {
    linen: { bg: '#FAF7F5', ink: '#2C2636', border: '#E7DCE2', accent: '#B86B82', muted: '#72687E', rule: 'rgba(44, 38, 54, 0.12)' },
    parchment: { bg: '#F5EFE4', ink: '#2E241C', border: '#E2D4BF', accent: '#9E5338', muted: '#766452', rule: 'rgba(46, 36, 28, 0.14)' },
    botanical: { bg: '#EFF3EE', ink: '#1F2E25', border: '#D2DFD1', accent: '#4B755D', muted: '#586F60', rule: 'rgba(31, 46, 37, 0.14)' },
    rose: { bg: '#F8EFF2', ink: '#32222B', border: '#E8D2DA', accent: '#9E4E68', muted: '#7A5F6C', rule: 'rgba(50, 34, 43, 0.13)' },
    candlelight: { bg: '#1A1512', ink: '#F4ECE3', border: '#362B24', accent: '#DDA15E', muted: '#B6A494', rule: 'rgba(244, 236, 227, 0.14)' },
    midnight: { bg: '#16131C', ink: '#F2ECF8', border: '#2E273B', accent: '#E4A3B6', muted: '#A99FB8', rule: 'rgba(242, 236, 248, 0.14)' }
};

const QUOTE_CARD_RATIOS = {
    square: { width: 540, height: 540, padding: '48px 46px 38px' },
    portrait: { width: 540, height: 675, padding: '54px 48px 42px' },
    wide: { width: 720, height: 405, padding: '38px 50px 32px' }
};

let library = loadLibrary();
let quotes = loadGuestQuotes();
let activityLog = loadGuestActivityLog();
let unsubscribeFirestoreQuotes = null;
let unsubscribeFirestoreActivity = null;
let isMigratingLocalQuotes = false;
let isMigratingLocalActivity = false;
let releaseScheduleView = 'today';
let releaseCalendarMode = loadReleaseCalendarMode();
let editingQuoteId = null;
let activeQuoteStyle = 'linen';
let activeQuoteRatio = 'square';
let activeQuoteTab = 'studio';
let wrappedPeriodMode = 'month';
let wrappedStyle = 'linen';
let wrappedYear = new Date().getFullYear();
let wrappedMonth = new Date().getMonth();
let heatmapHighlightTimer = null;
let readingSessionLoggedCurrent = false;
let currentBookId = null;
let editingBookId = null;
let journalBookId = null;
let activeNotebookTab = 'journal';
let journalEntries = [];
let journalLoading = false;
let editingJournalEntryId = null;
let pendingDeleteJournalEntryId = null;
let unsubscribeBookJournal = null;
let loreEntries = [];
let loreLoading = false;
let editingLoreEntryId = null;
let pendingDeleteLoreEntryId = null;
let activeLoreCategory = 'all';
let unsubscribeBookLore = null;
let bookMilestones = [];
let milestonesLoading = false;
let freshlyCelebratedMilestoneId = null;
let milestoneCelebrateTimer = null;
let pendingDeleteMilestoneId = null;
let unsubscribeBookMilestones = null;
let readShelfView = localStorage.getItem(READ_VIEW_KEY) === 'spines' ? 'spines' : 'cards';
let tbrJarCurrentPick = null;
let tbrJarTimer = null;
let coverPickerBookId = null;
let coverPickerTab = 'search';
let pendingCoverUploadDataUrl = null;
let progressPromptState = null; // { bookId, moveToReading }
let readingModeBookId = null;
let readingModeOpen = false;
let soundDrawerOpen = false;
let bookDrawerOpen = false;
let activeRmShelfTab = 'reading';
let sessionControlsTimer = null;
let readingTimerInterval = null;
let readingTimerRunning = false;
let readingTimerPresetMin = 0; // 0 = open stopwatch, >0 = countdown minutes
let readingTimerSeconds = 0;
let activeMusicTab = 'spotify';
let activeSpotifyEmbed = SPOTIFY_PLAYLISTS[0].embed;
let activeAppleEmbed = APPLE_PLAYLISTS[0].embed;
let activeAmbientMode = null;
let ambientAudioCtx = null;
let ambientMasterGain = null;
let ambientActiveNodes = [];
let ambientCrackleTimer = null;
let spotifyState = { configured: false, connected: false, user: null, playlists: [], redirectUri: '' };
let appleMusicState = { configured: false, developerToken: null, connected: false, playlists: [] };
let selectedModalRating = 5;
let activeShelfFilter = 'all';
let activeFormatFilter = 'all';
let activeGenreFilter = null;
let activeComposerGenreCat = 'all';
let activeLegendGenreCat = 'all';
let composerGenreDrawerOpen = false;
let showAllLegendGenres = false;
let activeEditGenreCat = 'all';
let expandedGenreBookIds = new Set();
let pendingConfirmAction = null;
let toastTimer = null;

// In-memory auth session (never persisted to localStorage or sessionStorage)
let authToken = null;
let currentUser = null;
let authProvider = null; // 'google' | 'email' | null
let authMode = 'login';
let unsubscribeFirestoreBooks = null;
let isMigratingLocalBooks = false;
let guestProfile = loadGuestProfile();
let customGenres = loadGuestCustomGenres();
let selectedProfileAvatar = 'default';

function getProgressMode(book) {
    const format = getBookFormat(book);
    if (format === 'novel') {
        return book?.isSeries ? 'part' : 'none';
    }
    return 'chapter';
}

function getFormatMeta(format) {
    return FORMAT_META[format] || FORMAT_META.novel;
}

function getBookFormat(book) {
    if (book && FORMAT_META[book.format]) return book.format;
    const genres = Array.isArray(book?.genres) ? book.genres : [];
    if (genres.includes('Manhwa')) return 'manhwa';
    if (genres.includes('Manhua')) return 'manhua';
    return 'novel';
}

function getDefaultBookLink(title, author, format) {
    if (format === 'manhwa' || format === 'manhua' || format === 'manga') {
        return `https://anilist.co/search/manga?search=${encodeURIComponent(title)}`;
    }
    const q = `${title} ${author === 'Unknown Author' ? '' : author}`.trim();
    return `https://www.amazon.in/s?k=${encodeURIComponent(q)}`;
}

function normalizeYearlyGoal(val) {
    const parsed = Number.parseInt(val, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return DEFAULT_YEARLY_GOAL;
    return Math.min(365, parsed);
}

function loadGuestProfile() {
    try {
        const raw = localStorage.getItem(GUEST_PROFILE_KEY);
        const parsed = raw ? JSON.parse(raw) : null;
        if (parsed && typeof parsed === 'object') {
            const name = typeof parsed.name === 'string' && parsed.name.trim()
                ? parsed.name.trim().slice(0, 80)
                : 'Reader';
            const validAvatar = parsed.avatarId === 'default' || CUTE_AVATARS.some(a => a.id === parsed.avatarId);
            const yearlyGoal = normalizeYearlyGoal(parsed.yearlyGoal);
            return { name, avatarId: validAvatar ? parsed.avatarId : 'sleepy-cat', yearlyGoal };
        }
    } catch {
        // Ignore malformed guest profile
    }
    return { name: 'Reader', avatarId: 'sleepy-cat', yearlyGoal: DEFAULT_YEARLY_GOAL };
}

function saveGuestProfile(profile) {
    guestProfile = {
        name: String(profile.name ?? guestProfile.name ?? 'Reader').trim().slice(0, 80) || 'Reader',
        avatarId: profile.avatarId === 'default' || CUTE_AVATARS.some(a => a.id === profile.avatarId)
            ? profile.avatarId
            : (guestProfile.avatarId || 'sleepy-cat'),
        yearlyGoal: normalizeYearlyGoal(profile.yearlyGoal ?? guestProfile.yearlyGoal)
    };
    localStorage.setItem(GUEST_PROFILE_KEY, JSON.stringify(guestProfile));
}

function getActiveProfile() {
    if (currentUser) {
        return {
            name: currentUser.name || currentUser.email || 'Reader',
            avatarId: currentUser.avatarId || 'default',
            photoURL: currentUser.photoURL || '',
            yearlyGoal: normalizeYearlyGoal(currentUser.yearlyGoal)
        };
    }
    return {
        name: guestProfile.name || 'Reader',
        avatarId: guestProfile.avatarId || 'sleepy-cat',
        photoURL: '',
        yearlyGoal: normalizeYearlyGoal(guestProfile.yearlyGoal)
    };
}

function getYearlyGoal() {
    return getActiveProfile().yearlyGoal;
}

function getAvatarPreset(avatarId) {
    return CUTE_AVATARS.find(a => a.id === avatarId) || null;
}

function renderAvatarIntoElement(el, profile) {
    if (!el) return;
    const initial = (profile.name || 'R').trim().charAt(0).toUpperCase() || 'R';
    const preset = getAvatarPreset(profile.avatarId);
    const imgSrc = preset ? preset.src : sanitizeSafeUrl(profile.photoURL);

    el.textContent = '';
    if (imgSrc) {
        const img = document.createElement('img');
        img.src = imgSrc;
        img.alt = preset ? preset.label : '';
        img.className = 'account-avatar-img';
        img.referrerPolicy = 'no-referrer';
        img.onerror = () => {
            el.textContent = initial;
        };
        el.appendChild(img);
    } else {
        el.textContent = initial;
    }
}

function loadLibrary() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function saveLibrary() {
    if (authProvider === 'google') {
        // Firestore mutations are persisted individually via ReadingNookFirebase
        return;
    }
    if (authToken && currentUser) {
        syncBooksToServer(library);
        return;
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
}

async function syncBooksToServer(books) {
    if (!authToken) return;
    try {
        const res = await fetch('/api/books', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ books })
        });
        if (res.status === 401) {
            clearClientSession();
            showToast('Your session expired. Please sign in again.');
        }
    } catch {
        showToast('Could not sync changes to your account.');
    }
}

function sanitizeSafeUrl(raw) {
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

function isDefaultGeneratedBookLink(url) {
    if (!url || typeof url !== 'string') return true;
    const trimmed = url.trim();
    if (!trimmed) return true;
    return trimmed.startsWith('https://anilist.co/search/manga?search=')
        || trimmed.startsWith('https://www.amazon.in/s?k=');
}

function formatReadingLinkDisplay(book) {
    const format = getBookFormat(book);
    const defaultUrl = getDefaultBookLink(book.title || '', book.author || '', format);
    const safeUrl = sanitizeSafeUrl(book.shopUrl) || defaultUrl;
    const isCustom = !isDefaultGeneratedBookLink(safeUrl);
    if (!isCustom) {
        return {
            href: safeUrl,
            hostLabel: (format === 'manhwa' || format === 'manhua' || format === 'manga') ? 'AniList' : 'Find',
            isCustom: false
        };
    }
    try {
        const host = new URL(safeUrl).hostname.replace(/^www\./i, '');
        return {
            href: safeUrl,
            hostLabel: host || 'Read link',
            isCustom: true
        };
    } catch {
        return {
            href: safeUrl,
            hostLabel: 'Read link',
            isCustom: true
        };
    }
}

function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('is-visible');
    }, 2600);
}

/* ==========================================================================
   Bookish Theme Management (5 Curated Themes)
   ========================================================================== */
let currentTheme = 'light';

function isDarkThemeActive() {
    return Boolean(BOOKISH_THEMES[currentTheme]?.isDark);
}

function applyTheme(theme) {
    const normalized = BOOKISH_THEMES[theme] ? theme : 'light';
    currentTheme = normalized;
    document.body.classList.remove('dark-mode', 'theme-parchment', 'theme-sage', 'theme-candlelight');
    if (normalized === 'dark') {
        document.body.classList.add('dark-mode');
    } else if (normalized === 'parchment') {
        document.body.classList.add('theme-parchment');
    } else if (normalized === 'sage') {
        document.body.classList.add('theme-sage');
    } else if (normalized === 'candlelight') {
        document.body.classList.add('theme-candlelight');
    }

    const meta = BOOKISH_THEMES[normalized];
    const labelEl = document.getElementById('theme-trigger-label');
    const swatchEl = document.getElementById('theme-trigger-swatch');
    if (labelEl) labelEl.textContent = meta.label;
    if (swatchEl) swatchEl.style.background = meta.swatch;

    document.querySelectorAll('[data-theme-opt]').forEach(btn => {
        const active = btn.dataset.themeOpt === normalized;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
    });

    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
        const themeColors = {
            light: '#FAF7F5',
            parchment: '#F6EFE2',
            sage: '#F2F5F1',
            candlelight: '#1C1612',
            dark: '#16131C',
        };
        themeColorMeta.setAttribute('content', themeColors[normalized] || '#FAF7F5');
    }

    if (insightsExpanded) {
        renderFormatDistributionChart();
    }
}

function setTheme(theme) {
    const normalized = BOOKISH_THEMES[theme] ? theme : 'light';
    localStorage.setItem(THEME_KEY, normalized);
    applyTheme(normalized);
    closeThemeMenu();
}

function toggleThemeMenu(event) {
    if (event) event.stopPropagation();
    const popover = document.getElementById('theme-popover');
    const btn = document.getElementById('theme-menu-btn');
    if (!popover) return;
    const isHidden = popover.classList.toggle('hidden');
    if (btn) btn.setAttribute('aria-expanded', String(!isHidden));
    if (!isHidden && btn) {
        const rect = btn.getBoundingClientRect();
        const popoverWidth = 244;
        const wouldClipLeft = rect.right - popoverWidth < 12;
        popover.classList.toggle('align-left', wouldClipLeft);
    }
}

function closeThemeMenu() {
    const popover = document.getElementById('theme-popover');
    const btn = document.getElementById('theme-menu-btn');
    if (popover) popover.classList.add('hidden');
    if (btn) btn.setAttribute('aria-expanded', 'false');
}

function toggleDarkMode() {
    setTheme(isDarkThemeActive() ? 'light' : 'dark');
}

document.addEventListener('click', event => {
    const wrap = document.getElementById('theme-picker-wrap');
    if (wrap && !wrap.contains(event.target)) {
        closeThemeMenu();
    }
});

/* ==========================================================================
   Genre Checkboxes, Format Controls & Filter Index
   ========================================================================== */
function normalizeUpdateDays(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const out = [];
    for (const item of raw) {
        const code = String(item || '').trim().toLowerCase();
        if (WEEKDAY_ORDER.includes(code) && !seen.has(code)) {
            seen.add(code);
            out.push(code);
        }
    }
    return WEEKDAY_ORDER.filter(code => out.includes(code));
}

function syncWeekdayOptionState(input) {
    if (!input) return;
    const label = input.closest('.weekday-opt');
    if (label) label.classList.toggle('is-selected', Boolean(input.checked));
}

function getCheckedUpdateDays(inputName) {
    const checked = Array.from(document.querySelectorAll(`input[name="${inputName}"]:checked`))
        .map(cb => cb.value);
    return normalizeUpdateDays(checked);
}

function setCheckedUpdateDays(inputName, days) {
    const normalized = new Set(normalizeUpdateDays(days));
    document.querySelectorAll(`input[name="${inputName}"]`).forEach(cb => {
        cb.checked = normalized.has(cb.value);
        syncWeekdayOptionState(cb);
    });
}

function handleComposerReleaseChange() {
    const format = document.getElementById('book-format')?.value || 'novel';
    const releaseStatus = document.getElementById('release-status')?.value || 'ongoing';
    const updateDaysGroup = document.getElementById('composer-update-days-group');
    const hiatusNoteGroup = document.getElementById('composer-hiatus-note-group');
    const showDays = format !== 'novel' && releaseStatus === 'ongoing';
    const showHiatusNote = format !== 'novel' && releaseStatus === 'hiatus';
    if (updateDaysGroup) updateDaysGroup.classList.toggle('hidden', !showDays);
    if (hiatusNoteGroup) hiatusNoteGroup.classList.toggle('hidden', !showHiatusNote);
}

function handleComposerFormatChange() {
    const format = document.getElementById('book-format')?.value || 'novel';
    const isNovel = format === 'novel';
    const seriesGroup = document.getElementById('composer-series-group');
    const releaseGroup = document.getElementById('composer-release-group');
    const releaseSelect = document.getElementById('release-status');
    if (seriesGroup) seriesGroup.classList.toggle('hidden', !isNovel);
    if (releaseGroup) releaseGroup.classList.toggle('hidden', isNovel);
    if (releaseSelect) releaseSelect.value = getFormatMeta(format).defaultRelease;
    handleComposerReleaseChange();
}

function sanitizeCustomGenreLabel(raw) {
    if (typeof raw !== 'string') return '';
    const cleaned = raw.trim().replace(/\s+/g, ' ').slice(0, 32);
    if (!cleaned || !CUSTOM_GENRE_REGEX.test(cleaned)) return '';
    return cleaned;
}

function normalizeCustomGenresList(raw) {
    if (!Array.isArray(raw)) return [];
    const builtInLower = new Set(GENRE_CATALOG.map(g => g.name.toLowerCase()));
    const seen = new Set();
    const out = [];
    for (const item of raw) {
        const clean = sanitizeCustomGenreLabel(item);
        if (!clean) continue;
        const key = clean.toLowerCase();
        if (builtInLower.has(key) || seen.has(key)) continue;
        seen.add(key);
        out.push(clean);
        if (out.length >= MAX_CUSTOM_GENRES) break;
    }
    return out;
}

function loadGuestCustomGenres() {
    try {
        const raw = localStorage.getItem(CUSTOM_GENRES_KEY);
        if (!raw) return [];
        return normalizeCustomGenresList(JSON.parse(raw));
    } catch {
        return [];
    }
}

function saveGuestCustomGenres(list) {
    try {
        localStorage.setItem(CUSTOM_GENRES_KEY, JSON.stringify(normalizeCustomGenresList(list)));
    } catch {
        // Ignore storage quota issues
    }
}

function getGenreColor(genreName) {
    if (genreName && GENRE_COLORS[genreName]) {
        return GENRE_COLORS[genreName];
    }
    const key = String(genreName || 'genre').toLowerCase();
    let hash = 0;
    for (let i = 0; i < key.length; i += 1) {
        hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    }
    return CUSTOM_GENRE_SWATCHES[hash % CUSTOM_GENRE_SWATCHES.length];
}

function getAllGenreCatalog() {
    const builtInLower = new Set(GENRE_CATALOG.map(g => g.name.toLowerCase()));
    const seen = new Set(builtInLower);
    const savedCustomLower = new Set(customGenres.map(name => name.toLowerCase()));
    const entries = [...GENRE_CATALOG];

    customGenres.forEach(name => {
        const key = name.toLowerCase();
        if (seen.has(key)) return;
        seen.add(key);
        entries.push({
            name,
            category: 'custom',
            color: getGenreColor(name),
            isCustom: true
        });
    });

    library.forEach(book => {
        (book.genres || []).forEach(name => {
            const clean = sanitizeCustomGenreLabel(name);
            if (!clean) return;
            const key = clean.toLowerCase();
            if (seen.has(key)) return;
            seen.add(key);
            entries.push({
                name: clean,
                category: 'custom',
                color: getGenreColor(clean),
                isCustom: savedCustomLower.has(key)
            });
        });
    });

    return entries;
}

function updateCustomGenreTabVisibility() {
    const hasCustom = getAllGenreCatalog().some(g => g.category === 'custom');
    const composerTab = document.getElementById('composer-genre-tab-custom');
    const editTab = document.getElementById('edit-genre-tab-custom');
    const legendTab = document.getElementById('legend-genre-tab-custom');

    if (composerTab) composerTab.classList.toggle('hidden', !hasCustom);
    if (editTab) editTab.classList.toggle('hidden', !hasCustom);
    if (legendTab) legendTab.classList.toggle('hidden', !hasCustom);

    if (!hasCustom) {
        if (activeComposerGenreCat === 'custom') selectComposerGenreCategory('all');
        if (activeEditGenreCat === 'custom') selectEditGenreCategory('all');
        if (activeLegendGenreCat === 'custom') selectLegendGenreCategory('all');
    }
}

async function persistCustomGenres(nextList) {
    const normalized = normalizeCustomGenresList(nextList);
    customGenres = normalized;

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase?.updateCustomGenres) {
        try {
            const saved = await window.ReadingNookFirebase.updateCustomGenres(currentUser.id, normalized);
            customGenres = normalizeCustomGenresList(saved);
            currentUser = { ...currentUser, customGenres };
        } catch (err) {
            showToast(formatSyncError(err));
        }
        return customGenres;
    }

    if (authProvider === 'email' && authToken) {
        try {
            const res = await fetch('/api/auth/profile', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ customGenres: normalized })
            });
            const data = await res.json().catch(() => ({}));
            if (res.ok && data.user) {
                customGenres = normalizeCustomGenresList(data.user.customGenres);
                currentUser = data.user;
            } else if (!res.ok) {
                showToast(data.error || 'Could not save custom genres.');
            }
        } catch {
            showToast('Could not reach server to save custom genres.');
        }
        return customGenres;
    }

    saveGuestCustomGenres(normalized);
    return customGenres;
}

function renderComposerGenreOptions(selectedSet = null) {
    const checkboxList = document.getElementById('checkbox-list');
    if (!checkboxList) return;
    const selected = selectedSet || new Set(
        Array.from(document.querySelectorAll('input[name="genre"]:checked')).map(el => el.value)
    );
    const catalog = getAllGenreCatalog();
    checkboxList.innerHTML = catalog
        .map(g => {
            const checked = selected.has(g.name);
            const safeArg = escapeHtml(g.name).replace(/'/g, "\\'");
            const deleteBtn = g.isCustom
                ? `<button type="button" class="genre-option-delete" onclick="deleteCustomGenre('${safeArg}', event)" aria-label="Delete custom genre ${escapeHtml(g.name)}" title="Remove custom genre">×</button>`
                : '';
            return `
                <label class="genre-option ${checked ? 'is-selected' : ''} ${g.isCustom ? 'genre-option-custom' : ''}" data-genre-cat="${g.category}" data-genre-name="${escapeHtml(g.name.toLowerCase())}" style="--genre-tint: ${g.color}">
                    <input type="checkbox" name="genre" value="${escapeHtml(g.name)}" ${checked ? 'checked' : ''} onchange="handleGenreCheckboxChange(this)">
                    <span class="genre-swatch-dot" style="background: ${g.color}" aria-hidden="true"></span>
                    <span>${escapeHtml(g.name)}</span>
                    ${deleteBtn}
                </label>
            `;
        })
        .join('');
    updateCustomGenreTabVisibility();
    applyComposerGenreCategory();
    updateGenreSelectedCount();
}

function renderEditGenreOptions(selectedSet = null) {
    const listEl = document.getElementById('edit-checkbox-list');
    if (!listEl) return;
    const selected = selectedSet || new Set(
        Array.from(document.querySelectorAll('input[name="edit-genre"]:checked')).map(el => el.value)
    );
    const catalog = getAllGenreCatalog();
    listEl.innerHTML = catalog
        .map(g => {
            const checked = selected.has(g.name);
            const safeArg = escapeHtml(g.name).replace(/'/g, "\\'");
            const deleteBtn = g.isCustom
                ? `<button type="button" class="genre-option-delete" onclick="deleteCustomGenre('${safeArg}', event)" aria-label="Delete custom genre ${escapeHtml(g.name)}" title="Remove custom genre">×</button>`
                : '';
            return `
                <label class="genre-option ${checked ? 'is-selected' : ''} ${g.isCustom ? 'genre-option-custom' : ''}" data-edit-genre-cat="${g.category}" data-edit-genre-name="${escapeHtml(g.name.toLowerCase())}" style="--genre-tint: ${g.color}">
                    <input type="checkbox" name="edit-genre" value="${escapeHtml(g.name)}" ${checked ? 'checked' : ''} onchange="handleEditGenreCheckboxChange(this)">
                    <span class="genre-swatch-dot" style="background: ${g.color}" aria-hidden="true"></span>
                    <span>${escapeHtml(g.name)}</span>
                    ${deleteBtn}
                </label>
            `;
        })
        .join('');
    updateCustomGenreTabVisibility();
    applyEditGenreCategory();
    updateEditGenreCount();
}

function refreshAllGenrePickers() {
    renderComposerGenreOptions();
    if (editingBookId !== null) {
        renderEditGenreOptions();
    }
    renderGenreLegend();
}

function handleCustomGenreKeydown(event, source) {
    if (event.key === 'Enter') {
        event.preventDefault();
        event.stopPropagation();
        handleAddCustomGenre(source);
    }
}

async function handleAddCustomGenre(source) {
    const inputId = source === 'edit' ? 'edit-custom-genre-input' : 'composer-custom-genre-input';
    const inputEl = document.getElementById(inputId);
    if (!inputEl) return;

    const cleanName = sanitizeCustomGenreLabel(inputEl.value);
    if (!cleanName) {
        showToast('Enter 1–32 letters or numbers (e.g. Dark Academia, Cozy Mystery).');
        inputEl.focus();
        return;
    }

    const catalog = getAllGenreCatalog();
    const existing = catalog.find(g => g.name.toLowerCase() === cleanName.toLowerCase());
    const composerSelected = new Set(Array.from(document.querySelectorAll('input[name="genre"]:checked')).map(el => el.value));
    const editSelected = new Set(Array.from(document.querySelectorAll('input[name="edit-genre"]:checked')).map(el => el.value));

    if (existing) {
        const targetName = existing.name;
        if (source === 'edit') {
            if (!editSelected.has(targetName) && editSelected.size < 6) {
                editSelected.add(targetName);
                renderEditGenreOptions(editSelected);
            }
        } else {
            if (!composerSelected.has(targetName) && composerSelected.size < 6) {
                composerSelected.add(targetName);
                renderComposerGenreOptions(composerSelected);
            }
        }
        inputEl.value = '';
        showToast(`"${targetName}" is already available — selected it for you.`);
        return;
    }

    if (customGenres.length >= MAX_CUSTOM_GENRES) {
        showToast(`You can save up to ${MAX_CUSTOM_GENRES} custom genres.`);
        return;
    }

    if (source === 'edit') {
        if (editSelected.size < 6) editSelected.add(cleanName);
    } else {
        if (composerSelected.size < 6) composerSelected.add(cleanName);
    }

    inputEl.value = '';
    await persistCustomGenres([...customGenres, cleanName]);

    renderComposerGenreOptions(composerSelected);
    if (editingBookId !== null) {
        renderEditGenreOptions(editSelected);
    }
    renderGenreLegend();
    showToast(`Added "${cleanName}" to your genres.`);
}

async function deleteCustomGenre(genreName, event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }
    const targetLower = String(genreName || '').toLowerCase();
    if (!targetLower) return;

    const composerSelected = new Set(
        Array.from(document.querySelectorAll('input[name="genre"]:checked'))
            .map(el => el.value)
            .filter(v => v.toLowerCase() !== targetLower)
    );
    const editSelected = new Set(
        Array.from(document.querySelectorAll('input[name="edit-genre"]:checked'))
            .map(el => el.value)
            .filter(v => v.toLowerCase() !== targetLower)
    );

    const nextList = customGenres.filter(name => name.toLowerCase() !== targetLower);
    await persistCustomGenres(nextList);

    if (activeGenreFilter && activeGenreFilter.toLowerCase() === targetLower) {
        const stillUsed = library.some(b => (b.genres || []).some(g => g.toLowerCase() === targetLower));
        if (!stillUsed) activeGenreFilter = null;
    }

    renderComposerGenreOptions(composerSelected);
    if (editingBookId !== null) {
        renderEditGenreOptions(editSelected);
    }
    renderGenreLegend();
    showToast(`Removed "${genreName}" from your custom genres.`);
}

function initGenrePicker() {
    renderComposerGenreOptions(new Set());
}

function toggleComposerGenrePicker(forceState) {
    const drawer = document.getElementById('composer-genre-drawer');
    const toggleBtn = document.getElementById('composer-genre-toggle');
    if (!drawer || !toggleBtn) return;
    composerGenreDrawerOpen = typeof forceState === 'boolean' ? forceState : !composerGenreDrawerOpen;
    drawer.classList.toggle('hidden', !composerGenreDrawerOpen);
    toggleBtn.classList.toggle('is-open', composerGenreDrawerOpen);
    toggleBtn.setAttribute('aria-expanded', String(composerGenreDrawerOpen));
}

function selectComposerGenreCategory(cat) {
    activeComposerGenreCat = cat;
    document.querySelectorAll('#composer-genre-tabs .genre-cat-btn').forEach(btn => {
        const isActive = btn.dataset.genreCat === cat;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
    });
    applyComposerGenreCategory();
}

function applyComposerGenreCategory() {
    const query = (document.getElementById('composer-genre-search')?.value || '').trim().toLowerCase();
    document.querySelectorAll('#checkbox-list .genre-option').forEach(label => {
        const matchesCat = activeComposerGenreCat === 'all' || label.dataset.genreCat === activeComposerGenreCat;
        const matchesQuery = !query || (label.dataset.genreName || '').includes(query);
        label.classList.toggle('hidden', !(matchesCat && matchesQuery));
    });
}

function removeComposerGenre(genreName) {
    const inputs = document.querySelectorAll('input[name="genre"]');
    inputs.forEach(input => {
        if (input.value === genreName && input.checked) {
            input.checked = false;
            input.closest('.genre-option')?.classList.remove('is-selected');
        }
    });
    updateGenreSelectedCount();
}

function handleGenreCheckboxChange(input) {
    const checked = document.querySelectorAll('input[name="genre"]:checked');
    if (checked.length > 6) {
        input.checked = false;
        showToast('You can select up to 6 genres per title.');
        return;
    }
    input.closest('.genre-option').classList.toggle('is-selected', input.checked);
    updateGenreSelectedCount();
}

function updateGenreSelectedCount() {
    const selected = Array.from(document.querySelectorAll('input[name="genre"]:checked')).map(el => el.value);
    const count = selected.length;
    const label = document.getElementById('genre-selected-count');
    if (label) {
        label.textContent = count ? `${count} / 6 selected` : 'Optional · up to 6';
    }
    const toggleLabel = document.getElementById('composer-genre-toggle-label');
    if (toggleLabel) {
        toggleLabel.textContent = count === 0
            ? 'Choose genres'
            : (count === 1 ? '1 genre selected' : `${count} genres selected`);
    }
    const summaryEl = document.getElementById('composer-selected-genres');
    if (summaryEl) {
        summaryEl.classList.toggle('hidden', count === 0);
        summaryEl.innerHTML = selected
            .map(name => {
                const swatch = getGenreColor(name);
                const safeArg = escapeHtml(name).replace(/'/g, "\\'");
                return `
                    <span class="selected-genre-item">
                        <span class="genre-swatch-dot" style="background: ${swatch}" aria-hidden="true"></span>
                        <span>${escapeHtml(name)}</span>
                        <button type="button" class="selected-genre-remove" onclick="removeComposerGenre('${safeArg}')" aria-label="Remove ${escapeHtml(name)}">×</button>
                    </span>
                `;
            })
            .join('');
    }
}

function toggleShowAllLegendGenres() {
    showAllLegendGenres = !showAllLegendGenres;
    if (!showAllLegendGenres) {
        activeLegendGenreCat = 'all';
        document.querySelectorAll('[data-legend-cat]').forEach(btn => {
            const isActive = btn.dataset.legendCat === 'all';
            btn.classList.toggle('active', isActive);
            btn.setAttribute('aria-selected', String(isActive));
        });
    }
    renderGenreLegend();
}

function selectLegendGenreCategory(cat) {
    activeLegendGenreCat = cat;
    document.querySelectorAll('[data-legend-cat]').forEach(btn => {
        const isActive = btn.dataset.legendCat === cat;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
    });
    renderGenreLegend();
}

function renderGenreLegend() {
    const legend = document.getElementById('legend');
    const clearBtn = document.getElementById('clear-genre-btn');
    const toggleAllBtn = document.getElementById('toggle-all-genres-btn');
    const tabsEl = document.getElementById('legend-genre-tabs');
    const counts = {};

    library.forEach(book => {
        (book.genres || []).forEach(g => {
            counts[g] = (counts[g] || 0) + 1;
        });
    });

    const catalog = getAllGenreCatalog();
    updateCustomGenreTabVisibility();

    clearBtn.classList.toggle('hidden', !activeGenreFilter);
    if (tabsEl) tabsEl.classList.toggle('hidden', !showAllLegendGenres);
    if (toggleAllBtn) {
        toggleAllBtn.textContent = showAllLegendGenres ? 'In my shelf' : `Browse all ${catalog.length}`;
    }

    let visibleGenres;
    if (showAllLegendGenres) {
        visibleGenres = catalog.filter(g =>
            activeLegendGenreCat === 'all' || g.category === activeLegendGenreCat
        );
    } else {
        visibleGenres = catalog
            .filter(g => (counts[g.name] || 0) > 0 || activeGenreFilter === g.name)
            .sort((a, b) => (counts[b.name] || 0) - (counts[a.name] || 0) || a.name.localeCompare(b.name));
    }

    if (!visibleGenres.length) {
        legend.innerHTML = `<p class="legend-empty-hint">Genres from your shelves will appear here as you add books.</p>`;
        return;
    }

    legend.innerHTML = visibleGenres
        .map(g => {
            const count = counts[g.name] || 0;
            const isActive = activeGenreFilter === g.name;
            const safeGenreArg = escapeHtml(g.name).replace(/'/g, "\\'");
            return `
                <button type="button" class="legend-item ${isActive ? 'active' : ''} ${count === 0 ? 'is-zero' : ''}" onclick="toggleGenreFilter('${safeGenreArg}')">
                    <span class="legend-name-wrap">
                        <span class="genre-swatch-dot" style="background: ${g.color}" aria-hidden="true"></span>
                        <span class="legend-name">${escapeHtml(g.name)}</span>
                    </span>
                    <span class="legend-count mono-num">${count}</span>
                </button>
            `;
        })
        .join('');
}

function toggleBookCardGenres(bookId) {
    if (expandedGenreBookIds.has(bookId)) {
        expandedGenreBookIds.delete(bookId);
    } else {
        expandedGenreBookIds.add(bookId);
    }
    updateUI({ persist: false });
}

function toggleGenreFilter(genre) {
    activeGenreFilter = activeGenreFilter === genre ? null : genre;
    updateUI();
}

function clearGenreFilter() {
    activeGenreFilter = null;
    updateUI();
}

function handleFormatFilterChange() {
    activeFormatFilter = document.getElementById('format-filter')?.value || 'all';
    updateUI();
}

function clearAllFilters() {
    activeGenreFilter = null;
    activeFormatFilter = 'all';
    const formatSelect = document.getElementById('format-filter');
    if (formatSelect) formatSelect.value = 'all';
    updateUI();
}

/* ==========================================================================
   Shelf Navigation & Collapsing
   ========================================================================== */
function toggleSection(headerBtn) {
    const isCollapsed = headerBtn.classList.toggle('collapsed');
    headerBtn.setAttribute('aria-expanded', String(!isCollapsed));
    const section = headerBtn.closest('.shelf-section');
    const content = section ? section.querySelector('.section-content') : headerBtn.nextElementSibling;
    if (content) {
        content.classList.toggle('is-collapsed', isCollapsed);
    }
}

function selectShelfFilter(shelf) {
    activeShelfFilter = shelf;

    document.getElementById('empty-library-banner')?.classList.toggle('hidden', library.length > 0);

    document.querySelectorAll('[data-shelf-tab]').forEach(tab => {
        const isActive = tab.dataset.shelfTab === shelf;
        tab.classList.toggle('active', isActive);
        tab.setAttribute('aria-selected', String(isActive));
    });

    document.querySelectorAll('[data-nav-shelf]').forEach(link => {
        link.classList.toggle('active', link.dataset.navShelf === shelf);
    });

    document.querySelectorAll('.shelf-section').forEach(section => {
        const matches = shelf === 'all' || section.dataset.shelf === shelf;
        section.classList.toggle('hidden', !matches);
        if (matches && shelf !== 'all') {
            const header = section.querySelector('.section-header');
            const content = section.querySelector('.section-content');
            header.classList.remove('collapsed');
            header.setAttribute('aria-expanded', 'true');
            content.classList.remove('is-collapsed');
        }
    });
}

function jumpToShelf(shelf) {
    selectShelfFilter(shelf);
    const target = document.getElementById(`section-${shelf}`);
    if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

/* ==========================================================================
   Book CRUD, Multi-Format Cover Fetch & Progress Tracking
   ========================================================================== */
async function fetchBookData(title, author, format = 'novel') {
    const cleanTitle = String(title || '').trim();
    const cleanAuthor = author && author !== 'Unknown Author' ? String(author).trim() : '';
    if (!cleanTitle) return { cover: null, author: null, totalChapters: null, releaseStatus: null };

    try {
        const params = new URLSearchParams({ title: cleanTitle, format: format || 'novel' });
        if (cleanAuthor) {
            params.set('author', cleanAuthor);
        }
        const res = await fetch(`/api/book-lookup?${params.toString()}`);
        if (!res.ok) return { cover: null, author: null, totalChapters: null, releaseStatus: null };
        const data = await res.json();
        return {
            cover: sanitizeSafeUrl(data.cover),
            author: typeof data.author === 'string' && data.author.trim() ? data.author.trim() : null,
            totalChapters: Number.isInteger(data.totalChapters) && data.totalChapters > 0 ? data.totalChapters : null,
            releaseStatus: typeof data.releaseStatus === 'string' ? data.releaseStatus : null
        };
    } catch {
        return { cover: null, author: null, totalChapters: null, releaseStatus: null };
    }
}

async function applyCoverToBook(bookId, coverUrl) {
    const book = library.find(b => b.id === bookId);
    if (!book) return false;
    const cleanUrl = sanitizeSafeUrl(coverUrl);
    if (!cleanUrl) {
        showToast('Please choose a valid HTTPS cover image.');
        return false;
    }

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.updateBookCover(currentUser.id, bookId, cleanUrl);
            showToast(`Updated cover for "${book.title}".`);
            return true;
        } catch (err) {
            showToast(formatSyncError(err));
            return false;
        }
    }

    library = library.map(b => (b.id === bookId ? { ...b, cover: cleanUrl } : b));
    updateUI({ persist: true });
    showToast(`Updated cover for "${book.title}".`);
    return true;
}

async function refetchBookCover(bookId, btnEl) {
    const book = library.find(b => b.id === bookId);
    if (!book) return;

    if (btnEl) {
        btnEl.disabled = true;
        btnEl.classList.add('is-fetching');
        const hint = btnEl.querySelector('.cover-fetch-hint');
        if (hint) hint.textContent = 'Searching...';
    }

    const result = await fetchBookData(book.title, book.author, getBookFormat(book));
    if (!result.cover) {
        if (btnEl) {
            btnEl.disabled = false;
            btnEl.classList.remove('is-fetching');
            const hint = btnEl.querySelector('.cover-fetch-hint');
            if (hint) hint.textContent = 'Find cover';
        }
        // Automatically open the multi-source Cover Picker so the user can always pick, link, or upload a cover
        openCoverPicker(bookId);
        return;
    }

    const ok = await applyCoverToBook(bookId, result.cover);
    if (!ok && btnEl) {
        btnEl.disabled = false;
        btnEl.classList.remove('is-fetching');
    }
}

/* ==========================================================================
   Choose Cover Modal (Multi-source search, image URL, or device photo upload)
   ========================================================================== */
function openCoverPicker(bookId) {
    const book = library.find(b => b.id === bookId);
    if (!book) return;
    coverPickerBookId = bookId;
    pendingCoverUploadDataUrl = null;

    document.getElementById('cover-picker-subtitle').textContent = `${book.title} — ${book.author}`;
    const searchInput = document.getElementById('cover-search-input');
    const urlInput = document.getElementById('cover-url-input');
    const fileInput = document.getElementById('cover-file-input');
    const uploadPreview = document.getElementById('cover-upload-preview');
    const uploadSaveBtn = document.getElementById('cover-upload-save-btn');

    searchInput.value = book.title || '';
    urlInput.value = book.cover || '';
    if (fileInput) fileInput.value = '';
    if (uploadPreview) {
        uploadPreview.innerHTML = '';
        uploadPreview.classList.add('hidden');
    }
    if (uploadSaveBtn) uploadSaveBtn.disabled = true;
    previewCoverUrlInput();

    switchCoverPickerTab('search');
    document.getElementById('cover-picker-overlay').classList.add('is-open');
    runCoverSearch(book.title || '', getBookFormat(book));
}

function openCoverPickerFromEdit() {
    const targetId = editingBookId;
    if (!targetId) return;
    closeEditModal();
    openCoverPicker(targetId);
}

function closeCoverPicker() {
    document.getElementById('cover-picker-overlay').classList.remove('is-open');
    coverPickerBookId = null;
    pendingCoverUploadDataUrl = null;
}

function switchCoverPickerTab(tab) {
    coverPickerTab = tab;
    document.querySelectorAll('[data-cover-tab]').forEach(btn => {
        const active = btn.dataset.coverTab === tab;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('cover-panel-search')?.classList.toggle('hidden', tab !== 'search');
    document.getElementById('cover-panel-url')?.classList.toggle('hidden', tab !== 'url');
    document.getElementById('cover-panel-upload')?.classList.toggle('hidden', tab !== 'upload');
}

function handleCoverSearchSubmit(event) {
    event.preventDefault();
    const book = library.find(b => b.id === coverPickerBookId);
    const query = document.getElementById('cover-search-input').value.trim();
    if (!query) return;
    runCoverSearch(query, book ? getBookFormat(book) : 'novel');
}

async function runCoverSearch(query, format = 'novel') {
    const statusEl = document.getElementById('cover-search-status');
    const gridEl = document.getElementById('cover-results-grid');
    const btnEl = document.getElementById('cover-search-btn');
    if (!statusEl || !gridEl) return;

    statusEl.textContent = 'Searching AniList, MangaDex, Apple Books, Open Library, and Google Books...';
    gridEl.innerHTML = '';
    if (btnEl) btnEl.disabled = true;

    try {
        const params = new URLSearchParams({ q: query, format });
        const res = await fetch(`/api/cover-search?${params.toString()}`);
        const data = await res.json().catch(() => ({}));
        const results = Array.isArray(data.results) ? data.results : [];

        if (!results.length) {
            statusEl.textContent = 'No matches yet — try an alternate title, author name, or use Image Link / Upload Photo above.';
            return;
        }

        statusEl.textContent = `Found ${results.length} cover ${results.length === 1 ? 'option' : 'options'}. Click one to apply it.`;
        gridEl.innerHTML = '';
        results.forEach(item => {
            const safeUrl = sanitizeSafeUrl(item.url);
            if (!safeUrl) return;
            const card = document.createElement('button');
            card.type = 'button';
            card.className = 'cover-result-card';
            card.onclick = () => selectCoverFromPicker(safeUrl);

            const thumb = document.createElement('div');
            thumb.className = 'cover-result-thumb';
            const img = document.createElement('img');
            img.src = safeUrl;
            img.alt = item.title || 'Book cover';
            img.referrerPolicy = 'no-referrer';
            img.loading = 'lazy';
            img.onerror = () => card.remove();
            thumb.appendChild(img);

            const titleEl = document.createElement('span');
            titleEl.className = 'cover-result-title';
            titleEl.textContent = item.title || query;

            const srcEl = document.createElement('span');
            srcEl.className = 'cover-result-source';
            srcEl.textContent = item.source || '';

            card.appendChild(thumb);
            card.appendChild(titleEl);
            card.appendChild(srcEl);
            gridEl.appendChild(card);
        });
    } catch {
        statusEl.textContent = 'Could not search cover catalogs right now. You can still paste an image link or upload a photo.';
    } finally {
        if (btnEl) btnEl.disabled = false;
    }
}

async function selectCoverFromPicker(coverUrl) {
    if (!coverPickerBookId) return;
    const ok = await applyCoverToBook(coverPickerBookId, coverUrl);
    if (ok) closeCoverPicker();
}

function previewCoverUrlInput() {
    const input = document.getElementById('cover-url-input');
    const stage = document.getElementById('cover-url-preview');
    if (!input || !stage) return;

    const cleanUrl = sanitizeSafeUrl(input.value);
    stage.innerHTML = '';
    if (!cleanUrl) {
        const span = document.createElement('span');
        span.className = 'cover-preview-empty';
        span.textContent = 'Preview appears here once you enter an image link.';
        stage.appendChild(span);
        return;
    }

    const img = document.createElement('img');
    img.src = cleanUrl;
    img.alt = 'Cover preview';
    img.referrerPolicy = 'no-referrer';
    img.onerror = () => {
        stage.innerHTML = '<span class="cover-preview-empty">Could not load an image from this link — check that it points directly to an image file.</span>';
    };
    stage.appendChild(img);
}

async function handleCoverUrlSubmit(event) {
    event.preventDefault();
    if (!coverPickerBookId) return;
    const url = sanitizeSafeUrl(document.getElementById('cover-url-input').value);
    if (!url) {
        showToast('Enter a valid https:// image link.');
        return;
    }
    const saveBtn = document.getElementById('cover-url-save-btn');
    saveBtn.disabled = true;
    try {
        const ok = await applyCoverToBook(coverPickerBookId, url);
        if (ok) closeCoverPicker();
    } finally {
        saveBtn.disabled = false;
    }
}

function handleCoverFileSelect(event) {
    const file = event.target?.files?.[0];
    const previewEl = document.getElementById('cover-upload-preview');
    const saveBtn = document.getElementById('cover-upload-save-btn');
    pendingCoverUploadDataUrl = null;
    if (saveBtn) saveBtn.disabled = true;

    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
        showToast('Please choose a JPEG, PNG, or WebP image.');
        return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        const img = new Image();
        img.onload = () => {
            const maxW = 360;
            const maxH = 540;
            const scale = Math.min(1, maxW / img.width, maxH / img.height);
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            pendingCoverUploadDataUrl = canvas.toDataURL('image/jpeg', 0.84);

            previewEl.innerHTML = '';
            const previewImg = document.createElement('img');
            previewImg.src = pendingCoverUploadDataUrl;
            previewImg.alt = 'Uploaded cover preview';
            previewEl.appendChild(previewImg);
            previewEl.classList.remove('hidden');
            if (saveBtn) saveBtn.disabled = false;
        };
        img.onerror = () => {
            showToast('Could not read that image file.');
        };
        img.src = reader.result;
    };
    reader.readAsDataURL(file);
}

async function submitUploadedCover() {
    if (!coverPickerBookId || !pendingCoverUploadDataUrl) return;
    const saveBtn = document.getElementById('cover-upload-save-btn');
    saveBtn.disabled = true;
    saveBtn.textContent = 'Uploading...';

    try {
        const res = await fetch('/api/covers/upload', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dataUrl: pendingCoverUploadDataUrl })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.url) {
            showToast(data.error || 'Could not upload cover right now.');
            return;
        }
        const ok = await applyCoverToBook(coverPickerBookId, data.url);
        if (ok) closeCoverPicker();
    } catch {
        showToast('Network error while uploading cover.');
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Cover';
    }
}

async function stepBookProgress(bookId, delta = 1) {
    const book = library.find(b => b.id === bookId);
    if (!book) return;
    const mode = getProgressMode(book);
    if (mode === 'none') return;

    const current = Math.max(0, Math.floor(Number(book.progressCurrent) || 0));
    const total = Math.max(0, Math.floor(Number(book.progressTotal) || 0));
    const rawNext = Math.max(0, current + delta);
    const nextVal = total > 0 ? Math.min(total, rawNext) : Math.min(99999, rawNext);

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.updateBookDetails(currentUser.id, bookId, {
                progressCurrent: nextVal
            }, book);
        } catch (err) {
            showToast(formatSyncError(err));
            return;
        }
    } else {
        library = library.map(b => (b.id === bookId ? { ...b, progressCurrent: nextVal } : b));
        updateUI({ persist: true });
    }

    if (nextVal > current) {
        recordReadingActivity({ chapters: nextVal - current });
    }

    if (readingModeOpen && readingModeBookId === bookId) {
        renderReadingModeBook();
    }

    const label = mode === 'part' ? `Part ${nextVal}` : `Ch. ${nextVal}`;
    showToast(`Updated "${book.title}" to ${label}.`);
}

async function handleAddBook(event) {
    event.preventDefault();
    await addBook();
}

async function addBook() {
    const titleInput = document.getElementById('title');
    const authorInput = document.getElementById('author');
    const formatSelect = document.getElementById('book-format');
    const statusSelect = document.getElementById('initial-status');
    const seriesCheck = document.getElementById('novel-is-series');
    const releaseSelect = document.getElementById('release-status');
    const customUrlInput = document.getElementById('custom-url');
    const addBtn = document.getElementById('add-btn');

    const title = titleInput.value.trim();
    const typedAuthor = authorInput.value.trim();
    const format = FORMAT_META[formatSelect.value] ? formatSelect.value : 'novel';
    const isSeries = format === 'novel' ? Boolean(seriesCheck?.checked) : false;
    const initialStatus = statusSelect.value || 'tbr';
    const userRelease = format === 'novel' ? 'completed' : (releaseSelect.value || 'ongoing');
    const customUrl = sanitizeSafeUrl(customUrlInput.value);
    const selectedGenres = Array.from(document.querySelectorAll('input[name="genre"]:checked'))
        .map(cb => cb.value)
        .slice(0, 6);

    if (!title) {
        titleInput.focus();
        return;
    }

    addBtn.disabled = true;
    addBtn.textContent = 'Fetching cover...';

    const lookup = await fetchBookData(title, typedAuthor, format);
    const author = typedAuthor || lookup.author || 'Unknown Author';
    const cover = lookup.cover;
    const progressTotal = format !== 'novel' && lookup.totalChapters ? lookup.totalChapters : 0;
    const releaseStatus = lookup.releaseStatus && format !== 'novel'
        ? lookup.releaseStatus
        : userRelease;
    const updateDays = format !== 'novel' && releaseStatus === 'ongoing'
        ? getCheckedUpdateDays('composer-update-day')
        : [];
    const hiatusNote = format !== 'novel' && releaseStatus === 'hiatus'
        ? (document.getElementById('composer-hiatus-note')?.value || '').trim().slice(0, 140)
        : '';
    const shopUrl = customUrl || getDefaultBookLink(title, author, format);

    const defaultGenre = format === 'novel' ? 'Literary Fiction' : 'Fantasy';

    const newBook = {
        id: Date.now(),
        title,
        author,
        format,
        isSeries,
        releaseStatus,
        updateDays,
        hiatusNote,
        progressCurrent: 0,
        progressTotal,
        cover,
        shopUrl,
        genres: selectedGenres.length ? selectedGenres : [defaultGenre],
        status: initialStatus,
        rating: 0,
        note: ''
    };

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.createBook(currentUser.id, newBook);
        } catch (err) {
            addBtn.disabled = false;
            addBtn.textContent = 'Add to Shelf';
            showToast(formatSyncError(err));
            return;
        }
    } else {
        library.unshift(newBook);
    }

    titleInput.value = '';
    authorInput.value = '';
    customUrlInput.value = '';
    if (seriesCheck) seriesCheck.checked = false;
    const composerHiatusInput = document.getElementById('composer-hiatus-note');
    if (composerHiatusInput) composerHiatusInput.value = '';
    setCheckedUpdateDays('composer-update-day', []);
    document.querySelectorAll('input[name="genre"]').forEach(cb => {
        cb.checked = false;
        cb.closest('.genre-option').classList.remove('is-selected');
    });
    const genreSearch = document.getElementById('composer-genre-search');
    if (genreSearch) genreSearch.value = '';
    selectComposerGenreCategory('all');
    toggleComposerGenrePicker(false);
    updateGenreSelectedCount();

    addBtn.disabled = false;
    addBtn.textContent = 'Add to Shelf';

    if (activeShelfFilter !== 'all' && activeShelfFilter !== initialStatus) {
        selectShelfFilter('all');
    }
    if (activeFormatFilter !== 'all' && activeFormatFilter !== format) {
        activeFormatFilter = 'all';
        const fmtFilter = document.getElementById('format-filter');
        if (fmtFilter) fmtFilter.value = 'all';
    }

    updateUI({ persist: authProvider !== 'google' });
    showToast(`Added "${title}" (${getFormatMeta(format).label}) to ${initialStatus === 'reading' ? 'Nightstand' : 'TBR'}.`);

    // If added straight to Nightstand and tracks series parts or chapters, gently ask where they're starting
    if (initialStatus === 'reading' && getProgressMode(newBook) !== 'none') {
        setTimeout(() => openProgressPrompt(newBook.id, { moveToReading: false }), 120);
    }
}

async function loadSampleBooks() {
    if (library.length > 0) return;
    const samples = await Promise.all(
        SAMPLE_BOOKS.map(async b => {
            const lookup = await fetchBookData(b.title, b.author, b.format);
            return {
                ...b,
                cover: lookup.cover || b.cover,
                genres: [...b.genres]
            };
        })
    );
    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.createBooksBatch(currentUser.id, samples);
            showToast('Loaded starter stack.');
        } catch (err) {
            showToast(formatSyncError(err));
        }
        return;
    }
    library = samples;
    updateUI({ persist: true });
    showToast('Loaded starter stack.');
}

function getTodayIsoDate() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function normalizeIsoDateInput(val) {
    if (typeof val !== 'string') return '';
    const trimmed = val.trim();
    return /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(trimmed) ? trimmed : '';
}

function formatIsoDateShort(iso) {
    if (!normalizeIsoDateInput(iso)) return '';
    const [y, m, d] = iso.split('-').map(Number);
    try {
        return new Date(y, m - 1, d).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    } catch {
        return iso;
    }
}

function computeReadingDurationLabel(startedDate, finishedDate) {
    if (!normalizeIsoDateInput(startedDate) || !normalizeIsoDateInput(finishedDate)) return '';
    const [sy, sm, sd] = startedDate.split('-').map(Number);
    const [fy, fm, fd] = finishedDate.split('-').map(Number);
    const startMs = new Date(sy, sm - 1, sd).getTime();
    const finishMs = new Date(fy, fm - 1, fd).getTime();
    if (finishMs < startMs) return '';
    const days = Math.round((finishMs - startMs) / 86400000);
    if (days === 0) return '1-day read';
    return `${days + 1} days`;
}

function normalizeHalfStar(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return 0;
    return Math.min(5, Math.max(0.5, Math.round(num * 2) / 2));
}

function formatRatingNumber(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num <= 0) return '0';
    return Number.isInteger(num) ? String(num) : num.toFixed(1);
}

function buildStarSvgHtml(fillType, sizeClass = 'half-star-svg') {
    const fullPath = 'M12 2.4l2.92 5.91 6.53.95-4.72 4.6 1.11 6.5L12 17.28 6.16 20.36l1.11-6.5-4.72-4.6 6.53-.95L12 2.4z';
    const leftHalfPath = 'M12 2.4v14.88L6.16 20.36l1.11-6.5-4.72-4.6 6.53-.95L12 2.4z';
    if (fillType === 'full') {
        return `<svg class="${sizeClass}" viewBox="0 0 24 24" aria-hidden="true"><path d="${fullPath}" fill="var(--accent)" stroke="var(--accent)" stroke-width="1.3" stroke-linejoin="round"/></svg>`;
    }
    if (fillType === 'half') {
        return `<svg class="${sizeClass}" viewBox="0 0 24 24" aria-hidden="true"><path d="${fullPath}" fill="none" stroke="var(--border-strong)" stroke-width="1.5" stroke-linejoin="round"/><path d="${leftHalfPath}" fill="var(--accent)" stroke="var(--accent)" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
    }
    return `<svg class="${sizeClass}" viewBox="0 0 24 24" aria-hidden="true"><path d="${fullPath}" fill="none" stroke="var(--border-strong)" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
}

async function moveStatus(id, newStatus) {
    if (newStatus === 'read') {
        openRatingModal(id);
        return;
    }

    const book = library.find(b => b.id === id);
    if (!book) return;

    const isRereadingFromRead = book.status === 'read' && newStatus === 'reading';

    // Ask-later flow: when moving a series novel or a manhwa/manhua/manga/webnovel to Nightstand, ask part or chapter
    if (newStatus === 'reading' && getProgressMode(book) !== 'none') {
        openProgressPrompt(id, { moveToReading: true });
        return;
    }

    const extra = {};
    if (newStatus === 'reading') {
        if (!book.startedDate) extra.startedDate = getTodayIsoDate();
        if (isRereadingFromRead) {
            extra.rereadCount = Math.min(99, (Number(book.rereadCount) || 0) + 1);
            extra.startedDate = getTodayIsoDate();
        }
    }

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.updateBookStatus(currentUser.id, id, newStatus, extra, book);
        } catch (err) {
            showToast(formatSyncError(err));
            return;
        }
    } else {
        library = library.map(b => (b.id === id ? { ...b, status: newStatus, ...extra } : b));
        updateUI({ persist: true });
    }

    const labels = {
        reading: isRereadingFromRead ? 'Nightstand for a re-read' : 'Nightstand',
        tbr: 'TBR',
        dnf: 'the graveyard'
    };
    showToast(`Moved "${book.title}" to ${labels[newStatus] || newStatus}.`);
}

function requestDeleteBook(id) {
    const book = library.find(b => b.id === id);
    if (!book) return;
    openConfirmModal(
        'Remove book?',
        `"${book.title}" will be permanently removed from your shelf.`,
        'Remove',
        async () => {
            if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
                try {
                    await window.ReadingNookFirebase.removeBook(currentUser.id, id);
                    showToast(`Removed "${book.title}".`);
                } catch (err) {
                    showToast(formatSyncError(err));
                }
                return;
            }
            library = library.filter(b => b.id !== id);
            deleteLocalBookMilestones(id);
            updateUI({ persist: true });
            showToast(`Removed "${book.title}".`);
        }
    );
}

function requestClearAll() {
    if (!library.length) {
        showToast('Your shelf is already empty.');
        return;
    }
    openConfirmModal(
        'Clear entire library?',
        `This removes all ${library.length} ${library.length === 1 ? 'book' : 'books'} from your reading nook.`,
        'Clear All',
        async () => {
            if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
                try {
                    await window.ReadingNookFirebase.clearUserBooks(currentUser.id, library.map(b => b.id));
                    activeGenreFilter = null;
                    showToast('Cleared your reading nook.');
                } catch (err) {
                    showToast(formatSyncError(err));
                }
                return;
            }
            library = [];
            activeGenreFilter = null;
            if (!authToken) {
                localStorage.removeItem(STORAGE_KEY);
            }
            updateUI({ persist: true });
            showToast('Cleared your reading nook.');
        }
    );
}

/* ==========================================================================
   Half-Star Rating & Confirmation Modals
   ========================================================================== */
function renderHalfStarPicker(value) {
    const container = document.getElementById('half-star-picker');
    if (!container) return;
    const html = [1, 2, 3, 4, 5].map(starIndex => {
        const halfVal = starIndex - 0.5;
        const fillType = value >= starIndex ? 'full' : (value >= halfVal ? 'half' : 'empty');
        return `<span class="half-star-unit">
            ${buildStarSvgHtml(fillType, 'half-star-svg')}
            <button type="button" class="half-star-hit is-left" onclick="selectRating(${halfVal})" aria-label="Rate ${halfVal} out of 5"></button>
            <button type="button" class="half-star-hit is-right" onclick="selectRating(${starIndex})" aria-label="Rate ${starIndex} out of 5"></button>
        </span>`;
    }).join('');
    container.innerHTML = html;

    const readout = document.getElementById('rating-value-readout');
    if (readout) {
        const label = RATING_LABELS[value] || '';
        readout.textContent = `${value.toFixed(1)} / 5${label ? ` · ${label}` : ''}`;
    }
}

function openRatingModal(id) {
    const book = library.find(b => b.id === id);
    if (!book) return;

    currentBookId = id;
    selectedModalRating = book.rating > 0 ? normalizeHalfStar(book.rating) : 5;
    document.getElementById('rating-book-subtitle').textContent = `${book.title} — ${book.author}`;
    document.getElementById('rating-note').value = book.note || '';

    const finishedInput = document.getElementById('rating-finished-date');
    if (finishedInput) finishedInput.value = normalizeIsoDateInput(book.finishedDate) || getTodayIsoDate();

    const rereadInput = document.getElementById('rating-reread-count');
    if (rereadInput) rereadInput.value = String(Math.max(0, Math.floor(Number(book.rereadCount) || 0)));

    selectRating(selectedModalRating);

    const overlay = document.getElementById('modal-overlay');
    overlay.classList.add('is-open');
    document.getElementById('rating-note').focus();
}

function selectRating(value) {
    selectedModalRating = normalizeHalfStar(value) || 0.5;
    renderHalfStarPicker(selectedModalRating);
}

function stepModalRating(delta) {
    const next = Math.min(5, Math.max(0.5, Math.round((selectedModalRating + delta) * 2) / 2));
    selectRating(next);
}

function incrementRatingReread() {
    const input = document.getElementById('rating-reread-count');
    if (!input) return;
    const next = Math.min(99, Math.max(0, Math.floor(Number(input.value) || 0)) + 1);
    input.value = String(next);
}

function closeRatingModal() {
    document.getElementById('modal-overlay').classList.remove('is-open');
    currentBookId = null;
}

async function confirmRating() {
    const note = document.getElementById('rating-note').value.trim().slice(0, 140);
    const finishedDate = normalizeIsoDateInput(document.getElementById('rating-finished-date')?.value || '');
    const rereadCount = Math.min(99, Math.max(0, Math.floor(Number(document.getElementById('rating-reread-count')?.value) || 0)));
    const bookId = currentBookId;
    const book = library.find(b => b.id === bookId);
    const ratingVal = normalizeHalfStar(selectedModalRating) || 5;

    const wasAlreadyRead = book?.status === 'read';

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.updateBookRating(currentUser.id, bookId, ratingVal, note, {
                finishedDate,
                rereadCount
            });
        } catch (err) {
            showToast(formatSyncError(err));
            return;
        }
        if (!wasAlreadyRead) {
            recordReadingActivity({ booksFinished: 1 });
        }
        closeRatingModal();
        if (book) {
            showToast(`Saved ${formatRatingNumber(ratingVal)}/5 for "${book.title}".`);
        }
        return;
    }

    library = library.map(b =>
        b.id === bookId
            ? {
                ...b,
                status: 'read',
                rating: ratingVal,
                note,
                finishedDate,
                rereadCount,
                finishedAt: b.finishedAt || Date.now()
            }
            : b
    );
    if (!wasAlreadyRead) {
        recordReadingActivity({ booksFinished: 1 });
    }
    closeRatingModal();
    updateUI({ persist: true });
    if (book) {
        showToast(`Saved ${formatRatingNumber(ratingVal)}/5 for "${book.title}".`);
    }
}

function openConfirmModal(title, body, actionLabel, onConfirm) {
    document.getElementById('confirm-modal-title').textContent = title;
    document.getElementById('confirm-modal-body').textContent = body;
    document.getElementById('confirm-action-btn').textContent = actionLabel;
    pendingConfirmAction = onConfirm;
    document.getElementById('confirm-overlay').classList.add('is-open');
}

function closeConfirmModal() {
    document.getElementById('confirm-overlay').classList.remove('is-open');
    pendingConfirmAction = null;
}

function executeConfirmAction() {
    if (typeof pendingConfirmAction === 'function') {
        pendingConfirmAction();
    }
    closeConfirmModal();
}

function openGoalModal() {
    const goalInput = document.getElementById('goal-input');
    const currentGoal = getYearlyGoal();
    const year = new Date().getFullYear();
    document.getElementById('goal-modal-title').textContent = `${year} reading goal`;
    goalInput.value = String(currentGoal);
    updateGoalPreview();
    document.getElementById('goal-overlay').classList.add('is-open');
    goalInput.focus();
    goalInput.select();
}

function closeGoalModal() {
    document.getElementById('goal-overlay').classList.remove('is-open');
}

function selectGoalPreset(value) {
    const goalInput = document.getElementById('goal-input');
    goalInput.value = String(value);
    updateGoalPreview();
}

function updateGoalPreview() {
    const raw = Number.parseInt(document.getElementById('goal-input').value, 10);
    const previewEl = document.getElementById('goal-preview-text');
    const finishedCount = library.filter(b => b.status === 'read').length;

    document.querySelectorAll('.goal-preset-btn').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.goalPreset) === raw);
    });

    if (!Number.isFinite(raw) || raw < 1 || raw > 365) {
        previewEl.textContent = 'Enter a goal between 1 and 365 books.';
        return;
    }

    const remaining = raw - finishedCount;
    if (remaining <= 0) {
        previewEl.textContent = `${finishedCount} finished so far — you have already reached this goal.`;
    } else {
        previewEl.textContent = `${finishedCount} finished so far — ${remaining} more ${remaining === 1 ? 'book' : 'books'} to go.`;
    }
}

async function handleGoalSubmit(event) {
    event.preventDefault();
    const goalInput = document.getElementById('goal-input');
    const saveBtn = document.getElementById('goal-save-btn');
    const parsed = Number.parseInt(goalInput.value, 10);

    if (!Number.isFinite(parsed) || parsed < 1 || parsed > 365) {
        goalInput.focus();
        updateGoalPreview();
        return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    try {
        if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
            const updatedGoal = await window.ReadingNookFirebase.updateYearlyGoal(currentUser.id, parsed);
            currentUser = { ...currentUser, yearlyGoal: updatedGoal };
        } else if (authProvider === 'email' && authToken) {
            const res = await fetch('/api/auth/profile', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ yearlyGoal: parsed })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showToast(data.error || 'Could not save reading goal.');
                return;
            }
            currentUser = data.user;
        } else {
            saveGuestProfile({ yearlyGoal: parsed });
        }

        closeGoalModal();
        updateUI();
        showToast(`Yearly reading goal set to ${parsed} ${parsed === 1 ? 'book' : 'books'}.`);
    } catch (err) {
        showToast(formatSyncError(err));
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Goal';
    }
}

function openEditModal(bookId) {
    const book = library.find(b => b.id === bookId);
    if (!book) return;
    editingBookId = bookId;

    const format = getBookFormat(book);
    document.getElementById('edit-book-subtitle').textContent = `${book.title} — ${book.author}`;
    document.getElementById('edit-format').value = format;
    document.getElementById('edit-release-status').value = book.releaseStatus || getFormatMeta(format).defaultRelease;
    document.getElementById('edit-is-series').checked = Boolean(book.isSeries);
    document.getElementById('edit-progress-current').value = book.progressCurrent ? String(book.progressCurrent) : '';
    document.getElementById('edit-progress-total').value = book.progressTotal ? String(book.progressTotal) : '';
    document.getElementById('edit-started-date').value = normalizeIsoDateInput(book.startedDate);
    document.getElementById('edit-finished-date').value = normalizeIsoDateInput(book.finishedDate);
    document.getElementById('edit-reread-count').value = book.rereadCount ? String(book.rereadCount) : '0';
    document.getElementById('edit-shop-url').value = book.shopUrl || '';
    const editHiatusNoteInput = document.getElementById('edit-hiatus-note');
    if (editHiatusNoteInput) editHiatusNoteInput.value = book.hiatusNote || '';
    setCheckedUpdateDays('edit-update-day', book.updateDays);

    updateEditProgressVisibility();

    const bookGenres = new Set(Array.isArray(book.genres) ? book.genres : []);
    const editGenreSearch = document.getElementById('edit-genre-search');
    if (editGenreSearch) editGenreSearch.value = '';
    const editCustomGenreInput = document.getElementById('edit-custom-genre-input');
    if (editCustomGenreInput) editCustomGenreInput.value = '';
    renderEditGenreOptions(bookGenres);
    selectEditGenreCategory('all');

    const bookTropes = new Set(Array.isArray(book.tropes) ? book.tropes : []);
    const tropeListEl = document.getElementById('edit-trope-list');
    if (tropeListEl) {
        tropeListEl.innerHTML = TROPE_CATALOG
            .map(trope => {
                const checked = bookTropes.has(trope);
                return `
                    <label class="genre-option ${checked ? 'is-selected' : ''}">
                        <input type="checkbox" name="edit-trope" value="${escapeHtml(trope)}" ${checked ? 'checked' : ''} onchange="handleEditTropeCheckboxChange(this)">
                        <span>${escapeHtml(trope)}</span>
                    </label>
                `;
            })
            .join('');
        updateEditTropeCount();
    }

    initEditMilestones(bookId);
    document.getElementById('edit-overlay').classList.add('is-open');
}

function closeEditModal() {
    document.getElementById('edit-overlay').classList.remove('is-open');
    resetEditMilestones();
    editingBookId = null;
}

function selectEditGenreCategory(cat) {
    activeEditGenreCat = cat;
    document.querySelectorAll('#edit-genre-tabs .genre-cat-btn').forEach(btn => {
        const isActive = btn.dataset.editGenreCat === cat;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
    });
    applyEditGenreCategory();
}

function applyEditGenreCategory() {
    const query = (document.getElementById('edit-genre-search')?.value || '').trim().toLowerCase();
    document.querySelectorAll('#edit-checkbox-list .genre-option').forEach(label => {
        const matchesCat = activeEditGenreCat === 'all' || label.dataset.editGenreCat === activeEditGenreCat;
        const matchesQuery = !query || (label.dataset.editGenreName || '').includes(query);
        label.classList.toggle('hidden', !(matchesCat && matchesQuery));
    });
}

function updateEditProgressVisibility() {
    const format = document.getElementById('edit-format')?.value || 'novel';
    const isNovel = format === 'novel';
    const isSeries = Boolean(document.getElementById('edit-is-series')?.checked);
    const releaseStatus = document.getElementById('edit-release-status')?.value || 'ongoing';

    const releaseGroup = document.getElementById('edit-release-group');
    const seriesGroup = document.getElementById('edit-series-group');
    const updateDaysGroup = document.getElementById('edit-update-days-group');
    const hiatusNoteGroup = document.getElementById('edit-hiatus-note-group');
    const progressFields = document.getElementById('edit-progress-fields');
    const curLabel = document.getElementById('edit-progress-current-label');
    const totLabel = document.getElementById('edit-progress-total-label');

    if (releaseGroup) releaseGroup.classList.toggle('hidden', isNovel);
    if (seriesGroup) seriesGroup.classList.toggle('hidden', !isNovel);
    if (updateDaysGroup) updateDaysGroup.classList.toggle('hidden', isNovel || releaseStatus !== 'ongoing');
    if (hiatusNoteGroup) hiatusNoteGroup.classList.toggle('hidden', isNovel || releaseStatus !== 'hiatus');

    const showProgress = !isNovel || isSeries;
    if (progressFields) progressFields.classList.toggle('hidden', !showProgress);

    if (isNovel) {
        if (curLabel) curLabel.textContent = 'Current book / part';
        if (totLabel) totLabel.textContent = 'Total parts in series';
    } else {
        if (curLabel) curLabel.textContent = 'Current chapter';
        if (totLabel) totLabel.textContent = 'Total chapters';
    }
}

function handleEditGenreCheckboxChange(input) {
    const checked = document.querySelectorAll('input[name="edit-genre"]:checked');
    if (checked.length > 6) {
        input.checked = false;
        showToast('You can select up to 6 genres per title.');
        return;
    }
    input.closest('.genre-option').classList.toggle('is-selected', input.checked);
    updateEditGenreCount();
}

function updateEditGenreCount() {
    const count = document.querySelectorAll('input[name="edit-genre"]:checked').length;
    const el = document.getElementById('edit-genre-count');
    if (el) el.textContent = count ? `${count} / 6 selected` : 'Select 1–6';
}

function handleEditTropeCheckboxChange(input) {
    const checked = document.querySelectorAll('input[name="edit-trope"]:checked');
    if (checked.length > 6) {
        input.checked = false;
        showToast('You can tag up to 6 tropes per title.');
        return;
    }
    input.closest('.genre-option').classList.toggle('is-selected', input.checked);
    updateEditTropeCount();
}

function updateEditTropeCount() {
    const count = document.querySelectorAll('input[name="edit-trope"]:checked').length;
    const el = document.getElementById('edit-trope-count');
    if (el) el.textContent = count ? `${count} / 6 tagged` : 'Optional · up to 6';
}

async function handleEditBookSubmit(event) {
    event.preventDefault();
    const book = library.find(b => b.id === editingBookId);
    if (!book) return;

    const saveBtn = document.getElementById('edit-save-btn');
    const format = FORMAT_META[document.getElementById('edit-format').value]
        ? document.getElementById('edit-format').value
        : 'novel';
    const isSeries = format === 'novel' ? Boolean(document.getElementById('edit-is-series').checked) : false;
    const releaseStatus = format === 'novel' ? 'completed' : (document.getElementById('edit-release-status').value || 'ongoing');
    const tracksProgress = format !== 'novel' || isSeries;
    const progressCurrent = tracksProgress
        ? Math.max(0, Math.min(99999, Math.floor(Number(document.getElementById('edit-progress-current').value) || 0)))
        : 0;
    const progressTotal = tracksProgress
        ? Math.max(0, Math.min(99999, Math.floor(Number(document.getElementById('edit-progress-total').value) || 0)))
        : 0;
    const startedDate = normalizeIsoDateInput(document.getElementById('edit-started-date')?.value || '');
    const finishedDate = normalizeIsoDateInput(document.getElementById('edit-finished-date')?.value || '');
    const rereadCount = Math.min(99, Math.max(0, Math.floor(Number(document.getElementById('edit-reread-count')?.value) || 0)));
    const rawUrl = document.getElementById('edit-shop-url').value.trim();
    const shopUrl = sanitizeSafeUrl(rawUrl) || getDefaultBookLink(book.title, book.author, format);
    const selectedGenres = Array.from(document.querySelectorAll('input[name="edit-genre"]:checked'))
        .map(cb => cb.value)
        .slice(0, 6);
    const finalGenres = selectedGenres.length ? selectedGenres : (book.genres?.length ? book.genres : ['Fantasy']);
    const tropes = Array.from(document.querySelectorAll('input[name="edit-trope"]:checked'))
        .map(cb => cb.value)
        .slice(0, 6);

    const prevProgressCurrent = Math.max(0, Math.floor(Number(book.progressCurrent) || 0));
    const updateDays = format !== 'novel' && releaseStatus === 'ongoing'
        ? getCheckedUpdateDays('edit-update-day')
        : [];
    const hiatusNote = format !== 'novel' && releaseStatus === 'hiatus'
        ? (document.getElementById('edit-hiatus-note')?.value || '').trim().slice(0, 140)
        : '';

    const updates = {
        format,
        isSeries,
        releaseStatus,
        updateDays,
        hiatusNote,
        progressCurrent,
        progressTotal,
        startedDate,
        finishedDate,
        rereadCount,
        genres: finalGenres,
        tropes,
        shopUrl
    };

    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    try {
        if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
            await window.ReadingNookFirebase.updateBookDetails(currentUser.id, book.id, updates, book);
        } else {
            library = library.map(b => (b.id === book.id ? { ...b, ...updates } : b));
            updateUI({ persist: true });
        }
        if (tracksProgress && progressCurrent > prevProgressCurrent) {
            recordReadingActivity({ chapters: progressCurrent - prevProgressCurrent });
        }
        closeEditModal();
        if (readingModeOpen && readingModeBookId === book.id) {
            renderReadingModeBook();
        }
        showToast(`Updated "${book.title}".`);
    } catch (err) {
        showToast(formatSyncError(err));
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Changes';
    }
}

/* ==========================================================================
   Book Reading Journal (Firestore subcollection + local fallback)
   ========================================================================== */
function loadLocalJournalsMap() {
    try {
        const raw = localStorage.getItem(JOURNAL_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

function saveLocalJournalsMap(map) {
    try {
        localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(map));
    } catch {
        // Ignore storage quota errors gracefully
    }
}

function getLocalBookJournal(bookId) {
    const map = loadLocalJournalsMap();
    const list = Array.isArray(map[String(bookId)]) ? map[String(bookId)] : [];
    return [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function setLocalBookJournal(bookId, entries) {
    const map = loadLocalJournalsMap();
    map[String(bookId)] = entries;
    saveLocalJournalsMap(map);
}

function stopBookJournalSubscription() {
    if (typeof unsubscribeBookJournal === 'function') {
        unsubscribeBookJournal();
        unsubscribeBookJournal = null;
    }
}

function getDefaultJournalMarker(book) {
    if (!book) return '';
    const mode = getProgressMode(book);
    if (mode === 'chapter' && book.progressCurrent > 0) {
        return `Ch. ${book.progressCurrent}`;
    }
    if (mode === 'part' && book.progressCurrent > 0) {
        return `Part ${book.progressCurrent}`;
    }
    if (book.status === 'read') return 'Finished';
    return '';
}

function formatJournalTimestamp(ms) {
    if (!ms || Number.isNaN(Number(ms))) return 'Just now';
    try {
        return new Date(Number(ms)).toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
        });
    } catch {
        return '';
    }
}

function openJournalFromEdit() {
    const targetId = editingBookId;
    if (!targetId) return;
    closeEditModal();
    openJournalModal(targetId, 'journal');
}

function openLoreFromEdit() {
    const targetId = editingBookId;
    if (!targetId) return;
    closeEditModal();
    openJournalModal(targetId, 'lore');
}

function openQuotesFromEdit() {
    const targetId = editingBookId;
    if (!targetId) return;
    closeEditModal();
    openQuoteVault(targetId);
}

function switchNotebookTab(tab) {
    activeNotebookTab = tab === 'lore' ? 'lore' : 'journal';
    document.querySelectorAll('[data-notebook-tab]').forEach(btn => {
        const active = btn.dataset.notebookTab === activeNotebookTab;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('notebook-panel-journal')?.classList.toggle('hidden', activeNotebookTab !== 'journal');
    document.getElementById('notebook-panel-lore')?.classList.toggle('hidden', activeNotebookTab !== 'lore');
}

function stopBookLoreSubscription() {
    if (typeof unsubscribeBookLore === 'function') {
        unsubscribeBookLore();
        unsubscribeBookLore = null;
    }
}

function loadLocalLoreMap() {
    try {
        const raw = localStorage.getItem(LORE_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

function saveLocalLoreMap(map) {
    try {
        localStorage.setItem(LORE_STORAGE_KEY, JSON.stringify(map));
    } catch {
        // Ignore quota errors
    }
}

function getLocalBookLore(bookId) {
    const map = loadLocalLoreMap();
    const list = Array.isArray(map[String(bookId)]) ? map[String(bookId)] : [];
    return [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function setLocalBookLore(bookId, entries) {
    const map = loadLocalLoreMap();
    map[String(bookId)] = entries;
    saveLocalLoreMap(map);
}

function openJournalModal(bookId, initialTab = 'journal') {
    const book = library.find(b => b.id === bookId);
    if (!book) return;

    stopBookJournalSubscription();
    stopBookLoreSubscription();
    journalBookId = bookId;
    editingJournalEntryId = null;
    pendingDeleteJournalEntryId = null;
    editingLoreEntryId = null;
    pendingDeleteLoreEntryId = null;
    activeLoreCategory = 'all';
    journalEntries = [];
    loreEntries = [];

    document.getElementById('journal-book-subtitle').textContent = `${book.title} — ${book.author}`;
    resetJournalComposer(book);
    resetLoreComposer();
    const loreSearch = document.getElementById('lore-search-input');
    if (loreSearch) loreSearch.value = '';
    setLoreCategoryFilter('all');
    updateJournalSyncMeta();
    switchNotebookTab(initialTab);

    document.getElementById('journal-overlay').classList.add('is-open');

    const usingFirestore = authProvider === 'google'
        && currentUser
        && window.ReadingNookFirebase
        && typeof window.ReadingNookFirebase.subscribeBookJournal === 'function';

    if (usingFirestore) {
        journalLoading = true;
        loreLoading = true;
        renderJournalEntries();
        renderLoreEntries();
        unsubscribeBookJournal = window.ReadingNookFirebase.subscribeBookJournal(
            currentUser.id,
            bookId,
            entries => {
                if (journalBookId !== bookId) return;
                journalLoading = false;
                journalEntries = entries;
                renderJournalEntries();
                updateJournalSyncMeta();
            },
            err => {
                if (journalBookId !== bookId) return;
                journalLoading = false;
                renderJournalEntries();
                showToast(formatSyncError(err));
            }
        );
        if (typeof window.ReadingNookFirebase.subscribeBookLore === 'function') {
            unsubscribeBookLore = window.ReadingNookFirebase.subscribeBookLore(
                currentUser.id,
                bookId,
                entries => {
                    if (journalBookId !== bookId) return;
                    loreLoading = false;
                    loreEntries = entries;
                    renderLoreEntries();
                },
                err => {
                    if (journalBookId !== bookId) return;
                    loreLoading = false;
                    renderLoreEntries();
                    showToast(formatSyncError(err));
                }
            );
        } else {
            loreLoading = false;
            loreEntries = getLocalBookLore(bookId);
            renderLoreEntries();
        }
    } else {
        journalLoading = false;
        loreLoading = false;
        journalEntries = getLocalBookJournal(bookId);
        loreEntries = getLocalBookLore(bookId);
        renderJournalEntries();
        renderLoreEntries();
        updateJournalSyncMeta();
    }

    if (initialTab === 'lore') {
        document.getElementById('lore-name')?.focus();
    } else {
        document.getElementById('journal-body')?.focus();
    }
}

function closeJournalModal() {
    stopBookJournalSubscription();
    stopBookLoreSubscription();
    document.getElementById('journal-overlay')?.classList.remove('is-open');
    journalBookId = null;
    editingJournalEntryId = null;
    pendingDeleteJournalEntryId = null;
    editingLoreEntryId = null;
    pendingDeleteLoreEntryId = null;
    journalEntries = [];
    loreEntries = [];
    journalLoading = false;
    loreLoading = false;
}

function resetJournalComposer(book) {
    editingJournalEntryId = null;
    const form = document.getElementById('journal-form');
    const headingInput = document.getElementById('journal-heading');
    const markerInput = document.getElementById('journal-marker');
    const bodyInput = document.getElementById('journal-body');
    const headingLabel = document.getElementById('journal-composer-heading');
    const cancelBtn = document.getElementById('journal-cancel-edit-btn');
    const saveBtn = document.getElementById('journal-save-btn');

    if (form) form.classList.remove('is-editing');
    if (headingInput) headingInput.value = '';
    if (markerInput) markerInput.value = getDefaultJournalMarker(book || library.find(b => b.id === journalBookId));
    if (bodyInput) bodyInput.value = '';
    if (headingLabel) headingLabel.textContent = 'New reflection';
    if (cancelBtn) cancelBtn.classList.add('hidden');
    if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Entry';
    }
    updateJournalCharCount();
}

function updateJournalCharCount() {
    const bodyInput = document.getElementById('journal-body');
    const counter = document.getElementById('journal-char-count');
    if (!bodyInput || !counter) return;
    counter.textContent = `${bodyInput.value.length.toLocaleString()} / 5,000`;
}

function updateJournalSyncMeta() {
    const metaEl = document.getElementById('journal-sync-meta');
    if (!metaEl) return;
    const usingFirestore = authProvider === 'google' && currentUser && window.ReadingNookFirebase;
    metaEl.textContent = usingFirestore
        ? 'Synced privately to your account'
        : 'Saved on this device · Sign in with Google to sync across devices';
}

function renderJournalEntries() {
    const listEl = document.getElementById('journal-entries-list');
    const countEl = document.getElementById('journal-list-count');
    if (!listEl) return;

    if (journalLoading) {
        if (countEl) countEl.textContent = '';
        listEl.innerHTML = '<div class="journal-empty">Opening your reflections...</div>';
        return;
    }

    const total = journalEntries.length;
    if (countEl) {
        countEl.textContent = total === 0 ? 'None yet' : (total === 1 ? '1 entry' : `${total} entries`);
    }

    if (total === 0) {
        listEl.innerHTML = '<div class="journal-empty">No reflections for this title yet. Capture a quote, a favorite moment, or your thoughts as you read.</div>';
        return;
    }

    listEl.innerHTML = journalEntries.map(entry => {
        const safeId = escapeHtml(entry.id);
        const dateStr = escapeHtml(formatJournalTimestamp(entry.createdAt));
        const wasEdited = entry.updatedAt && entry.createdAt && (entry.updatedAt - entry.createdAt) > 15000;
        const markerHtml = entry.marker
            ? `<span class="journal-entry-marker">${escapeHtml(entry.marker)}</span><span class="journal-entry-dot" aria-hidden="true">·</span>`
            : '';
        const editedHtml = wasEdited
            ? `<span class="journal-entry-dot" aria-hidden="true">·</span><span>Edited</span>`
            : '';
        const headingHtml = entry.heading
            ? `<h5 class="journal-entry-heading">${escapeHtml(entry.heading)}</h5>`
            : '';
        const isEditingThis = editingJournalEntryId === entry.id;
        const isConfirmingDelete = pendingDeleteJournalEntryId === entry.id;

        const actionsHtml = isConfirmingDelete
            ? `<button type="button" class="journal-text-action is-danger" onclick="confirmDeleteJournalEntry('${safeId}')">Confirm delete</button>
               <button type="button" class="journal-text-action" onclick="cancelDeleteJournalEntry()">Cancel</button>`
            : `<button type="button" class="journal-text-action" onclick="startEditJournalEntry('${safeId}')">Edit</button>
               <button type="button" class="journal-text-action is-danger" onclick="requestDeleteJournalEntry('${safeId}')">Delete</button>`;

        return `<article class="journal-entry-card${isEditingThis ? ' is-active-edit' : ''}">
            <div class="journal-entry-top">
                <div class="journal-entry-meta">
                    ${markerHtml}
                    <span>${dateStr}</span>
                    ${editedHtml}
                </div>
                <div class="journal-entry-actions">${actionsHtml}</div>
            </div>
            ${headingHtml}
            <p class="journal-entry-body">${escapeHtml(entry.body)}</p>
        </article>`;
    }).join('');
}

function startEditJournalEntry(entryId) {
    const entry = journalEntries.find(e => e.id === entryId);
    if (!entry) return;

    editingJournalEntryId = entry.id;
    pendingDeleteJournalEntryId = null;

    const form = document.getElementById('journal-form');
    const headingInput = document.getElementById('journal-heading');
    const markerInput = document.getElementById('journal-marker');
    const bodyInput = document.getElementById('journal-body');
    const headingLabel = document.getElementById('journal-composer-heading');
    const cancelBtn = document.getElementById('journal-cancel-edit-btn');
    const saveBtn = document.getElementById('journal-save-btn');

    if (form) form.classList.add('is-editing');
    if (headingInput) headingInput.value = entry.heading || '';
    if (markerInput) markerInput.value = entry.marker || '';
    if (bodyInput) bodyInput.value = entry.body || '';
    if (headingLabel) headingLabel.textContent = 'Editing reflection';
    if (cancelBtn) cancelBtn.classList.remove('hidden');
    if (saveBtn) saveBtn.textContent = 'Update Entry';

    updateJournalCharCount();
    renderJournalEntries();
    bodyInput?.focus();
}

function cancelEditJournalEntry() {
    resetJournalComposer();
    renderJournalEntries();
}

function requestDeleteJournalEntry(entryId) {
    pendingDeleteJournalEntryId = entryId;
    renderJournalEntries();
}

function cancelDeleteJournalEntry() {
    pendingDeleteJournalEntryId = null;
    renderJournalEntries();
}

async function confirmDeleteJournalEntry(entryId) {
    if (!journalBookId || !entryId) return;
    pendingDeleteJournalEntryId = null;
    const bookId = journalBookId;

    const usingFirestore = authProvider === 'google'
        && currentUser
        && window.ReadingNookFirebase
        && typeof window.ReadingNookFirebase.deleteJournalEntry === 'function';

    try {
        if (usingFirestore) {
            await window.ReadingNookFirebase.deleteJournalEntry(currentUser.id, bookId, entryId);
        } else {
            journalEntries = journalEntries.filter(e => e.id !== entryId);
            setLocalBookJournal(bookId, journalEntries);
            renderJournalEntries();
        }
        if (editingJournalEntryId === entryId) {
            resetJournalComposer();
        }
        showToast('Journal entry deleted.');
    } catch (err) {
        showToast(formatSyncError(err));
    }
}

async function handleJournalSubmit(event) {
    event.preventDefault();
    if (!journalBookId) return;

    const bookId = journalBookId;
    const heading = document.getElementById('journal-heading').value.trim().slice(0, 120);
    const marker = document.getElementById('journal-marker').value.trim().slice(0, 48);
    const body = document.getElementById('journal-body').value.trim().slice(0, 5000);
    if (!body) {
        showToast('Write a short note or reflection first.');
        return;
    }

    const saveBtn = document.getElementById('journal-save-btn');
    const isEditing = Boolean(editingJournalEntryId);
    const targetEntryId = editingJournalEntryId;

    saveBtn.disabled = true;
    saveBtn.textContent = isEditing ? 'Updating...' : 'Saving...';

    const usingFirestore = authProvider === 'google'
        && currentUser
        && window.ReadingNookFirebase
        && typeof window.ReadingNookFirebase.createJournalEntry === 'function';

    try {
        if (usingFirestore) {
            if (isEditing) {
                await window.ReadingNookFirebase.updateJournalEntry(currentUser.id, bookId, targetEntryId, {
                    heading,
                    marker,
                    body
                });
            } else {
                await window.ReadingNookFirebase.createJournalEntry(currentUser.id, bookId, {
                    heading,
                    marker,
                    body
                });
            }
        } else {
            const now = Date.now();
            if (isEditing) {
                journalEntries = journalEntries.map(e => (e.id === targetEntryId
                    ? { ...e, heading, marker, body, updatedAt: now }
                    : e));
            } else {
                const newEntry = {
                    id: `j_${now}_${Math.random().toString(36).slice(2, 8)}`,
                    heading,
                    marker,
                    body,
                    createdAt: now,
                    updatedAt: now
                };
                journalEntries = [newEntry, ...journalEntries];
            }
            setLocalBookJournal(bookId, journalEntries);
            renderJournalEntries();
        }

        if (!isEditing) {
            recordReadingActivity({ journalEntries: 1 });
        }

        resetJournalComposer();
        renderJournalEntries();
        showToast(isEditing ? 'Journal entry updated.' : 'Saved to reading journal.');
    } catch (err) {
        showToast(formatSyncError(err));
        saveBtn.disabled = false;
        saveBtn.textContent = isEditing ? 'Update Entry' : 'Save Entry';
    }
}

/* ==========================================================================
   Character & Lore Cheatsheet (Firestore subcollection + local fallback)
   ========================================================================== */
const LORE_CATEGORY_LABELS = {
    character: 'Character',
    faction: 'Faction',
    place: 'Place',
    term: 'Term'
};

function resetLoreComposer() {
    editingLoreEntryId = null;
    const form = document.getElementById('lore-form');
    const nameInput = document.getElementById('lore-name');
    const catSelect = document.getElementById('lore-category');
    const roleInput = document.getElementById('lore-role');
    const notesInput = document.getElementById('lore-notes');
    const headingEl = document.getElementById('lore-composer-heading');
    const cancelBtn = document.getElementById('lore-cancel-edit-btn');
    const saveBtn = document.getElementById('lore-save-btn');

    if (form) form.classList.remove('is-editing');
    if (nameInput) nameInput.value = '';
    if (catSelect) catSelect.value = 'character';
    if (roleInput) roleInput.value = '';
    if (notesInput) notesInput.value = '';
    if (headingEl) headingEl.textContent = 'Add character or lore note';
    if (cancelBtn) cancelBtn.classList.add('hidden');
    if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save to Cheatsheet';
    }
}

function setLoreCategoryFilter(cat) {
    activeLoreCategory = cat;
    document.querySelectorAll('[data-lore-cat]').forEach(btn => {
        const active = btn.dataset.loreCat === cat;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    renderLoreEntries();
}

function renderLoreEntries() {
    const listEl = document.getElementById('lore-entries-list');
    const countEl = document.getElementById('lore-list-count');
    if (!listEl) return;

    if (loreLoading) {
        if (countEl) countEl.textContent = '';
        listEl.innerHTML = '<div class="journal-empty">Opening your cast &amp; lore cheatsheet...</div>';
        return;
    }

    const q = (document.getElementById('lore-search-input')?.value || '').trim().toLowerCase();
    const filtered = loreEntries.filter(item => {
        if (activeLoreCategory !== 'all' && item.category !== activeLoreCategory) return false;
        if (!q) return true;
        return `${item.name} ${item.role} ${item.notes}`.toLowerCase().includes(q);
    });

    if (countEl) {
        const total = filtered.length;
        countEl.textContent = total === 0 ? 'None yet' : (total === 1 ? '1 entry' : `${total} entries`);
    }

    if (!filtered.length) {
        listEl.innerHTML = `<div class="journal-empty">${loreEntries.length
            ? 'No matching characters or lore terms found.'
            : 'No cast or world notes yet. Jot down character names, guilds, or magic terms so picking up after a hiatus is effortless.'}</div>`;
        return;
    }

    listEl.innerHTML = filtered.map(entry => {
        const safeId = escapeHtml(entry.id);
        const catLabel = LORE_CATEGORY_LABELS[entry.category] || 'Character';
        const roleHtml = entry.role
            ? `<span class="journal-entry-dot" aria-hidden="true">·</span><span>${escapeHtml(entry.role)}</span>`
            : '';
        const notesHtml = entry.notes
            ? `<p class="journal-entry-body">${escapeHtml(entry.notes)}</p>`
            : '';
        const isEditingThis = editingLoreEntryId === entry.id;
        const isConfirming = pendingDeleteLoreEntryId === entry.id;
        const actionsHtml = isConfirming
            ? `<button type="button" class="journal-text-action is-danger" onclick="confirmDeleteLoreEntry('${safeId}')">Confirm delete</button>
               <button type="button" class="journal-text-action" onclick="cancelDeleteLoreEntry()">Cancel</button>`
            : `<button type="button" class="journal-text-action" onclick="startEditLoreEntry('${safeId}')">Edit</button>
               <button type="button" class="journal-text-action is-danger" onclick="requestDeleteLoreEntry('${safeId}')">Delete</button>`;

        return `<article class="journal-entry-card${isEditingThis ? ' is-active-edit' : ''}">
            <div class="journal-entry-top">
                <div class="journal-entry-meta">
                    <span class="journal-entry-marker">${escapeHtml(catLabel)}</span>
                    ${roleHtml}
                </div>
                <div class="journal-entry-actions">${actionsHtml}</div>
            </div>
            <h5 class="journal-entry-heading">${escapeHtml(entry.name)}</h5>
            ${notesHtml}
        </article>`;
    }).join('');
}

function startEditLoreEntry(loreId) {
    const entry = loreEntries.find(e => e.id === loreId);
    if (!entry) return;
    editingLoreEntryId = entry.id;
    pendingDeleteLoreEntryId = null;

    document.getElementById('lore-form')?.classList.add('is-editing');
    document.getElementById('lore-name').value = entry.name || '';
    document.getElementById('lore-category').value = entry.category || 'character';
    document.getElementById('lore-role').value = entry.role || '';
    document.getElementById('lore-notes').value = entry.notes || '';
    document.getElementById('lore-composer-heading').textContent = 'Editing cheatsheet entry';
    document.getElementById('lore-cancel-edit-btn')?.classList.remove('hidden');
    document.getElementById('lore-save-btn').textContent = 'Update Entry';

    renderLoreEntries();
    document.getElementById('lore-name')?.focus();
}

function cancelEditLoreEntry() {
    resetLoreComposer();
    renderLoreEntries();
}

function requestDeleteLoreEntry(loreId) {
    pendingDeleteLoreEntryId = loreId;
    renderLoreEntries();
}

function cancelDeleteLoreEntry() {
    pendingDeleteLoreEntryId = null;
    renderLoreEntries();
}

async function confirmDeleteLoreEntry(loreId) {
    if (!journalBookId || !loreId) return;
    pendingDeleteLoreEntryId = null;
    const bookId = journalBookId;

    const usingFirestore = authProvider === 'google'
        && currentUser
        && window.ReadingNookFirebase
        && typeof window.ReadingNookFirebase.deleteLoreEntry === 'function';

    try {
        if (usingFirestore) {
            await window.ReadingNookFirebase.deleteLoreEntry(currentUser.id, bookId, loreId);
        } else {
            loreEntries = loreEntries.filter(e => e.id !== loreId);
            setLocalBookLore(bookId, loreEntries);
            renderLoreEntries();
        }
        if (editingLoreEntryId === loreId) resetLoreComposer();
        showToast('Removed from cast & lore cheatsheet.');
    } catch (err) {
        showToast(formatSyncError(err));
    }
}

async function handleLoreSubmit(event) {
    event.preventDefault();
    if (!journalBookId) return;

    const bookId = journalBookId;
    const name = document.getElementById('lore-name').value.trim().slice(0, 100);
    const category = document.getElementById('lore-category').value || 'character';
    const role = document.getElementById('lore-role').value.trim().slice(0, 80);
    const notes = document.getElementById('lore-notes').value.trim().slice(0, 1500);
    if (!name) {
        showToast('Enter a character, faction, place, or term name.');
        return;
    }

    const saveBtn = document.getElementById('lore-save-btn');
    const isEditing = Boolean(editingLoreEntryId);
    const targetId = editingLoreEntryId;

    saveBtn.disabled = true;
    saveBtn.textContent = isEditing ? 'Updating...' : 'Saving...';

    const usingFirestore = authProvider === 'google'
        && currentUser
        && window.ReadingNookFirebase
        && typeof window.ReadingNookFirebase.createLoreEntry === 'function';

    try {
        if (usingFirestore) {
            if (isEditing) {
                await window.ReadingNookFirebase.updateLoreEntry(currentUser.id, bookId, targetId, { name, category, role, notes });
            } else {
                await window.ReadingNookFirebase.createLoreEntry(currentUser.id, bookId, { name, category, role, notes });
            }
        } else {
            const now = Date.now();
            if (isEditing) {
                loreEntries = loreEntries.map(e => (e.id === targetId ? { ...e, name, category, role, notes, updatedAt: now } : e));
            } else {
                loreEntries = [{
                    id: `l_${now}_${Math.random().toString(36).slice(2, 8)}`,
                    name,
                    category,
                    role,
                    notes,
                    createdAt: now,
                    updatedAt: now
                }, ...loreEntries];
            }
            setLocalBookLore(bookId, loreEntries);
            renderLoreEntries();
        }
        resetLoreComposer();
        renderLoreEntries();
        showToast(isEditing ? 'Cheatsheet entry updated.' : 'Added to cast & lore cheatsheet.');
    } catch (err) {
        showToast(formatSyncError(err));
        saveBtn.disabled = false;
        saveBtn.textContent = isEditing ? 'Update Entry' : 'Save to Cheatsheet';
    }
}

/* ==========================================================================
   TBR Jar ("Pick My Next Read")
   ========================================================================== */
function openTbrJarModal() {
    tbrJarCurrentPick = null;
    clearInterval(tbrJarTimer);
    tbrJarTimer = null;

    const tbrBooks = library.filter(b => b.status === 'tbr');
    const genreSelect = document.getElementById('jar-genre-filter');
    const tropeSelect = document.getElementById('jar-trope-filter');
    const formatSelect = document.getElementById('jar-format-filter');
    if (formatSelect) formatSelect.value = 'all';

    if (genreSelect) {
        const genres = [...new Set(tbrBooks.flatMap(b => b.genres || []))].sort();
        genreSelect.innerHTML = `<option value="all">Any genre</option>${genres.map(g => `<option value="${escapeHtml(g)}">${escapeHtml(g)}</option>`).join('')}`;
    }
    if (tropeSelect) {
        const tropes = [...new Set(tbrBooks.flatMap(b => b.tropes || []))].sort();
        tropeSelect.innerHTML = `<option value="all">Any trope</option>${tropes.map(t => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('')}`;
    }

    updateTbrJarPool();
    document.getElementById('tbr-jar-overlay').classList.add('is-open');
}

function closeTbrJarModal() {
    clearInterval(tbrJarTimer);
    tbrJarTimer = null;
    tbrJarCurrentPick = null;
    document.getElementById('tbr-jar-overlay')?.classList.remove('is-open');
}

function getFilteredTbrJarPool() {
    const fmt = document.getElementById('jar-format-filter')?.value || 'all';
    const genre = document.getElementById('jar-genre-filter')?.value || 'all';
    const trope = document.getElementById('jar-trope-filter')?.value || 'all';
    return library.filter(book => {
        if (book.status !== 'tbr') return false;
        if (fmt !== 'all' && getBookFormat(book) !== fmt) return false;
        if (genre !== 'all' && !(book.genres || []).includes(genre)) return false;
        if (trope !== 'all' && !(book.tropes || []).includes(trope)) return false;
        return true;
    });
}

function updateTbrJarPool() {
    const pool = getFilteredTbrJarPool();
    const countEl = document.getElementById('tbr-jar-count');
    const resultEl = document.getElementById('tbr-jar-result');
    const drawBtn = document.getElementById('tbr-jar-draw-btn');
    const startBtn = document.getElementById('tbr-jar-start-btn');

    tbrJarCurrentPick = null;
    if (startBtn) startBtn.classList.add('hidden');

    if (countEl) {
        countEl.textContent = pool.length === 0
            ? 'No TBR titles match these filters'
            : (pool.length === 1 ? '1 title ready in the jar' : `${pool.length} titles ready in the jar`);
    }
    if (drawBtn) {
        drawBtn.disabled = pool.length === 0;
        drawBtn.textContent = 'Draw a Book';
    }
    if (resultEl) {
        resultEl.innerHTML = pool.length
            ? '<div class="tbr-jar-empty">Click <strong>Draw a Book</strong> to let fate pick your next read.</div>'
            : '<div class="tbr-jar-empty">Add a book to your TBR shelf or widen your filters above.</div>';
    }
}

function renderTbrJarPickCard(book, shuffling = false) {
    const resultEl = document.getElementById('tbr-jar-result');
    if (!resultEl || !book) return;
    const format = getBookFormat(book);
    const primaryGenre = (book.genres && book.genres[0]) || 'Fantasy';
    const mainColor = getGenreColor(primaryGenre);
    const safeCover = sanitizeSafeUrl(book.cover);
    const initial = escapeHtml((book.title || '?').charAt(0).toUpperCase());
    const thumbHtml = safeCover
        ? `<div class="cover-frame"><img src="${escapeHtml(safeCover)}" alt="Cover for ${escapeHtml(book.title)}" referrerpolicy="no-referrer"></div>`
        : `<div class="cover-frame"><div class="paperback-cover" style="background:${mainColor}"><span class="paperback-initial">${initial}</span></div></div>`;
    const metaParts = [
        getFormatMeta(format).label,
        book.author || 'Unknown Author',
        ...(book.genres || []).slice(0, 2)
    ].map(escapeHtml).join(' · ');
    const tropesHtml = Array.isArray(book.tropes) && book.tropes.length
        ? `<div class="book-extra-meta"><span>${book.tropes.map(escapeHtml).join(' · ')}</span></div>`
        : '';

    resultEl.innerHTML = `<div class="tbr-jar-card${shuffling ? ' is-shuffling' : ''}">
        ${thumbHtml}
        <div class="tbr-jar-info">
            <div class="tbr-jar-kicker">${shuffling ? 'Shuffling your TBR...' : 'Tonight’s pick'}</div>
            <h4 class="tbr-jar-book-title">${escapeHtml(book.title)}</h4>
            <div class="tbr-jar-book-meta">${metaParts}</div>
            ${tropesHtml}
        </div>
    </div>`;
}

function drawFromTbrJar() {
    const pool = getFilteredTbrJarPool();
    if (!pool.length) return;

    clearInterval(tbrJarTimer);
    const drawBtn = document.getElementById('tbr-jar-draw-btn');
    const startBtn = document.getElementById('tbr-jar-start-btn');
    if (drawBtn) drawBtn.disabled = true;
    if (startBtn) startBtn.classList.add('hidden');

    const candidates = pool.length > 1 && tbrJarCurrentPick
        ? pool.filter(b => b.id !== tbrJarCurrentPick.id)
        : pool;
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];

    let ticks = 0;
    const maxTicks = pool.length > 1 ? 6 : 1;
    tbrJarTimer = setInterval(() => {
        ticks += 1;
        if (ticks < maxTicks) {
            const preview = pool[Math.floor(Math.random() * pool.length)];
            renderTbrJarPickCard(preview, true);
        } else {
            clearInterval(tbrJarTimer);
            tbrJarTimer = null;
            tbrJarCurrentPick = chosen;
            renderTbrJarPickCard(chosen, false);
            if (drawBtn) {
                drawBtn.disabled = false;
                drawBtn.textContent = pool.length > 1 ? 'Draw Again' : 'Draw a Book';
            }
            if (startBtn) startBtn.classList.remove('hidden');
        }
    }, 65);
}

function startTbrJarPick() {
    if (!tbrJarCurrentPick) return;
    const targetId = tbrJarCurrentPick.id;
    closeTbrJarModal();
    moveStatus(targetId, 'reading');
}

/* ==========================================================================
   Ask-Later Progress Prompt (Series Parts for Novels / Chapters for Comics)
   ========================================================================== */
function openProgressPrompt(bookId, { moveToReading = false, focusLink = false } = {}) {
    const book = library.find(b => b.id === bookId);
    if (!book) return;

    const mode = getProgressMode(book);
    if (mode === 'none') return;

    const existingUrl = sanitizeSafeUrl(book.shopUrl) || '';
    const initialCustomUrl = existingUrl && !isDefaultGeneratedBookLink(existingUrl) ? existingUrl : '';

    progressPromptState = { bookId, moveToReading, initialCustomUrl };
    const isPart = mode === 'part';

    document.getElementById('progress-prompt-title').textContent = focusLink
        ? 'Reading link & chapter'
        : (isPart ? 'Which part of the series?' : 'Which chapter are you on?');
    document.getElementById('progress-prompt-subtitle').textContent = `${book.title} — ${book.author}`;
    document.getElementById('prompt-current-label').textContent = isPart ? 'Current book / part' : 'Current chapter';
    document.getElementById('prompt-total-label').textContent = isPart ? 'Total parts (opt.)' : 'Total chapters (opt.)';
    document.getElementById('prompt-save-btn').textContent = moveToReading ? 'Start Reading' : 'Save';
    document.getElementById('prompt-skip-btn').textContent = moveToReading ? 'Skip & Start' : 'Cancel';

    const curInput = document.getElementById('prompt-current');
    const totInput = document.getElementById('prompt-total');
    const linkInput = document.getElementById('prompt-shop-url');
    curInput.value = book.progressCurrent > 0 ? String(book.progressCurrent) : (focusLink ? '0' : '1');
    totInput.value = book.progressTotal > 0 ? String(book.progressTotal) : '';
    if (linkInput) {
        linkInput.value = initialCustomUrl;
    }

    document.getElementById('progress-prompt-overlay').classList.add('is-open');
    if (focusLink && linkInput) {
        linkInput.focus();
        linkInput.select();
    } else {
        curInput.focus();
        curInput.select();
    }
}

function closeProgressPrompt() {
    document.getElementById('progress-prompt-overlay').classList.remove('is-open');
    progressPromptState = null;
}

async function skipProgressPrompt() {
    const state = progressPromptState;
    closeProgressPrompt();
    if (!state || !state.moveToReading) return;

    const book = library.find(b => b.id === state.bookId);
    if (!book) return;

    const extra = {};
    if (!book.startedDate) extra.startedDate = getTodayIsoDate();
    if (book.status === 'read') {
        extra.rereadCount = Math.min(99, (Number(book.rereadCount) || 0) + 1);
        extra.startedDate = getTodayIsoDate();
    }

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.updateBookStatus(currentUser.id, book.id, 'reading', extra, book);
        } catch (err) {
            showToast(formatSyncError(err));
            return;
        }
    } else {
        library = library.map(b => (b.id === book.id ? { ...b, status: 'reading', ...extra } : b));
        updateUI({ persist: true });
    }
    showToast(`Moved "${book.title}" to Nightstand.`);
}

async function handleProgressPromptSubmit(event) {
    event.preventDefault();
    if (!progressPromptState) return;
    const { bookId, moveToReading, initialCustomUrl = '' } = progressPromptState;
    const book = library.find(b => b.id === bookId);
    if (!book) return;

    const saveBtn = document.getElementById('prompt-save-btn');
    const linkInput = document.getElementById('prompt-shop-url');
    const progressCurrent = Math.max(0, Math.min(99999, Math.floor(Number(document.getElementById('prompt-current').value) || 0)));
    const progressTotal = Math.max(0, Math.min(99999, Math.floor(Number(document.getElementById('prompt-total').value) || 0)));
    const rawLink = (linkInput?.value || '').trim();

    let resolvedShopUrl = null;
    if (rawLink) {
        const cleanLink = sanitizeSafeUrl(rawLink);
        if (!cleanLink) {
            showToast('Enter a valid reading link (like webtoons.com/... or https://...).');
            linkInput?.focus();
            return;
        }
        if (cleanLink !== initialCustomUrl) {
            resolvedShopUrl = cleanLink;
        }
    } else if (initialCustomUrl) {
        resolvedShopUrl = getDefaultBookLink(book.title || '', book.author || '', getBookFormat(book));
    }

    const prevProgressCurrent = Math.max(0, Math.floor(Number(book.progressCurrent) || 0));
    const updates = { progressCurrent, progressTotal };
    if (resolvedShopUrl) {
        updates.shopUrl = resolvedShopUrl;
    }
    if (moveToReading) {
        updates.status = 'reading';
        if (!book.startedDate) {
            updates.startedDate = getTodayIsoDate();
        }
        if (book.status === 'read') {
            updates.rereadCount = Math.min(99, (Number(book.rereadCount) || 0) + 1);
            updates.startedDate = getTodayIsoDate();
        }
    }

    saveBtn.disabled = true;
    try {
        if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
            await window.ReadingNookFirebase.updateBookDetails(currentUser.id, book.id, updates, book);
        } else {
            library = library.map(b => (b.id === book.id ? { ...b, ...updates } : b));
            updateUI({ persist: true });
        }
        if (progressCurrent > prevProgressCurrent) {
            recordReadingActivity({ chapters: progressCurrent - prevProgressCurrent });
        }
        closeProgressPrompt();
        if (readingModeOpen && readingModeBookId === book.id) {
            renderReadingModeBook();
        }
        const mode = getProgressMode(book);
        const progressLabel = mode === 'part' ? `Part ${progressCurrent}` : `Ch. ${progressCurrent}`;
        showToast(moveToReading
            ? `Started "${book.title}" at ${progressLabel}.`
            : (resolvedShopUrl && progressCurrent === prevProgressCurrent
                ? `Saved reading link for "${book.title}".`
                : `Updated "${book.title}" to ${progressLabel}.`));
    } catch (err) {
        showToast(formatSyncError(err));
    } finally {
        saveBtn.disabled = false;
    }
}

function handleOverlayClick(event, type) {
    if (event.target !== event.currentTarget) return;
    if (type === 'rating') closeRatingModal();
    if (type === 'confirm') closeConfirmModal();
    if (type === 'auth') closeAuthModal();
    if (type === 'profile') closeProfileModal();
    if (type === 'goal') closeGoalModal();
    if (type === 'edit') closeEditModal();
    if (type === 'journal') closeJournalModal();
    if (type === 'tbr-jar') closeTbrJarModal();
    if (type === 'cover') closeCoverPicker();
    if (type === 'progress') closeProgressPrompt();
    if (type === 'quotes') closeQuoteVault();
    if (type === 'wrapped') closeWrappedModal();
    if (type === 'share') closeShareModal();
}

document.addEventListener('keydown', event => {
    const tag = (event.target?.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';

    if (event.key === 'Escape') {
        closeThemeMenu();
        const modalIds = ['modal-overlay', 'confirm-overlay', 'auth-overlay', 'profile-overlay', 'goal-overlay', 'edit-overlay', 'journal-overlay', 'tbr-jar-overlay', 'cover-picker-overlay', 'progress-prompt-overlay', 'quotes-overlay', 'wrapped-overlay', 'share-overlay'];
        const anyModalOpen = modalIds.some(id => document.getElementById(id)?.classList.contains('is-open'));
        closeRatingModal();
        closeConfirmModal();
        closeAuthModal();
        closeProfileModal();
        closeGoalModal();
        closeEditModal();
        closeJournalModal();
        closeTbrJarModal();
        closeCoverPicker();
        closeProgressPrompt();
        closeQuoteVault();
        closeWrappedModal();
        closeShareModal();
        if (!anyModalOpen && bookDrawerOpen) {
            closeBookDrawer();
            return;
        }
        if (!anyModalOpen && soundDrawerOpen) {
            closeSoundDrawer();
            return;
        }
        if (!anyModalOpen && readingModeOpen) {
            closeReadingMode();
        }
        return;
    }

    if (!readingModeOpen || isTyping) return;
    const modalIds = ['modal-overlay', 'confirm-overlay', 'auth-overlay', 'profile-overlay', 'goal-overlay', 'edit-overlay', 'journal-overlay', 'tbr-jar-overlay', 'cover-picker-overlay', 'progress-prompt-overlay', 'quotes-overlay', 'wrapped-overlay'];
    if (modalIds.some(id => document.getElementById(id)?.classList.contains('is-open'))) return;

    if (event.code === 'Space' && !bookDrawerOpen && !soundDrawerOpen) {
        event.preventDefault();
        toggleReadingTimer();
    } else if ((event.key === 'f' || event.key === 'F') && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        toggleReadingFullscreen();
    } else if ((event.key === 'm' || event.key === 'M') && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        toggleSoundDrawer();
    } else if ((event.key === 'k' || event.key === 'K' || event.key === '/') && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        toggleBookDrawer();
    } else if (event.key === 'ArrowRight' && !readingTimerRunning && !bookDrawerOpen && !soundDrawerOpen) {
        cycleReadingModeBook(1);
    } else if (event.key === 'ArrowLeft' && !readingTimerRunning && !bookDrawerOpen && !soundDrawerOpen) {
        cycleReadingModeBook(-1);
    }
});

/* ==========================================================================
   Account Authentication & Profile Customization
   ========================================================================== */
function formatSyncError(err) {
    const raw = err instanceof Error ? err.message : String(err || '');
    let detail = raw;
    try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.error === 'string') {
            detail = parsed.error;
        }
    } catch {
        // Non-JSON error message
    }
    const lower = detail.toLowerCase();
    if (lower.includes('quota exceeded') || lower.includes('resource-exhausted')) {
        return 'Daily cloud sync quota reached. Quota resets tomorrow.';
    }
    if (lower.includes('offline') || lower.includes('network') || lower.includes('unavailable')) {
        return 'You appear to be offline. Reconnect and try saving again.';
    }
    if (lower.includes('unauthenticated') || lower.includes('auth')) {
        return 'Your sign-in session refreshed. Please sign in again to save.';
    }
    if (lower.includes('permission-denied') || lower.includes('insufficient permissions')) {
        return 'Permission error while syncing. Try refreshing the page and saving again.';
    }
    return 'Could not save changes right now. Please try again.';
}

function updateAuthUI() {
    const loginBtn = document.getElementById('open-login-btn');
    const signOutBtn = document.getElementById('signout-btn');
    const avatarEl = document.getElementById('account-avatar');
    const nameEl = document.getElementById('account-name');
    const profile = getActiveProfile();

    if (!currentUser && authHydratingHint) {
        const hintProfile = {
            name: authHydratingHint.displayName || authHydratingHint.email?.split('@')[0] || profile.name,
            photoURL: authHydratingHint.photoURL || '',
            avatarId: 'default'
        };
        renderAvatarIntoElement(avatarEl, hintProfile);
        nameEl.textContent = hintProfile.name;
        loginBtn.classList.remove('hidden');
        loginBtn.textContent = 'Sign In';
        loginBtn.disabled = false;
        signOutBtn.classList.add('hidden');
        return;
    }

    renderAvatarIntoElement(avatarEl, profile);
    nameEl.textContent = profile.name;

    if (currentUser) {
        loginBtn.classList.add('hidden');
        loginBtn.disabled = false;
        signOutBtn.classList.remove('hidden');
    } else {
        loginBtn.classList.remove('hidden');
        loginBtn.textContent = 'Sign In';
        loginBtn.disabled = false;
        signOutBtn.classList.add('hidden');
    }
}

function renderAvatarPickerGrid() {
    const grid = document.getElementById('avatar-picker-grid');
    if (!grid) return;
    const profile = getActiveProfile();
    const defaultLabel = currentUser?.photoURL ? 'Google Photo' : 'Initial';

    const options = [
        ...CUTE_AVATARS.map(a => ({ id: a.id, label: a.label, src: a.src })),
        { id: 'default', label: defaultLabel, src: sanitizeSafeUrl(profile.photoURL) }
    ];

    grid.innerHTML = '';
    const initial = (document.getElementById('profile-display-name')?.value.trim() || profile.name || 'R').charAt(0).toUpperCase();

    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `avatar-tile ${selectedProfileAvatar === opt.id ? 'active' : ''}`;
        btn.dataset.avatarId = opt.id;
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(selectedProfileAvatar === opt.id));
        btn.onclick = () => selectProfileAvatar(opt.id);

        const thumb = document.createElement('span');
        thumb.className = 'avatar-tile-thumb';
        if (opt.src) {
            const img = document.createElement('img');
            img.src = opt.src;
            img.alt = opt.label;
            img.className = 'account-avatar-img';
            img.referrerPolicy = 'no-referrer';
            img.onerror = () => {
                thumb.textContent = initial;
            };
            thumb.appendChild(img);
        } else {
            thumb.textContent = initial;
        }

        const label = document.createElement('span');
        label.className = 'avatar-tile-label';
        label.textContent = opt.label;

        btn.appendChild(thumb);
        btn.appendChild(label);
        grid.appendChild(btn);
    });
}

function selectProfileAvatar(avatarId) {
    selectedProfileAvatar = avatarId;
    document.querySelectorAll('#avatar-picker-grid .avatar-tile').forEach(tile => {
        const isActive = tile.dataset.avatarId === avatarId;
        tile.classList.toggle('active', isActive);
        tile.setAttribute('aria-checked', String(isActive));
    });
    updateProfilePreview();
}

function updateProfilePreview() {
    const inputVal = document.getElementById('profile-display-name')?.value.trim() || 'Reader';
    const baseProfile = getActiveProfile();
    const previewProfile = {
        name: inputVal,
        avatarId: selectedProfileAvatar,
        photoURL: baseProfile.photoURL
    };

    renderAvatarIntoElement(document.getElementById('profile-preview-avatar'), previewProfile);
    document.getElementById('profile-preview-name').textContent = inputVal;
    document.getElementById('profile-preview-sub').textContent = authProvider === 'google'
        ? 'Synced to your Google reading nook'
        : authProvider === 'email'
            ? 'Saved to your account'
            : 'Saved on this browser';

    // Update initial letter in the "Initial" tile if visible
    const defaultTileThumb = document.querySelector('#avatar-picker-grid [data-avatar-id="default"] .avatar-tile-thumb');
    if (defaultTileThumb && !defaultTileThumb.querySelector('img')) {
        defaultTileThumb.textContent = inputVal.charAt(0).toUpperCase() || 'R';
    }
}

function openProfileModal() {
    const profile = getActiveProfile();
    selectedProfileAvatar = profile.avatarId || 'default';
    const nameInput = document.getElementById('profile-display-name');
    nameInput.value = profile.name;
    const calModeSelect = document.getElementById('profile-calendar-mode');
    if (calModeSelect) calModeSelect.value = releaseCalendarMode;
    renderAvatarPickerGrid();
    updateProfilePreview();
    document.getElementById('profile-overlay').classList.add('is-open');
    nameInput.focus();
}

function closeProfileModal() {
    document.getElementById('profile-overlay').classList.remove('is-open');
}

async function handleProfileSubmit(event) {
    event.preventDefault();
    const nameInput = document.getElementById('profile-display-name');
    const saveBtn = document.getElementById('profile-save-btn');
    const calModeSelect = document.getElementById('profile-calendar-mode');
    const cleanName = nameInput.value.trim().slice(0, 80);
    if (!cleanName) {
        nameInput.focus();
        return;
    }

    if (calModeSelect) {
        saveReleaseCalendarMode(calModeSelect.value);
    }

    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    try {
        if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
            const updated = await window.ReadingNookFirebase.updateUserProfile(
                currentUser.id,
                cleanName,
                selectedProfileAvatar
            );
            currentUser = {
                ...currentUser,
                name: updated.displayName,
                avatarId: updated.avatarId
            };
        } else if (authProvider === 'email' && authToken) {
            const res = await fetch('/api/auth/profile', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ name: cleanName, avatarId: selectedProfileAvatar })
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                showToast(data.error || 'Could not update profile.');
                return;
            }
            currentUser = data.user;
        } else {
            saveGuestProfile({ name: cleanName, avatarId: selectedProfileAvatar });
        }

        updateAuthUI();
        renderReleaseSchedule();
        closeProfileModal();
        showToast('Profile updated.');
    } catch (err) {
        showToast(formatSyncError(err));
    } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Profile';
    }
}

function stopFirestoreSync() {
    if (typeof unsubscribeFirestoreBooks === 'function') {
        unsubscribeFirestoreBooks();
        unsubscribeFirestoreBooks = null;
    }
    if (typeof unsubscribeFirestoreQuotes === 'function') {
        unsubscribeFirestoreQuotes();
        unsubscribeFirestoreQuotes = null;
    }
    if (typeof unsubscribeFirestoreActivity === 'function') {
        unsubscribeFirestoreActivity();
        unsubscribeFirestoreActivity = null;
    }
    stopBookJournalSubscription();
    stopBookLoreSubscription();
    stopBookMilestonesSubscription();
}

let firebaseAuthSubscribed = false;
let firebaseLoadPromise = null;
let authLifecycleHooksBound = false;
let authRestoreInProgress = false;
let authHydratingHint = null;

function loadInitialAuthHydratingHint() {
    try {
        const fbHint = window.ReadingNookFirebase?.getPersistedAuthHint?.();
        if (fbHint?.uid && (!fbHint.validatedAt || Date.now() - fbHint.validatedAt < 14 * 24 * 60 * 60 * 1000)) {
            return fbHint;
        }
        // Check localStorage mirror directly if Firebase bundle is still initializing
        for (let i = 0; i < localStorage.length; i += 1) {
            const key = localStorage.key(i);
            if (!key || !key.startsWith('rn_fb_session_')) continue;
            const raw = localStorage.getItem(key);
            if (!raw) continue;
            const parsed = JSON.parse(raw);
            if (parsed?.uid && (!parsed.validatedAt || Date.now() - Number(parsed.validatedAt) < 14 * 24 * 60 * 60 * 1000)) {
                return {
                    uid: parsed.uid,
                    email: parsed.email || '',
                    displayName: parsed.displayName || '',
                    photoURL: parsed.photoURL || ''
                };
            }
        }
    } catch {
        // Ignore storage restrictions
    }
    return null;
}

function loadFirebaseViaBrowserModule() {
    return import('./firebase-browser.js?v=20261208c')
        .then(mod => mod.ready)
        .then(api => {
            if (api && typeof api.signInWithGoogle === 'function') {
                window.ReadingNookFirebase = api;
                initFirebaseAuthListener();
                return api;
            }
            throw new Error('Firebase client loaded without initializing.');
        });
}

function isLikelyInAppBrowser() {
    const ua = navigator.userAgent || '';
    return /FBAN|FBAV|Instagram|Snapchat|WhatsApp|Line\/|MicroMessenger|Twitter|TikTok|BytedanceWebview|;\s*wv\)/i.test(ua);
}

function isMobileBrowser() {
    const ua = navigator.userAgent || '';
    const isIpadOs = navigator.maxTouchPoints > 1 && /Macintosh/i.test(ua);
    return isIpadOs || /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile/i.test(ua);
}

function ensureFirebaseClientLoaded() {
    if (window.ReadingNookFirebase && typeof window.ReadingNookFirebase.signInWithGoogle === 'function') {
        return Promise.resolve(window.ReadingNookFirebase);
    }
    if (firebaseLoadPromise) return firebaseLoadPromise;

    firebaseLoadPromise = loadFirebaseViaBrowserModule()
        .then(api => {
            firebaseLoadPromise = null;
            return api;
        })
        .catch(() => new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = `./public/firebase-client.js?v=${Date.now()}`;
            script.async = true;
            script.onload = () => {
                firebaseLoadPromise = null;
                if (window.ReadingNookFirebase && typeof window.ReadingNookFirebase.signInWithGoogle === 'function') {
                    initFirebaseAuthListener();
                    resolve(window.ReadingNookFirebase);
                } else {
                    reject(new Error('Could not reach the Firebase sign-in script.'));
                }
            };
            script.onerror = () => {
                firebaseLoadPromise = null;
                reject(new Error('Could not reach the Firebase sign-in script.'));
            };
            document.head.appendChild(script);
        }));

    return firebaseLoadPromise;
}

async function activateSignedInGoogleUser(fbUser) {
    if (!fbUser?.uid) return;
    if (authProvider === 'google' && currentUser?.id === fbUser.uid && unsubscribeFirestoreBooks) {
        return;
    }

    // Capture any guest books, custom genres, saved quotes, and reading activity before switching to Firestore
    const guestBooks = authProvider === null ? loadLibrary() : [];
    const guestCustomGenres = authProvider === null ? loadGuestCustomGenres() : [];
    const guestQuotes = authProvider === null ? loadGuestQuotes() : [];
    const guestActivity = authProvider === null ? loadGuestActivityLog() : {};

    authToken = null;
    authProvider = 'google';
    currentUser = {
        id: fbUser.uid,
        name: fbUser.displayName || fbUser.email || 'Reader',
        email: fbUser.email || '',
        photoURL: fbUser.photoURL || '',
        avatarId: 'default',
        yearlyGoal: DEFAULT_YEARLY_GOAL,
        customGenres: []
    };
    updateAuthUI();

    try {
        const savedProfile = await window.ReadingNookFirebase.ensureUserProfile(fbUser);
        if (savedProfile) {
            let resolvedCustomGenres = normalizeCustomGenresList(savedProfile.customGenres);
            if (resolvedCustomGenres.length === 0 && guestCustomGenres.length > 0 && window.ReadingNookFirebase.updateCustomGenres) {
                try {
                    resolvedCustomGenres = normalizeCustomGenresList(
                        await window.ReadingNookFirebase.updateCustomGenres(fbUser.uid, guestCustomGenres)
                    );
                } catch {
                    // Non-fatal custom genre migration fallback
                }
            }
            customGenres = resolvedCustomGenres;
            currentUser = {
                ...currentUser,
                name: savedProfile.displayName || currentUser.name,
                photoURL: savedProfile.photoURL ?? currentUser.photoURL,
                avatarId: savedProfile.avatarId || 'default',
                yearlyGoal: normalizeYearlyGoal(savedProfile.yearlyGoal),
                customGenres
            };
            updateAuthUI();
            refreshAllGenrePickers();
            updateUI();
        }
    } catch (err) {
        showToast(formatSyncError(err));
        return;
    }

    stopFirestoreSync();
    let checkedMigration = false;
    unsubscribeFirestoreBooks = window.ReadingNookFirebase.subscribeUserBooks(
        fbUser.uid,
        async books => {
            library = books;
            updateUI();

            if (!checkedMigration && books.length === 0 && guestBooks.length > 0 && !isMigratingLocalBooks) {
                checkedMigration = true;
                isMigratingLocalBooks = true;
                try {
                    await window.ReadingNookFirebase.createBooksBatch(fbUser.uid, guestBooks);
                    showToast(`Synced ${guestBooks.length} ${guestBooks.length === 1 ? 'book' : 'books'} to your Google account.`);
                } catch (err) {
                    showToast(formatSyncError(err));
                } finally {
                    isMigratingLocalBooks = false;
                }
            } else {
                checkedMigration = true;
            }
        },
        err => {
            showToast(formatSyncError(err));
        }
    );

    if (typeof window.ReadingNookFirebase.subscribeUserQuotes === 'function') {
        let checkedQuoteMigration = false;
        unsubscribeFirestoreQuotes = window.ReadingNookFirebase.subscribeUserQuotes(
            fbUser.uid,
            async remoteQuotes => {
                quotes = remoteQuotes;
                updateQuoteVaultBadge();
                if (document.getElementById('quotes-overlay')?.classList.contains('is-open')) {
                    populateQuoteVaultFilterSelect();
                    renderQuoteVaultList();
                }

                if (!checkedQuoteMigration && remoteQuotes.length === 0 && guestQuotes.length > 0 && !isMigratingLocalQuotes && typeof window.ReadingNookFirebase.createQuotesBatch === 'function') {
                    checkedQuoteMigration = true;
                    isMigratingLocalQuotes = true;
                    try {
                        await window.ReadingNookFirebase.createQuotesBatch(fbUser.uid, guestQuotes);
                    } catch {
                        // Non-fatal quote migration fallback
                    } finally {
                        isMigratingLocalQuotes = false;
                    }
                } else {
                    checkedQuoteMigration = true;
                }
            },
            () => {
                // Keep UI resilient if quote subscription encounters transient error
            }
        );
    }

    if (typeof window.ReadingNookFirebase.subscribeUserActivity === 'function') {
        let checkedActivityMigration = false;
        unsubscribeFirestoreActivity = window.ReadingNookFirebase.subscribeUserActivity(
            fbUser.uid,
            async remoteActivity => {
                activityLog = normalizeActivityMapLocal(remoteActivity);
                renderHeaderStreak();
                renderActivityHeatmap();
                if (document.getElementById('wrapped-overlay')?.classList.contains('is-open')) {
                    renderWrappedPreview();
                }

                const hasGuestActivity = Object.keys(guestActivity || {}).length > 0;
                const hasRemoteActivity = Object.keys(activityLog).length > 0;
                if (!checkedActivityMigration && !hasRemoteActivity && hasGuestActivity && !isMigratingLocalActivity && typeof window.ReadingNookFirebase.mergeActivityBatch === 'function') {
                    checkedActivityMigration = true;
                    isMigratingLocalActivity = true;
                    try {
                        await window.ReadingNookFirebase.mergeActivityBatch(fbUser.uid, guestActivity);
                    } catch {
                        // Non-fatal activity migration fallback
                    } finally {
                        isMigratingLocalActivity = false;
                    }
                } else {
                    checkedActivityMigration = true;
                }
            },
            () => {
                // Keep UI resilient if activity subscription encounters transient error
            }
        );
    }
}

function revealMobileAuthHelp() {
    const redirectBtn = document.getElementById('google-redirect-btn');
    if (redirectBtn) redirectBtn.classList.remove('hidden');
    const inAppHint = document.getElementById('auth-inapp-hint');
    if (inAppHint && (isMobileBrowser() || isLikelyInAppBrowser())) {
        inAppHint.classList.remove('hidden');
    }
}

async function restorePersistedFirebaseSession(isResumeCheck = false) {
    if (authRestoreInProgress) return;
    const fb = window.ReadingNookFirebase;
    if (!fb || typeof fb.restoreAndValidateAuthSession !== 'function') return;

    authRestoreInProgress = true;
    try {
        const result = await fb.restoreAndValidateAuthSession();
        if (!result) return;

        if (result.status === 'authenticated' && result.user) {
            authHydratingHint = null;
            const wasSignedOut = authProvider !== 'google' || currentUser?.id !== result.user.uid;
            await activateSignedInGoogleUser(result.user);
            if (wasSignedOut) {
                closeAuthModal();
                if (result.source === 'redirect') {
                    showToast(`Signed in as ${result.user.displayName || result.user.email || 'Reader'}.`);
                }
            }
            return;
        }

        if (authHydratingHint) {
            authHydratingHint = null;
            updateAuthUI();
        }

        if (isResumeCheck) return;

        if (result.status === 'offline-cached') {
            return;
        }

        if (result.status === 'redirect-incomplete' || result.status === 'redirect-error') {
            openAuthModal('login');
            revealMobileAuthHelp();
            const code = result.redirectError?.code || '';
            if (code === 'auth/unauthorized-domain') {
                showAuthError('This domain is not authorized for Google Sign-In in Firebase Authentication.');
            } else {
                showAuthError(
                    'Your phone browser cleared the cross-domain Google redirect session before returning here. '
                    + 'Open this site directly in Chrome or Safari (not inside WhatsApp/Snapchat), allow popups, and tap Continue with Google.'
                );
            }
        } else if (result.status === 'expired') {
            showToast('Your previous Google session expired — please sign in again.');
        } else if (result.status === 'session-needs-refresh') {
            showToast('Tap Sign In to refresh your Google session on this browser.');
        }
    } catch {
        if (authHydratingHint) {
            authHydratingHint = null;
            updateAuthUI();
        }
        // Non-fatal: subscribeAuth remains active
    } finally {
        authRestoreInProgress = false;
    }
}

function bindAuthLifecycleRecoveryHooks() {
    if (authLifecycleHooksBound) return;
    authLifecycleHooksBound = true;

    const checkOnResume = () => {
        if (document.visibilityState === 'hidden') return;
        const fb = window.ReadingNookFirebase;
        if (!fb) return;

        // If already signed in with Google, silently keep the ID token mirror warm across mobile backgrounding
        if (authProvider === 'google' && currentUser?.id) {
            if (fb.auth?.currentUser && typeof fb.auth.currentUser.getIdToken === 'function') {
                fb.auth.currentUser.getIdToken(false).catch(() => {});
            }
            return;
        }

        if (fb.auth?.currentUser) {
            authHydratingHint = null;
            activateSignedInGoogleUser(fb.auth.currentUser).then(() => {
                closeAuthModal();
            }).catch(() => {});
            return;
        }
        restorePersistedFirebaseSession(true);
    };

    document.addEventListener('visibilitychange', checkOnResume);
    window.addEventListener('online', checkOnResume);
    window.addEventListener('focus', checkOnResume);
    window.addEventListener('pageshow', event => {
        if (event.persisted || (authProvider !== 'google' && isMobileBrowser())) {
            checkOnResume();
        }
    });
}

function initFirebaseAuthListener() {
    if (firebaseAuthSubscribed) return;
    if (!window.ReadingNookFirebase || typeof window.ReadingNookFirebase.subscribeAuth !== 'function') {
        ensureFirebaseClientLoaded().catch(() => {
            if (authHydratingHint) {
                authHydratingHint = null;
                updateAuthUI();
            }
            // Will retry automatically if the user clicks Continue with Google
        });
        return;
    }
    firebaseAuthSubscribed = true;
    bindAuthLifecycleRecoveryHooks();

    window.ReadingNookFirebase.subscribeAuth(async fbUser => {
        if (!fbUser) {
            if (authProvider === 'google') {
                stopFirestoreSync();
                authProvider = null;
                currentUser = null;
                authHydratingHint = null;
                customGenres = loadGuestCustomGenres();
                updateAuthUI();
                library = loadLibrary();
                refreshAllGenrePickers();
                updateUI();
            }
            return;
        }
        authHydratingHint = null;
        await activateSignedInGoogleUser(fbUser);
    });

    // Validate persisted IndexedDB / localStorage tokens and capture any returning OAuth redirect
    restorePersistedFirebaseSession(false);
}

async function handleGoogleLogin() {
    clearAuthError();
    const googleBtn = document.getElementById('google-login-btn');
    const originalHtml = googleBtn.innerHTML;
    googleBtn.disabled = true;
    googleBtn.textContent = 'Connecting to Google...';

    try {
        // Call signInWithGoogle synchronously before any await when already loaded so mobile browsers keep the tap gesture
        const readyFb = window.ReadingNookFirebase && typeof window.ReadingNookFirebase.signInWithGoogle === 'function'
            ? window.ReadingNookFirebase
            : null;

        let signInPromise;
        if (readyFb) {
            if (readyFb.initError) {
                showAuthError(`Google Sign-In could not initialize: ${readyFb.initError}`);
                return;
            }
            signInPromise = readyFb.signInWithGoogle();
        } else {
            const fb = await ensureFirebaseClientLoaded();
            if (fb.initError) {
                showAuthError(`Google Sign-In could not initialize: ${fb.initError}`);
                return;
            }
            signInPromise = fb.signInWithGoogle();
        }

        const user = await signInPromise;
        authHydratingHint = null;
        initFirebaseAuthListener();
        if (user) {
            await activateSignedInGoogleUser(user);
        }
        closeAuthModal();
        showToast(`Signed in as ${user.displayName || user.email || 'Reader'}.`);
    } catch (err) {
        const code = err?.code || '';
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
            // On mobile Chrome & Safari, the popup tab can close milliseconds before auth.currentUser settles
            let settledUser = null;
            for (let attempt = 0; attempt < 2; attempt += 1) {
                await new Promise(resolve => setTimeout(resolve, 350));
                settledUser = window.ReadingNookFirebase?.auth?.currentUser || null;
                if (settledUser) break;
            }
            if (settledUser) {
                authHydratingHint = null;
                initFirebaseAuthListener();
                await activateSignedInGoogleUser(settledUser);
                closeAuthModal();
                showToast(`Signed in as ${settledUser.displayName || settledUser.email || 'Reader'}.`);
                return;
            }
            if (isLikelyInAppBrowser()) {
                revealMobileAuthHelp();
                showAuthError('In-app browsers block Google Sign-In popups. Tap the menu (⋮) and choose Open in Chrome or Safari.');
            } else if (isMobileBrowser()) {
                revealMobileAuthHelp();
                showAuthError(
                    'Google Sign-In closed before sending your session back to this tab. '
                    + 'If you opened this link inside another app (like WhatsApp or Snapchat), tap ⋮ -> Open in Chrome. '
                    + 'In Chrome, make sure pop-ups and third-party cookies are allowed for this site, or try full-page sign-in below.'
                );
            } else {
                clearAuthError();
            }
        } else if (code === 'auth/popup-blocked') {
            revealMobileAuthHelp();
            showAuthError(isLikelyInAppBrowser()
                ? 'Popup was blocked inside this in-app browser. Tap ⋮ -> Open in Chrome or Safari to sign in with Google.'
                : 'Popup was blocked by your browser. Allow pop-ups for this site or tap "Try full-page sign-in" below.');
        } else if (code === 'auth/unauthorized-domain') {
            showAuthError('This app URL is not yet authorized for Google Sign-In in Firebase Authentication.');
        } else if (code === 'auth/operation-not-supported-in-this-environment' || code === 'auth/web-storage-unsupported') {
            revealMobileAuthHelp();
            showAuthError('This browser blocks storage or popups for Google Sign-In. Open the page in Chrome or Safari (outside Private/Incognito mode).');
        } else if (code === 'auth/network-request-failed') {
            showAuthError('Network error while contacting Google Sign-In. Please check your connection and try again.');
        } else {
            if (isMobileBrowser()) revealMobileAuthHelp();
            const detail = code ? ` (${code})` : '';
            showAuthError(err?.message && !code
                ? err.message
                : `Could not sign in with Google right now${detail}. If you are on mobile, try opening in Chrome or Safari.`);
        }
    } finally {
        googleBtn.disabled = false;
        googleBtn.innerHTML = originalHtml;
    }
}

async function handleGoogleRedirectLogin() {
    clearAuthError();
    const redirectBtn = document.getElementById('google-redirect-btn');
    const googleBtn = document.getElementById('google-login-btn');
    if (redirectBtn) redirectBtn.disabled = true;
    if (googleBtn) googleBtn.disabled = true;

    try {
        const fb = window.ReadingNookFirebase && typeof window.ReadingNookFirebase.signInWithGoogleRedirect === 'function'
            ? window.ReadingNookFirebase
            : await ensureFirebaseClientLoaded();

        if (!fb || typeof fb.signInWithGoogleRedirect !== 'function') {
            showAuthError('Full-page Google Sign-In is unavailable right now. Please refresh and try again.');
            return;
        }
        if (fb.initError) {
            showAuthError(`Google Sign-In could not initialize: ${fb.initError}`);
            return;
        }
        await fb.signInWithGoogleRedirect();
    } catch (err) {
        const code = err?.code || '';
        const detail = code ? ` (${code})` : '';
        showAuthError(`Could not start full-page Google Sign-In${detail}. Please try opening directly in Chrome or Safari.`);
        if (redirectBtn) redirectBtn.disabled = false;
        if (googleBtn) googleBtn.disabled = false;
    }
}

function openAuthModal(mode = 'login') {
    switchAuthMode(mode);
    document.getElementById('auth-form').reset();
    clearAuthError();
    const inAppHint = document.getElementById('auth-inapp-hint');
    if (inAppHint) {
        inAppHint.classList.toggle('hidden', !isLikelyInAppBrowser());
    }
    const redirectBtn = document.getElementById('google-redirect-btn');
    if (redirectBtn) {
        redirectBtn.disabled = false;
        redirectBtn.classList.toggle('hidden', !isMobileBrowser());
    }
    document.getElementById('auth-overlay').classList.add('is-open');
    const focusTarget = mode === 'register'
        ? document.getElementById('auth-name')
        : document.getElementById('auth-email');
    if (!isMobileBrowser()) {
        focusTarget.focus();
    }
}

function closeAuthModal() {
    document.getElementById('auth-overlay').classList.remove('is-open');
    clearAuthError();
}

function switchAuthMode(mode) {
    authMode = mode === 'register' ? 'register' : 'login';
    const isRegister = authMode === 'register';

    document.getElementById('auth-tab-login').classList.toggle('active', !isRegister);
    document.getElementById('auth-tab-login').setAttribute('aria-selected', String(!isRegister));
    document.getElementById('auth-tab-register').classList.toggle('active', isRegister);
    document.getElementById('auth-tab-register').setAttribute('aria-selected', String(isRegister));

    document.getElementById('auth-modal-title').textContent = isRegister ? 'Create your nook' : 'Welcome back';
    document.getElementById('auth-modal-subtitle').textContent = isRegister
        ? 'Save your shelves with Google or set up an email login.'
        : 'Keep your shelves, ratings, and reading goals with you everywhere.';

    const nameGroup = document.getElementById('auth-name-group');
    const nameInput = document.getElementById('auth-name');
    nameGroup.classList.toggle('hidden', !isRegister);
    nameInput.required = isRegister;

    const passInput = document.getElementById('auth-password');
    passInput.autocomplete = isRegister ? 'new-password' : 'current-password';

    document.getElementById('auth-submit-btn').textContent = isRegister ? 'Create Account' : 'Sign In';
    clearAuthError();
}

function showAuthError(message) {
    const errEl = document.getElementById('auth-error');
    errEl.textContent = message;
    errEl.classList.remove('hidden');
}

function clearAuthError() {
    const errEl = document.getElementById('auth-error');
    errEl.textContent = '';
    errEl.classList.add('hidden');
}

function clearClientSession() {
    stopFirestoreSync();
    authToken = null;
    authProvider = null;
    currentUser = null;
    customGenres = loadGuestCustomGenres();
    quotes = loadGuestQuotes();
    activityLog = loadGuestActivityLog();
    updateAuthUI();
    library = loadLibrary();
    refreshAllGenrePickers();
    updateQuoteVaultBadge();
    updateUI();
}

async function handleAuthSubmit(event) {
    event.preventDefault();
    clearAuthError();

    const submitBtn = document.getElementById('auth-submit-btn');
    const name = document.getElementById('auth-name').value.trim();
    const email = document.getElementById('auth-email').value.trim();
    const password = document.getElementById('auth-password').value;

    const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
    const payload = authMode === 'register'
        ? { name, email, password, avatarId: guestProfile.avatarId, yearlyGoal: guestProfile.yearlyGoal, customGenres, initialBooks: library }
        : { email, password };

    submitBtn.disabled = true;
    submitBtn.textContent = authMode === 'register' ? 'Creating...' : 'Signing in...';

    try {
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json().catch(() => ({}));

        if (!res.ok) {
            showAuthError(data.error || 'Authentication failed. Please try again.');
            return;
        }

        const guestQuotesBeforeLogin = authProvider === null ? loadGuestQuotes() : [];
        const guestActivityBeforeLogin = authProvider === null ? loadGuestActivityLog() : {};
        stopFirestoreSync();
        authProvider = 'email';
        authToken = data.token;
        currentUser = data.user;
        customGenres = normalizeCustomGenresList(data.user?.customGenres);
        library = Array.isArray(data.books) ? data.books : [];
        await Promise.all([
            loadEmailQuotes(authMode === 'register' ? guestQuotesBeforeLogin : []),
            loadEmailActivityLog(authMode === 'register' ? guestActivityBeforeLogin : null)
        ]);

        closeAuthModal();
        updateAuthUI();
        refreshAllGenrePickers();
        updateQuoteVaultBadge();
        updateUI();
        showToast(authMode === 'register'
            ? `Welcome to your reading nook, ${currentUser.name}.`
            : `Welcome back, ${currentUser.name}.`);
    } catch {
        showAuthError('Network error. Please try again.');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = authMode === 'register' ? 'Create Account' : 'Sign In';
    }
}

async function handleLogout() {
    if (authProvider === 'google' && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.signOutGoogle();
        } catch {
            // Fall through to local cleanup
        }
        clearClientSession();
        showToast('Signed out.');
        return;
    }

    if (authToken) {
        try {
            await fetch('/api/auth/logout', {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
        } catch {
            // Proceed with local sign-out even if server request fails
        }
    }
    clearClientSession();
    showToast('Signed out.');
}

/* ==========================================================================
   Rendering & Sorting
   ========================================================================== */
function getSortedFilteredBooks() {
    const query = document.getElementById('search-bar').value.trim().toLowerCase();
    const sortBy = document.getElementById('sort-by').value;

    const filtered = library.filter(book => {
        const format = getBookFormat(book);
        if (activeFormatFilter !== 'all' && format !== activeFormatFilter) {
            return false;
        }
        if (activeGenreFilter && !(book.genres || []).includes(activeGenreFilter)) {
            return false;
        }
        if (!query) return true;
        const formatLabel = getFormatMeta(format).label;
        const haystack = [
            book.title || '',
            book.author || '',
            formatLabel,
            book.releaseStatus || '',
            ...(book.genres || []),
            ...(book.tropes || []),
            book.note || ''
        ].join(' ').toLowerCase();
        return haystack.includes(query);
    });

    return filtered.sort((a, b) => {
        if (sortBy === 'title') {
            return (a.title || '').localeCompare(b.title || '');
        }
        if (sortBy === 'rating') {
            return (b.rating || 0) - (a.rating || 0) || b.id - a.id;
        }
        if (sortBy === 'progress') {
            return (b.progressCurrent || 0) - (a.progressCurrent || 0) || b.id - a.id;
        }
        return b.id - a.id;
    });
}

function buildBookCoverHtml(book, mainColor) {
    const initial = escapeHtml((book.title || '?').trim().charAt(0).toUpperCase());
    const fallbackHtml = `<div class="paperback-cover" style="background: ${mainColor}"><span class="paperback-initial">${initial}</span></div>`;
    const safeCover = sanitizeSafeUrl(book.cover);

    if (safeCover) {
        return `
            <button type="button" class="cover-frame cover-frame-editable" style="background: ${mainColor}" onclick="openCoverPicker(${book.id})" title="Change cover for ${escapeHtml(book.title)}" aria-label="Change cover for ${escapeHtml(book.title)}">
                <img
                    src="${escapeHtml(safeCover)}"
                    alt="Cover for ${escapeHtml(book.title)}"
                    class="book-cover"
                    loading="lazy"
                    decoding="async"
                    referrerpolicy="no-referrer"
                    data-initial="${initial}"
                    data-color="${escapeHtml(mainColor)}"
                    onerror="handleCoverError(this)"
                >
                <span class="cover-edit-hint">Change</span>
            </button>
        `;
    }

    return `
        <button type="button" class="cover-frame cover-frame-btn" onclick="refetchBookCover(${book.id}, this)" title="Find or upload cover for ${escapeHtml(book.title)}" aria-label="Find or upload cover for ${escapeHtml(book.title)}">
            ${fallbackHtml}
            <span class="cover-fetch-hint">Find cover</span>
        </button>
    `;
}

function handleCoverError(imgEl) {
    const initial = imgEl.dataset.initial || '?';
    const color = imgEl.dataset.color || '#EAE1E6';
    const div = document.createElement('div');
    div.className = 'paperback-cover';
    div.style.background = color;
    const span = document.createElement('span');
    span.className = 'paperback-initial';
    span.textContent = initial;
    div.appendChild(span);
    imgEl.replaceWith(div);
}

function buildBookActionsHtml(book) {
    const buttons = [];
    const format = getBookFormat(book);

    if (book.status === 'tbr') {
        buttons.push(`<button type="button" class="card-btn card-btn-primary" onclick="moveStatus(${book.id}, 'reading')">Start Reading</button>`);
    } else if (book.status === 'reading') {
        buttons.push(`<button type="button" class="card-btn card-btn-primary" onclick="openReadingMode(${book.id})" title="Enter Serene Reading Mode">Read</button>`);
        buttons.push(`<button type="button" class="card-btn" onclick="moveStatus(${book.id}, 'read')">Finish &amp; Rate</button>`);
        buttons.push(`<button type="button" class="card-btn" onclick="moveStatus(${book.id}, 'dnf')">Graveyard</button>`);
        buttons.push(`<button type="button" class="card-btn" onclick="moveStatus(${book.id}, 'tbr')">Back to TBR</button>`);
    } else if (book.status === 'read') {
        buttons.push(`<button type="button" class="card-btn" onclick="openRatingModal(${book.id})">Edit Rating</button>`);
        buttons.push(`<button type="button" class="card-btn" onclick="moveStatus(${book.id}, 'reading')">Re-read</button>`);
    } else if (book.status === 'dnf') {
        buttons.push(`<button type="button" class="card-btn card-btn-primary" onclick="moveStatus(${book.id}, 'reading')">Try Again</button>`);
        buttons.push(`<button type="button" class="card-btn" onclick="moveStatus(${book.id}, 'tbr')">Back to TBR</button>`);
    }

    if (format !== 'novel' && (book.status === 'reading' || book.status === 'tbr') && (book.releaseStatus === 'ongoing' || book.releaseStatus === 'hiatus')) {
        const isHiatus = book.releaseStatus === 'hiatus';
        buttons.push(`<button type="button" class="card-btn card-btn-hiatus ${isHiatus ? 'is-hiatus' : ''}" onclick="toggleBookHiatus(${book.id})" title="${isHiatus ? 'Resume ongoing schedule' : 'Mark this title as on hiatus'}">${isHiatus ? 'Resume' : 'Hiatus'}</button>`);
    }

    buttons.push(`
        <button type="button" class="card-btn card-btn-icon" onclick="openEditModal(${book.id})" aria-label="Edit details for ${escapeHtml(book.title)}" title="Edit format, series &amp; genres">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M13.8 4.2a1.7 1.7 0 0 1 2.4 2.4L7.7 15.1 4.2 16l.9-3.5 8.7-8.3Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </button>
    `);

    if (format === 'novel') {
        const safeShopUrl = sanitizeSafeUrl(book.shopUrl) || getDefaultBookLink(book.title || '', book.author || '', format);
        buttons.push(`
            <a href="${escapeHtml(safeShopUrl)}" target="_blank" rel="noopener noreferrer" class="card-btn card-btn-icon" aria-label="Open reading link for ${escapeHtml(book.title)}" title="Open reading / info link">
                <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                    <path d="M11.5 4.5H15.5V8.5M15.2 4.8L9.5 10.5M8 5.5H5.5C4.67 5.5 4 6.17 4 7V14.5C4 15.33 4.67 16 5.5 16H13C13.83 16 14.5 15.33 14.5 14.5V12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
            </a>
        `);
    }

    buttons.push(`
        <button type="button" class="card-btn card-btn-icon card-btn-remove" onclick="requestDeleteBook(${book.id})" aria-label="Remove ${escapeHtml(book.title)}" title="Remove title">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4.5 6H15.5M8 6V4.5C8 4.22 8.22 4 8.5 4H11.5C11.78 4 12 4.22 12 4.5V6M6 6L6.7 15.1C6.75 15.61 7.18 16 7.7 16H12.3C12.82 16 13.25 15.61 13.3 15.1L14 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </button>
    `);

    return buttons.join('');
}

function buildBookProgressHtml(book) {
    const format = getBookFormat(book);
    const mode = getProgressMode(book);
    if (mode === 'none') return '';

    const isSerialized = format !== 'novel';
    const current = Math.max(0, Math.floor(Number(book.progressCurrent) || 0));
    const total = Math.max(0, Math.floor(Number(book.progressTotal) || 0));
    const shouldShow = isSerialized || book.status === 'reading' || current > 0;
    if (!shouldShow) return '';

    const isPart = mode === 'part';
    let progressText;
    if (current > 0) {
        progressText = isPart
            ? (total > 0 ? `Part ${current} of ${total}` : `Part ${current}`)
            : (total > 0 ? `Ch. ${current} / ${total}` : `Ch. ${current}`);
    } else {
        progressText = isPart ? 'Part 0' : 'Ch. 0';
    }

    const pct = total > 0 && current > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
    const barHtml = total > 0 && current > 0
        ? `<span class="progress-mini-track" aria-hidden="true"><span class="progress-mini-fill" style="width: ${pct}%"></span></span>`
        : '';

    const canStep = isSerialized || book.status === 'reading';
    const minusBtnHtml = canStep && current > 0
        ? `<button type="button" class="progress-step-btn progress-step-minus" onclick="stepBookProgress(${book.id}, -1)" aria-label="Previous ${isPart ? 'part' : 'chapter'} for ${escapeHtml(book.title)}" title="Previous ${isPart ? 'part' : 'chapter'}">−</button>`
        : '';
    const plusBtnHtml = canStep
        ? `<button type="button" class="progress-step-btn" onclick="stepBookProgress(${book.id}, 1)" aria-label="Next ${isPart ? 'part' : 'chapter'} for ${escapeHtml(book.title)}" title="Mark next ${isPart ? 'part' : 'chapter'} read">+1</button>`
        : '';

    let linkClusterHtml = '';
    if (isSerialized) {
        const linkInfo = formatReadingLinkDisplay(book);
        const linkLabel = linkInfo.isCustom ? linkInfo.hostLabel : `Find on ${linkInfo.hostLabel}`;
        const addLinkBtnHtml = !linkInfo.isCustom
            ? `<button type="button" class="book-set-link-btn" onclick="openProgressPrompt(${book.id}, { focusLink: true })" title="Paste your reading link for ${escapeHtml(book.title)}">+ Add link</button>`
            : '';
        linkClusterHtml = `
            <span class="book-tracker-divider" aria-hidden="true"></span>
            <div class="book-link-cluster">
                <a href="${escapeHtml(linkInfo.href)}" target="_blank" rel="noopener noreferrer" class="book-read-link ${linkInfo.isCustom ? 'is-custom' : ''}" title="${escapeHtml(linkInfo.href)}">
                    <span class="book-read-link-host">${escapeHtml(linkLabel)}</span>
                    <span class="book-read-link-arrow" aria-hidden="true">↗</span>
                </a>
                ${addLinkBtnHtml}
            </div>
        `;
    }

    return `
        <div class="book-progress-row ${isSerialized ? 'is-serialized-tracker' : ''}">
            <div class="book-chapter-cluster">
                ${minusBtnHtml}
                <button type="button" class="book-progress-trigger mono-num" onclick="openProgressPrompt(${book.id})" title="Edit ${isPart ? 'series part' : 'chapter & reading link'}">
                    <span>${progressText}</span>
                    ${barHtml}
                </button>
                ${plusBtnHtml}
            </div>
            ${linkClusterHtml}
        </div>
    `;
}

function renderBookCard(book) {
    const format = getBookFormat(book);
    const formatMeta = getFormatMeta(format);
    const formatDisplay = format === 'novel' && book.isSeries ? 'Novel Series' : formatMeta.label;
    const allGenres = Array.isArray(book.genres) && book.genres.length ? book.genres : ['Fantasy'];
    const primaryGenre = allGenres[0];
    const mainColor = getGenreColor(primaryGenre);
    const isGenresExpanded = expandedGenreBookIds.has(book.id);
    const visibleGenres = isGenresExpanded ? allGenres : allGenres.slice(0, 2);
    const hiddenGenreCount = allGenres.length - visibleGenres.length;
    const genreNamesText = visibleGenres.map(g => escapeHtml(g)).join('<span class="meta-sep" aria-hidden="true">·</span>');
    const genreToggleHtml = hiddenGenreCount > 0
        ? `<button type="button" class="genre-more-btn" onclick="toggleBookCardGenres(${book.id})">+${hiddenGenreCount} more</button>`
        : (isGenresExpanded && allGenres.length > 2
            ? `<button type="button" class="genre-more-btn" onclick="toggleBookCardGenres(${book.id})">Show less</button>`
            : '');
    const genresLineHtml = `
        <div class="book-genres-line">
            <span class="genre-inline-swatch" style="background: ${mainColor}" aria-hidden="true"></span>
            <span class="book-genres-text">${genreNamesText}</span>
            ${genreToggleHtml}
        </div>
    `;

    const updateDays = format !== 'novel' && book.releaseStatus === 'ongoing'
        ? normalizeUpdateDays(book.updateDays)
        : [];
    const todayCode = getTodayWeekdayCode();
    const updatesToday = updateDays.includes(todayCode);
    const updateDaysHtml = updateDays.length
        ? `<span class="meta-sep" aria-hidden="true">·</span><span class="book-update-day ${updatesToday ? 'is-today' : ''}">${updatesToday ? 'Updates today' : `Updates ${escapeHtml(formatUpdateDaysShort(updateDays))}`}</span>`
        : '';

    const releaseHtml = format !== 'novel' && book.releaseStatus === 'ongoing'
        ? `<span class="meta-sep" aria-hidden="true">·</span><span class="book-release-state">Ongoing</span>${updateDaysHtml}`
        : format !== 'novel' && book.releaseStatus === 'hiatus'
            ? `<span class="meta-sep" aria-hidden="true">·</span><span class="book-release-state is-hiatus">Hiatus</span>`
            : '';

    const ratingVal = normalizeHalfStar(book.rating);
    const ratingStarType = ratingVal > 0 && !Number.isInteger(ratingVal) ? 'half' : 'full';
    const ratingHtml = book.status === 'read' && ratingVal > 0
        ? `<span class="meta-sep" aria-hidden="true">·</span><button type="button" class="rating-inline-btn" onclick="openRatingModal(${book.id})">${buildStarSvgHtml(ratingStarType, 'inline-star-svg')}${formatRatingNumber(ratingVal)}/5 ${escapeHtml(RATING_LABELS[ratingVal] || '')}</button>`
        : '';

    const progressHtml = buildBookProgressHtml(book);

    const extraParts = [];
    const startedLabel = formatIsoDateShort(book.startedDate);
    const finishedLabel = formatIsoDateShort(book.finishedDate);
    const durationLabel = computeReadingDurationLabel(book.startedDate, book.finishedDate);
    if (book.status === 'read' && finishedLabel) {
        extraParts.push(`Finished ${finishedLabel}`);
    } else if (startedLabel) {
        extraParts.push(`Started ${startedLabel}`);
    }
    if (durationLabel && book.status === 'read') {
        extraParts.push(durationLabel);
    }
    if (Number(book.rereadCount) > 0) {
        extraParts.push(`Re-read ×${Math.floor(Number(book.rereadCount))}`);
    }
    const extraDatesHtml = extraParts.length
        ? `<div class="book-extra-meta">
            ${extraParts.map(p => `<span>${escapeHtml(p)}</span>`).join('<span class="meta-sep" aria-hidden="true">·</span>')}
        </div>`
        : '';

    const tropesHtml = Array.isArray(book.tropes) && book.tropes.length
        ? `<div class="book-extra-meta"><span class="book-tropes-label">Tropes:</span><span>${book.tropes.map(escapeHtml).join(' · ')}</span></div>`
        : '';

    const hiatusNoteHtml = format !== 'novel' && book.releaseStatus === 'hiatus' && book.hiatusNote
        ? `<p class="book-hiatus-note">Hiatus: ${escapeHtml(book.hiatusNote)}</p>`
        : '';

    const noteHtml = book.note
        ? `<p class="book-note">"${escapeHtml(book.note)}"</p>`
        : '';

    return `
        <article class="book-card">
            ${buildBookCoverHtml(book, mainColor)}
            <div class="book-info">
                <h3 class="book-title">${escapeHtml(book.title)}</h3>
                <div class="book-meta">
                    <span class="book-format-label">${escapeHtml(formatDisplay)}</span>
                    <span class="meta-sep" aria-hidden="true">·</span>
                    <span class="book-author">${escapeHtml(book.author || 'Unknown Author')}</span>
                    ${releaseHtml}
                    ${ratingHtml}
                </div>
                ${genresLineHtml}
                ${progressHtml}
                ${extraDatesHtml}
                ${tropesHtml}
                ${hiatusNoteHtml}
                ${noteHtml}
            </div>
            <div class="book-actions">
                ${buildBookActionsHtml(book)}
            </div>
        </article>
    `;
}

function syncReadViewButtons() {
    const cardsBtn = document.getElementById('read-view-cards');
    const spinesBtn = document.getElementById('read-view-spines');
    const isSpines = readShelfView === 'spines';
    if (cardsBtn) {
        cardsBtn.classList.toggle('active', !isSpines);
        cardsBtn.setAttribute('aria-pressed', String(!isSpines));
    }
    if (spinesBtn) {
        spinesBtn.classList.toggle('active', isSpines);
        spinesBtn.setAttribute('aria-pressed', String(isSpines));
    }
}

function setReadShelfView(mode) {
    readShelfView = mode === 'spines' ? 'spines' : 'cards';
    localStorage.setItem(READ_VIEW_KEY, readShelfView);
    shelfVisibleLimits.read = getDefaultShelfPageSize('read');
    syncReadViewButtons();
    updateUI();
}

function hashStringToIndex(str, modulo) {
    let hash = 0;
    const text = String(str || '');
    for (let i = 0; i < text.length; i++) {
        hash = ((hash << 5) - hash) + text.charCodeAt(i);
        hash |= 0;
    }
    return Math.abs(hash) % modulo;
}

function renderBookshelfSpines(books) {
    const rowSize = 14;
    const rows = [];
    for (let i = 0; i < books.length; i += rowSize) {
        rows.push(books.slice(i, i + rowSize));
    }

    const rowsHtml = rows.map(rowBooks => {
        const spinesHtml = rowBooks.map(book => {
            const palette = SPINE_PALETTES[hashStringToIndex(`${book.title}${book.author}`, SPINE_PALETTES.length)];
            const titleLen = (book.title || '').length;
            const widthPx = Math.min(54, Math.max(36, 36 + (titleLen % 16)));
            const heightPx = Math.min(208, Math.max(166, 170 + (hashStringToIndex(book.id, 38))));
            const ratingVal = normalizeHalfStar(book.rating);
            const ratingMark = ratingVal > 0 ? `★${formatRatingNumber(ratingVal)}` : '';
            const rereadMark = Number(book.rereadCount) > 0 ? `×${Math.floor(Number(book.rereadCount))}` : '';
            const tooltip = `${book.title} — ${book.author || 'Unknown Author'}${ratingVal > 0 ? ` (${formatRatingNumber(ratingVal)}/5)` : ''}`;

            return `<button
                type="button"
                class="book-spine"
                style="--spine-bg: ${palette.bg}; --spine-ink: ${palette.ink}; width: ${widthPx}px; height: ${heightPx}px;"
                onclick="openEditModal(${book.id})"
                title="${escapeHtml(tooltip)}"
                aria-label="${escapeHtml(tooltip)}"
            >
                <span class="spine-title">${escapeHtml(book.title)}</span>
                <span class="spine-footer">
                    ${ratingMark ? `<span>${escapeHtml(ratingMark)}</span>` : ''}
                    ${rereadMark ? `<span>${escapeHtml(rereadMark)}</span>` : ''}
                </span>
            </button>`;
        }).join('');

        return `<div class="bookshelf-row-wrap">
            <div class="bookshelf-row">${spinesHtml}</div>
            <div class="bookshelf-plank" aria-hidden="true"></div>
        </div>`;
    }).join('');

    return `<div class="bookshelf-case">
        ${rowsHtml}
        <p class="bookshelf-caption">Click any spine to inspect details, journal notes, or cast &amp; lore.</p>
    </div>`;
}

const SHELF_PAGE_SIZE = 24;
const SHELF_SPINES_PAGE_SIZE = 56;
const shelfVisibleLimits = {
    reading: SHELF_PAGE_SIZE,
    tbr: SHELF_PAGE_SIZE,
    read: SHELF_PAGE_SIZE,
    dnf: SHELF_PAGE_SIZE
};
let lastShelfFilterSignature = '';

function getDefaultShelfPageSize(shelf) {
    return shelf === 'read' && readShelfView === 'spines'
        ? SHELF_SPINES_PAGE_SIZE
        : SHELF_PAGE_SIZE;
}

function getShelfVisibleLimit(shelf) {
    const base = getDefaultShelfPageSize(shelf);
    const current = shelfVisibleLimits[shelf];
    return typeof current === 'number' && current >= base ? current : base;
}

function resetShelfVisibleLimits() {
    shelfVisibleLimits.reading = getDefaultShelfPageSize('reading');
    shelfVisibleLimits.tbr = getDefaultShelfPageSize('tbr');
    shelfVisibleLimits.read = getDefaultShelfPageSize('read');
    shelfVisibleLimits.dnf = getDefaultShelfPageSize('dnf');
}

function showMoreShelfItems(shelf, mode = 'step') {
    if (!Object.prototype.hasOwnProperty.call(shelfVisibleLimits, shelf)) return;
    const step = getDefaultShelfPageSize(shelf);
    if (mode === 'all') {
        shelfVisibleLimits[shelf] = Number.MAX_SAFE_INTEGER;
    } else {
        shelfVisibleLimits[shelf] = getShelfVisibleLimit(shelf) + step;
    }
    updateUI();
}

function collapseShelfItems(shelf) {
    if (!Object.prototype.hasOwnProperty.call(shelfVisibleLimits, shelf)) return;
    shelfVisibleLimits[shelf] = getDefaultShelfPageSize(shelf);
    updateUI();
    const section = document.getElementById(`section-${shelf}`);
    if (section) {
        const rect = section.getBoundingClientRect();
        if (rect.top < 0) {
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }
}

function buildShelfPaginationHtml(shelf, shownCount, totalCount) {
    const baseSize = getDefaultShelfPageSize(shelf);
    if (totalCount <= baseSize) return '';

    const remaining = totalCount - shownCount;
    const nextBatch = Math.min(baseSize, remaining);
    const buttons = [];

    if (remaining > 0) {
        buttons.push(
            `<button type="button" class="btn-secondary btn-compact" onclick="showMoreShelfItems('${shelf}', 'step')">Show ${nextBatch} more</button>`
        );
        if (remaining > baseSize) {
            buttons.push(
                `<button type="button" class="btn-subtle btn-compact" onclick="showMoreShelfItems('${shelf}', 'all')">Show all (${totalCount})</button>`
            );
        }
    }

    if (shownCount > baseSize) {
        buttons.push(
            `<button type="button" class="btn-subtle btn-compact" onclick="collapseShelfItems('${shelf}')">Show fewer</button>`
        );
    }

    return `
        <div class="shelf-pagination-bar">
            <span class="shelf-pagination-meta mono-num">Showing ${shownCount} of ${totalCount}</span>
            <div class="shelf-pagination-actions">
                ${buttons.join('')}
            </div>
        </div>
    `;
}

function updateUI({ persist = false } = {}) {
    if (persist) {
        saveLibrary();
    }

    const searchVal = (document.getElementById('search-input')?.value || '').trim().toLowerCase();
    const sortVal = document.getElementById('sort-select')?.value || '';
    const filterSignature = `${searchVal}||${activeFormatFilter}||${activeGenreFilter || ''}||${sortVal}`;
    if (filterSignature !== lastShelfFilterSignature) {
        lastShelfFilterSignature = filterSignature;
        resetShelfVisibleLimits();
    }

    const books = getSortedFilteredBooks();
    const buckets = { reading: [], tbr: [], read: [], dnf: [] };

    books.forEach(book => {
        if (buckets[book.status]) {
            buckets[book.status].push(book);
        }
    });

    const emptyCopy = {
        tbr: 'Your want-to-read library is empty. Add a novel, manhwa, or manhua on the left.',
        reading: 'Nothing on the nightstand yet. Start a title from your TBR.',
        read: 'No finished titles here yet.',
        dnf: 'No titles left in between.'
    };

    Object.entries(buckets).forEach(([shelf, items]) => {
        const container = document.getElementById(`${shelf}-content`);
        const countEl = document.getElementById(`count-${shelf}`);
        countEl.textContent = items.length;
        if (!items.length) {
            container.innerHTML = `<p class="empty-shelf-note">${emptyCopy[shelf]}</p>`;
            return;
        }

        const limit = getShelfVisibleLimit(shelf);
        const visibleItems = items.slice(0, limit);
        const paginationHtml = buildShelfPaginationHtml(shelf, visibleItems.length, items.length);

        if (shelf === 'read' && readShelfView === 'spines') {
            container.innerHTML = `${renderBookshelfSpines(visibleItems)}${paginationHtml}`;
        } else {
            container.innerHTML = `${visibleItems.map(renderBookCard).join('')}${paginationHtml}`;
        }
    });

    // Global Stats (always reflect full library, not temporary search)
    const readBooks = library.filter(b => b.status === 'read');
    const readingCount = library.filter(b => b.status === 'reading').length;
    const tbrCount = library.filter(b => b.status === 'tbr').length;
    const totalRead = readBooks.length;
    const ratedBooks = readBooks.filter(b => b.rating > 0);
    const avgVibe = ratedBooks.length
        ? (ratedBooks.reduce((sum, b) => sum + b.rating, 0) / ratedBooks.length).toFixed(1)
        : '—';
    const pct = library.length ? Math.round((totalRead / library.length) * 100) : 0;

    document.getElementById('stat-reading').textContent = readingCount;
    document.getElementById('stat-tbr').textContent = tbrCount;
    document.getElementById('stat-total').textContent = totalRead;
    document.getElementById('stat-avg').textContent = avgVibe;

    document.getElementById('progress-label').textContent = `${totalRead} of ${library.length} ${library.length === 1 ? 'title' : 'titles'} finished`;
    document.getElementById('progress-pct').textContent = `${pct}%`;
    document.getElementById('progress-bar').style.width = `${pct}%`;
    document.getElementById('progress-track').setAttribute('aria-valuenow', String(pct));

    // Yearly Reading Goal Circular Progress Ring
    const yearlyGoal = getYearlyGoal();
    const goalRatio = Math.min(1, totalRead / yearlyGoal);
    const goalPct = Math.round((totalRead / yearlyGoal) * 100);
    const goalReached = totalRead >= yearlyGoal;
    const year = new Date().getFullYear();

    const ringBtn = document.getElementById('goal-ring-btn');
    const ringProgress = document.getElementById('goal-ring-progress');
    const ringPctEl = document.getElementById('goal-ring-pct');
    const ringCountEl = document.getElementById('goal-ring-count');
    const ringLabelEl = document.getElementById('goal-ring-label');

    if (ringProgress && ringBtn) {
        const dashOffset = GOAL_RING_CIRCUMFERENCE * (1 - goalRatio);
        ringProgress.style.strokeDasharray = String(GOAL_RING_CIRCUMFERENCE.toFixed(3));
        ringProgress.style.strokeDashoffset = String(dashOffset.toFixed(3));
        ringBtn.classList.toggle('is-complete', goalReached);
        ringBtn.setAttribute(
            'aria-label',
            `${year} reading goal: ${totalRead} of ${yearlyGoal} titles (${goalPct}%). Click to edit.`
        );
        ringPctEl.textContent = `${Math.min(goalPct, 999)}%`;
        ringCountEl.textContent = `${totalRead} / ${yearlyGoal}`;
        ringLabelEl.textContent = goalReached ? `${year} Goal met · Edit` : `${year} Goal · Edit`;
    }

    // Empty library welcome banner
    document.getElementById('empty-library-banner').classList.toggle('hidden', library.length > 0);

    // Active format / genre filter summary
    const filterSummary = document.getElementById('active-filter-summary');
    const activeParts = [];
    if (activeFormatFilter !== 'all') {
        activeParts.push(getFormatMeta(activeFormatFilter).plural);
    }
    if (activeGenreFilter) {
        activeParts.push(activeGenreFilter);
    }
    if (activeParts.length) {
        filterSummary.classList.remove('hidden');
        filterSummary.innerHTML = `Showing <strong>${escapeHtml(activeParts.join(' · '))}</strong> <button type="button" class="text-action" onclick="clearAllFilters()">Clear</button>`;
    } else {
        filterSummary.classList.add('hidden');
        filterSummary.innerHTML = '';
    }

    renderGenreLegend();
    renderReleaseSchedule();
    renderHeaderStreak();
    renderInsightsSummary();
    if (insightsExpanded) {
        renderFormatDistributionChart();
        renderActivityHeatmap();
    }

    if (document.getElementById('quotes-overlay')?.classList.contains('is-open')) {
        populateQuoteBookSelects();
    }
    if (document.getElementById('wrapped-overlay')?.classList.contains('is-open')) {
        renderWrappedPreview();
    }

    if (readingModeOpen) {
        populateReadingModeSwitcher();
        renderReadingModeBook();
    }
}

function toggleFormatFilterFromChart(formatKey) {
    const next = formatKey === 'all' || activeFormatFilter === formatKey ? 'all' : formatKey;
    activeFormatFilter = next;
    const formatSelect = document.getElementById('format-filter');
    if (formatSelect) formatSelect.value = next;
    updateUI();
}

let formatChartScope = 'year'; // 'year' | 'all'
let formatChartType = 'bar';   // 'bar' | 'donut'

function setFormatChartScope(nextScope) {
    formatChartScope = nextScope === 'all' ? 'all' : 'year';
    renderFormatDistributionChart();
}

function setFormatChartType(nextType) {
    formatChartType = nextType === 'donut' ? 'donut' : 'bar';
    renderFormatDistributionChart();
}

function getFallbackBookCompletionYear(book, currentYear) {
    const iso = normalizeIsoDateInput(book?.finishedDate);
    if (iso) return Number(iso.slice(0, 4));
    const candidates = [book?.finishedAt, book?.updatedAt, book?.createdAt];
    for (const raw of candidates) {
        if (typeof raw === 'number' && Number.isFinite(raw) && raw > 946684800000) {
            return new Date(raw).getFullYear();
        }
        if (typeof raw === 'string' && raw.trim()) {
            const parsed = Date.parse(raw);
            if (Number.isFinite(parsed)) return new Date(parsed).getFullYear();
        }
    }
    return currentYear;
}

function renderFormatDistributionChart() {
    const container = document.getElementById('format-distribution-root');
    if (!container) return;
    if (window.ReadingNookFormatChart?.render) {
        window.ReadingNookFormatChart.render(container, {
            books: library,
            activeFormat: activeFormatFilter,
            isDark: isDarkThemeActive(),
            onSelectFormat: toggleFormatFilterFromChart,
        });
        return;
    }

    // Zero-build SVG/HTML fallback with full feature parity (for static GitHub Pages)
    const year = new Date().getFullYear();
    const isDark = isDarkThemeActive();
    const formatConfig = [
        { key: 'novel', label: 'Novels', light: '#C97890', dark: '#E49CB2' },
        { key: 'manhwa', label: 'Manhwa', light: '#6E8FC4', dark: '#8FB0E4' },
        { key: 'manhua', label: 'Manhua', light: '#997CC2', dark: '#B99CE0' },
        { key: 'manga', label: 'Manga', light: '#D28C68', dark: '#E6A887' },
        { key: 'webnovel', label: 'Webnovels', light: '#5F9A8B', dark: '#82BBA9' },
        { key: 'light-novel', label: 'Light Novels', light: '#C69D59', dark: '#DFB977' },
    ];

    const safeBooks = Array.isArray(library) ? library : [];
    const sourceBooks = formatChartScope === 'year'
        ? safeBooks.filter(b => b.status === 'read' && getFallbackBookCompletionYear(b, year) === year)
        : safeBooks;

    const counts = {};
    sourceBooks.forEach(b => {
        const fmt = getBookFormat(b);
        counts[fmt] = (counts[fmt] || 0) + 1;
    });

    const total = sourceBooks.length;
    const rows = formatConfig
        .map(cfg => {
            const count = counts[cfg.key] || 0;
            return {
                key: cfg.key,
                label: cfg.label,
                count,
                pct: total ? Math.round((count / total) * 100) : 0,
                color: isDark ? cfg.dark : cfg.light,
            };
        })
        .filter(r => r.count > 0)
        .sort((a, b) => b.count - a.count);

    const activeFormatsCount = rows.length;
    const titleText = formatChartScope === 'year' ? `${year} reading mix` : 'Library format mix';
    const subtitleText = total > 0
        ? (formatChartScope === 'year'
            ? `${total} ${total === 1 ? 'title' : 'titles'} finished across ${activeFormatsCount} ${activeFormatsCount === 1 ? 'format' : 'formats'} in ${year}`
            : `${total} ${total === 1 ? 'title' : 'titles'} shelved across ${activeFormatsCount} ${activeFormatsCount === 1 ? 'format' : 'formats'}`)
        : (formatChartScope === 'year'
            ? `No finished titles recorded in ${year} yet`
            : 'Your shelf is empty right now');

    const headerHtml = `
        <div class="fc-header">
            <div class="fc-heading-group">
                <h2 class="fc-title">${escapeHtml(titleText)}</h2>
                <p class="fc-subtitle">${escapeHtml(subtitleText)}</p>
            </div>
            <div class="fc-controls">
                <div class="fc-segmented" role="group" aria-label="Timeframe">
                    <button type="button" class="fc-seg-btn ${formatChartScope === 'year' ? 'active' : ''}" onclick="setFormatChartScope('year')">Read in ${year}</button>
                    <button type="button" class="fc-seg-btn ${formatChartScope === 'all' ? 'active' : ''}" onclick="setFormatChartScope('all')">All Shelves</button>
                </div>
                <div class="fc-segmented" role="group" aria-label="Chart style">
                    <button type="button" class="fc-seg-btn ${formatChartType === 'bar' ? 'active' : ''}" onclick="setFormatChartType('bar')">Bars</button>
                    <button type="button" class="fc-seg-btn ${formatChartType === 'donut' ? 'active' : ''}" onclick="setFormatChartType('donut')">Donut</button>
                </div>
            </div>
        </div>
    `;

    if (!total) {
        const emptyCopy = formatChartScope === 'year'
            ? `Finish and rate a novel, manhwa, manhua, or manga to see your ${year} reading breakdown here.`
            : 'Add a few titles to your shelf to visualize your format distribution.';
        const previewBtn = formatChartScope === 'year' && safeBooks.length > 0
            ? `<button type="button" class="btn-secondary btn-compact" onclick="setFormatChartScope('all')">Preview all shelves (${safeBooks.length})</button>`
            : '';
        container.innerHTML = `<div class="panel format-chart-panel">
            ${headerHtml}
            <div class="fc-empty">
                <p class="fc-empty-copy">${escapeHtml(emptyCopy)}</p>
                ${previewBtn}
            </div>
        </div>`;
        return;
    }

    let chartStageHtml = '';
    if (formatChartType === 'bar') {
        const maxCount = Math.max(1, ...rows.map(r => r.count));
        const barsHtml = rows.map(row => {
            const widthPct = Math.max(4, Math.round((row.count / maxCount) * 100));
            const dimmed = activeFormatFilter && activeFormatFilter !== 'all' && activeFormatFilter !== row.key;
            return `<button type="button" class="fc-bar-row${dimmed ? ' is-dimmed' : ''}" onclick="toggleFormatFilterFromChart('${escapeHtml(row.key)}')" title="Filter shelves by ${escapeHtml(row.label)}: ${row.count} (${row.pct}%)">
                <span class="fc-bar-label">${escapeHtml(row.label)}</span>
                <span class="fc-bar-track" aria-hidden="true">
                    <span class="fc-bar-fill" style="width:${widthPct}%;background:${row.color}"></span>
                </span>
                <span class="fc-bar-count mono-num">${row.count}</span>
            </button>`;
        }).join('');
        chartStageHtml = `<div class="fc-bars-list" aria-label="Format distribution bar chart">${barsHtml}</div>`;
    } else {
        const r = 64;
        const circ = 2 * Math.PI * r;
        const gap = rows.length > 1 ? 3 : 0;
        let offset = 0;
        const segments = rows.map(row => {
            const rawLen = (row.count / total) * circ;
            const visibleLen = Math.max(2, rawLen - gap);
            const dash = `${visibleLen} ${Math.max(0, circ - visibleLen)}`;
            const dimmed = activeFormatFilter && activeFormatFilter !== 'all' && activeFormatFilter !== row.key;
            const seg = `<circle class="fc-donut-slice${dimmed ? ' is-dimmed' : ''}" cx="90" cy="90" r="${r}" fill="none" stroke="${row.color}" stroke-width="22" stroke-dasharray="${dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 90 90)" onclick="toggleFormatFilterFromChart('${escapeHtml(row.key)}')"><title>${escapeHtml(row.label)}: ${row.count} (${row.pct}%)</title></circle>`;
            offset += rawLen;
            return seg;
        }).join('');

        chartStageHtml = `<div class="fc-donut-wrap">
            <svg viewBox="0 0 180 180" width="180" height="180" style="display:block;margin:0 auto;max-width:100%;height:100%" role="img" aria-label="Format distribution donut chart">
                ${segments}
            </svg>
            <div class="fc-donut-center" aria-hidden="true">
                <span class="fc-donut-total mono-num">${total}</span>
                <span class="fc-donut-caption">${formatChartScope === 'year' ? `in ${year}` : 'total'}</span>
            </div>
        </div>`;
    }

    const listHtml = rows.map(row => {
        const selected = activeFormatFilter === row.key;
        return `<button type="button" class="fc-breakdown-row${selected ? ' is-selected' : ''}" onclick="toggleFormatFilterFromChart('${escapeHtml(row.key)}')" title="Filter shelves by ${escapeHtml(row.label)}">
            <span class="fc-row-left">
                <span class="fc-row-swatch" style="background:${row.color}" aria-hidden="true"></span>
                <span class="fc-row-name">${escapeHtml(row.label)}</span>
            </span>
            <span class="fc-row-right mono-num">
                <span class="fc-row-count">${row.count}</span>
                <span class="fc-row-sep" aria-hidden="true">·</span>
                <span class="fc-row-pct">${row.pct}%</span>
            </span>
        </button>`;
    }).join('');

    container.innerHTML = `<div class="panel format-chart-panel">
        ${headerHtml}
        <div class="fc-body">
            <div class="fc-chart-stage" aria-label="Format distribution chart">
                ${chartStageHtml}
            </div>
            <div class="fc-breakdown-list" aria-label="Format counts">
                ${listHtml}
                ${activeFormatFilter !== 'all' ? `<button type="button" class="fc-clear-filter-btn" onclick="toggleFormatFilterFromChart('all')">Show all formats</button>` : ''}
            </div>
        </div>
    </div>`;
}

/* ==========================================================================
   Book Reading Milestones (Edit Modal · Firestore Subcollection + Local Fallback)
   ========================================================================== */
function stopBookMilestonesSubscription() {
    if (typeof unsubscribeBookMilestones === 'function') {
        unsubscribeBookMilestones();
        unsubscribeBookMilestones = null;
    }
}

function loadLocalMilestonesMap() {
    try {
        const raw = localStorage.getItem(MILESTONES_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

function saveLocalMilestonesMap(map) {
    try {
        localStorage.setItem(MILESTONES_STORAGE_KEY, JSON.stringify(map));
    } catch {
        // Ignore storage quota issues gracefully
    }
}

function getLocalBookMilestones(bookId) {
    const map = loadLocalMilestonesMap();
    const list = map[String(bookId)];
    if (!Array.isArray(list)) return [];
    return [...list].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

function setLocalBookMilestones(bookId, entries) {
    const map = loadLocalMilestonesMap();
    map[String(bookId)] = entries;
    saveLocalMilestonesMap(map);
}

function deleteLocalBookMilestones(bookId) {
    const map = loadLocalMilestonesMap();
    if (Object.prototype.hasOwnProperty.call(map, String(bookId))) {
        delete map[String(bookId)];
        saveLocalMilestonesMap(map);
    }
}

function clearMilestoneCelebrationHighlight() {
    if (milestoneCelebrateTimer) {
        clearTimeout(milestoneCelebrateTimer);
        milestoneCelebrateTimer = null;
    }
    freshlyCelebratedMilestoneId = null;
}

function resetEditMilestones() {
    stopBookMilestonesSubscription();
    clearMilestoneCelebrationHighlight();
    bookMilestones = [];
    milestonesLoading = false;
    pendingDeleteMilestoneId = null;

    const titleInput = document.getElementById('milestone-title-input');
    const dateInput = document.getElementById('milestone-date-input');
    const noteInput = document.getElementById('milestone-note-input');
    if (titleInput) titleInput.value = '';
    if (dateInput) dateInput.value = getTodayIsoDate();
    if (noteInput) noteInput.value = '';
}

function initEditMilestones(bookId) {
    resetEditMilestones();

    const useFirestore = authProvider === 'google'
        && currentUser
        && window.ReadingNookFirebase
        && typeof window.ReadingNookFirebase.subscribeBookMilestones === 'function';

    if (useFirestore) {
        milestonesLoading = true;
        renderBookMilestones();
        unsubscribeBookMilestones = window.ReadingNookFirebase.subscribeBookMilestones(
            currentUser.id,
            bookId,
            entries => {
                milestonesLoading = false;
                bookMilestones = entries;
                renderBookMilestones();
            },
            err => {
                milestonesLoading = false;
                bookMilestones = [];
                renderBookMilestones();
                showToast(formatSyncError(err));
            }
        );
    } else {
        bookMilestones = getLocalBookMilestones(bookId);
        milestonesLoading = false;
        renderBookMilestones();
    }
}

function applyMilestonePreset(presetText) {
    const input = document.getElementById('milestone-title-input');
    if (!input) return;
    input.value = String(presetText || '').slice(0, 120);
    input.focus();
    const len = input.value.length;
    if (typeof input.setSelectionRange === 'function') {
        input.setSelectionRange(len, len);
    }
}

function triggerMilestoneHighlight(milestoneId) {
    clearMilestoneCelebrationHighlight();
    freshlyCelebratedMilestoneId = milestoneId;
    milestoneCelebrateTimer = setTimeout(() => {
        freshlyCelebratedMilestoneId = null;
        milestoneCelebrateTimer = null;
        renderBookMilestones();
    }, 1600);
}

async function handleMilestoneSubmit(event) {
    event.preventDefault();
    if (!editingBookId) return;

    const titleInput = document.getElementById('milestone-title-input');
    const dateInput = document.getElementById('milestone-date-input');
    const noteInput = document.getElementById('milestone-note-input');
    const saveBtn = document.getElementById('milestone-save-btn');

    const title = (titleInput?.value || '').trim().slice(0, 120);
    const achievedDate = normalizeIsoDateInput(dateInput?.value || '') || getTodayIsoDate();
    const note = (noteInput?.value || '').trim().slice(0, 240);

    if (!title) {
        titleInput?.focus();
        return;
    }

    const useFirestore = authProvider === 'google'
        && currentUser
        && window.ReadingNookFirebase
        && typeof window.ReadingNookFirebase.createMilestoneEntry === 'function';

    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = 'Saving...';
    }

    try {
        let createdId = null;
        if (useFirestore) {
            const created = await window.ReadingNookFirebase.createMilestoneEntry(
                currentUser.id,
                editingBookId,
                { title, achievedDate, note }
            );
            createdId = created?.id || null;
        } else {
            const now = Date.now();
            const entry = {
                id: `m_${now}_${Math.random().toString(36).slice(2, 7)}`,
                bookId: String(editingBookId),
                title,
                achievedDate,
                note,
                createdAt: now,
                updatedAt: now
            };
            createdId = entry.id;
            bookMilestones = [entry, ...bookMilestones];
            setLocalBookMilestones(editingBookId, bookMilestones);
        }

        if (titleInput) titleInput.value = '';
        if (noteInput) noteInput.value = '';
        if (dateInput) dateInput.value = getTodayIsoDate();
        pendingDeleteMilestoneId = null;

        if (createdId) {
            triggerMilestoneHighlight(createdId);
        }
        renderBookMilestones();
        showToast(`Celebrated: "${title}"!`);
    } catch (err) {
        showToast(formatSyncError(err));
    } finally {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Celebrate';
        }
    }
}

function requestDeleteMilestone(milestoneId) {
    pendingDeleteMilestoneId = milestoneId;
    renderBookMilestones();
}

function cancelDeleteMilestone() {
    pendingDeleteMilestoneId = null;
    renderBookMilestones();
}

async function confirmDeleteMilestone(milestoneId) {
    if (!editingBookId || !milestoneId) return;

    const useFirestore = authProvider === 'google'
        && currentUser
        && window.ReadingNookFirebase
        && typeof window.ReadingNookFirebase.deleteMilestoneEntry === 'function';

    try {
        if (useFirestore) {
            await window.ReadingNookFirebase.deleteMilestoneEntry(currentUser.id, editingBookId, milestoneId);
        } else {
            bookMilestones = bookMilestones.filter(m => m.id !== milestoneId);
            setLocalBookMilestones(editingBookId, bookMilestones);
        }
        pendingDeleteMilestoneId = null;
        renderBookMilestones();
        showToast('Milestone removed.');
    } catch (err) {
        showToast(formatSyncError(err));
    }
}

function renderBookMilestones() {
    const listEl = document.getElementById('milestones-list');
    const countEl = document.getElementById('milestones-count-label');
    if (!listEl) return;

    const total = bookMilestones.length;
    if (countEl) {
        countEl.textContent = milestonesLoading && !total
            ? 'Loading...'
            : total === 0
                ? 'None yet'
                : `${total} celebrated`;
    }

    if (milestonesLoading && !total) {
        listEl.innerHTML = '<div class="milestones-empty">Loading milestones...</div>';
        return;
    }

    if (!total) {
        listEl.innerHTML = '<div class="milestones-empty">No milestones yet — pick a suggestion above or log your own reading win.</div>';
        return;
    }

    listEl.innerHTML = bookMilestones.map(m => {
        const safeIdAttr = escapeHtml(String(m.id || '')).replace(/'/g, '&#39;');
        const dateLabel = formatIsoDateShort(m.achievedDate) || formatJournalTimestamp(m.createdAt);
        const isFresh = freshlyCelebratedMilestoneId && m.id === freshlyCelebratedMilestoneId;
        const isDeleting = pendingDeleteMilestoneId === m.id;
        const noteHtml = m.note
            ? `<p class="milestone-item-note">${escapeHtml(m.note)}</p>`
            : '';

        const actionsHtml = isDeleting
            ? `<div class="milestone-item-actions">
                    <button type="button" class="text-action text-action-danger" onclick="confirmDeleteMilestone('${safeIdAttr}')">Confirm</button>
                    <button type="button" class="text-action" onclick="cancelDeleteMilestone()">Cancel</button>
               </div>`
            : `<div class="milestone-item-actions">
                    <button type="button" class="text-action" onclick="requestDeleteMilestone('${safeIdAttr}')" aria-label="Remove milestone ${escapeHtml(m.title)}">Remove</button>
               </div>`;

        return `<article class="milestone-item${isFresh ? ' is-fresh' : ''}">
            <span class="milestone-emblem" aria-hidden="true">✦</span>
            <div class="milestone-item-body">
                <div class="milestone-item-top">
                    <span class="milestone-item-title">${escapeHtml(m.title)}</span>
                    <span class="milestone-item-date">${escapeHtml(dateLabel)}</span>
                </div>
                ${noteHtml}
                ${actionsHtml}
            </div>
        </article>`;
    }).join('');
}


/* ==========================================================================
   Share Favorites & Archival PDF Shelf Backup Modal
   ========================================================================== */
let sharePdfScope = 'all';

function shareShelf() {
    openShareModal();
}

function openShareModal() {
    setSharePdfScope('all');
    const notesCheck = document.getElementById('share-pdf-notes');
    const quotesCheck = document.getElementById('share-pdf-quotes');
    if (notesCheck) notesCheck.checked = true;
    if (quotesCheck) quotesCheck.checked = true;
    renderShareModalSummary();
    document.getElementById('share-overlay')?.classList.add('is-open');
}

function closeShareModal() {
    document.getElementById('share-overlay')?.classList.remove('is-open');
}

function setSharePdfScope(scope) {
    sharePdfScope = scope === 'favorites' ? 'favorites' : 'all';
    document.querySelectorAll('[data-share-scope]').forEach(btn => {
        const active = btn.dataset.shareScope === sharePdfScope;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
    });
    renderShareModalSummary();
}

function renderShareModalSummary() {
    const readBooks = library.filter(b => b.status === 'read');
    const includeQuotes = Boolean(document.getElementById('share-pdf-quotes')?.checked);
    const quoteCount = Array.isArray(quotes) ? quotes.length : 0;

    const pdfMetaEl = document.getElementById('share-pdf-meta');
    const pdfBtn = document.getElementById('share-pdf-btn');

    if (sharePdfScope === 'favorites') {
        const parts = [`${readBooks.length} finished ${readBooks.length === 1 ? 'title' : 'titles'}`];
        if (includeQuotes && quoteCount > 0) {
            parts.push(`${quoteCount} ${quoteCount === 1 ? 'quote' : 'quotes'}`);
        }
        if (pdfMetaEl) pdfMetaEl.textContent = parts.join(' · ');
        if (pdfBtn) pdfBtn.disabled = readBooks.length === 0 && !(includeQuotes && quoteCount > 0);
    } else {
        const activeShelves = new Set(library.map(b => b.status).filter(Boolean)).size;
        const parts = [`${library.length} ${library.length === 1 ? 'title' : 'titles'}`];
        if (activeShelves > 0) {
            parts.push(`${activeShelves} ${activeShelves === 1 ? 'shelf' : 'shelves'}`);
        }
        if (includeQuotes && quoteCount > 0) {
            parts.push(`${quoteCount} ${quoteCount === 1 ? 'quote' : 'quotes'}`);
        }
        if (pdfMetaEl) pdfMetaEl.textContent = parts.join(' · ');
        if (pdfBtn) pdfBtn.disabled = library.length === 0 && !(includeQuotes && quoteCount > 0);
    }

    const pngMetaEl = document.getElementById('share-png-meta');
    const pngDescEl = document.getElementById('share-png-desc');
    const pngBtn = document.getElementById('share-png-btn');

    if (readBooks.length > 0) {
        const shown = Math.min(6, readBooks.length);
        if (pngMetaEl) pngMetaEl.textContent = `Top ${shown} of ${readBooks.length} finished`;
        if (pngDescEl) pngDescEl.textContent = 'Saves a vertical pastel PNG card featuring your top finished and rated titles.';
        if (pngBtn) pngBtn.disabled = false;
    } else {
        if (pngMetaEl) pngMetaEl.textContent = 'No finished titles yet';
        if (pngDescEl) pngDescEl.textContent = 'Finish at least one title to generate a pastel favorites card. Your full PDF backup above works anytime.';
        if (pngBtn) pngBtn.disabled = true;
    }
}

async function exportShelfPdfBackup() {
    const exporter = window.ReadingNookShelfPdf?.exportPdfSummary;
    if (typeof exporter !== 'function') {
        showToast('PDF exporter is still loading. Please try again in a moment.');
        return;
    }

    const includeNotes = Boolean(document.getElementById('share-pdf-notes')?.checked);
    const includeQuotes = Boolean(document.getElementById('share-pdf-quotes')?.checked);
    const readBooks = library.filter(b => b.status === 'read');

    if (sharePdfScope === 'favorites' && readBooks.length === 0 && (!includeQuotes || quotes.length === 0)) {
        showToast('Finish at least one title to export Favorites Only, or choose Complete Library.');
        return;
    }
    if (sharePdfScope === 'all' && library.length === 0 && (!includeQuotes || quotes.length === 0)) {
        showToast('Add at least one title or quote before exporting your PDF backup.');
        return;
    }

    const pdfBtn = document.getElementById('share-pdf-btn');
    const originalHtml = pdfBtn ? pdfBtn.innerHTML : '';
    if (pdfBtn) {
        pdfBtn.disabled = true;
        pdfBtn.textContent = 'Building PDF...';
    }

    try {
        await new Promise(resolve => setTimeout(resolve, 30));

        const ratedBooks = readBooks.filter(b => normalizeHalfStar(b.rating) > 0);
        const avgRating = ratedBooks.length
            ? `${(ratedBooks.reduce((sum, b) => sum + normalizeHalfStar(b.rating), 0) / ratedBooks.length).toFixed(1)}/5`
            : '--';
        const streakStats = computeReadingStreakStats();

        const result = exporter({
            readerName: getActiveDisplayName(),
            scope: sharePdfScope,
            includeNotes,
            includeQuotes,
            books: library,
            quotes: Array.isArray(quotes) ? quotes : [],
            stats: {
                totalCount: library.length,
                readingCount: library.filter(b => b.status === 'reading').length,
                tbrCount: library.filter(b => b.status === 'tbr').length,
                finishedCount: readBooks.length,
                dnfCount: library.filter(b => b.status === 'dnf').length,
                avgRating,
                yearlyGoal: getYearlyGoal(),
                currentStreak: streakStats.currentStreak,
                longestStreak: streakStats.longestStreak,
                activeDays182: streakStats.activeDays182,
            },
            exportedAt: new Date(),
        });

        const pageWord = result.pageCount === 1 ? 'page' : 'pages';
        showToast(`Saved ${result.filename} (${result.pageCount} ${pageWord}).`);
    } catch {
        showToast('Could not generate the PDF summary. Please try again.');
    } finally {
        if (pdfBtn) {
            pdfBtn.innerHTML = originalHtml;
            renderShareModalSummary();
        }
    }
}

async function downloadFavoritesCardPng() {
    const readBooks = library
        .filter(b => b.status === 'read')
        .sort((a, b) => (b.rating || 0) - (a.rating || 0));

    if (!readBooks.length) {
        showToast('Finish and rate at least one book to share your favorites.');
        return;
    }

    if (typeof html2canvas !== 'function') {
        showToast('Export helper is still loading. Try again in a moment.');
        return;
    }

    const pngBtn = document.getElementById('share-png-btn');
    const originalLabel = pngBtn ? pngBtn.textContent : 'Download Favorites PNG';
    if (pngBtn) {
        pngBtn.disabled = true;
        pngBtn.textContent = 'Generating PNG...';
    }

    const exportArea = document.createElement('div');
    exportArea.style.cssText = [
        'width: 440px',
        'padding: 36px 34px',
        'background: #FAF7F5',
        'color: #2C2636',
        'font-family: "Plus Jakarta Sans", sans-serif',
        'position: fixed',
        'left: -9999px',
        'top: 0',
        'border-radius: 22px',
        'border: 1px solid #EAE1E6'
    ].join(';');

    const rowsHtml = readBooks.slice(0, 6).map(book => {
        const tint = getGenreColor((book.genres && book.genres[0]) || 'Fiction');
        const initial = escapeHtml((book.title || '?').charAt(0).toUpperCase());
        return `
            <div style="display:flex; align-items:center; gap:14px; padding:12px 14px; background:#FFFFFF; border:1px solid #EAE1E6; border-radius:12px; margin-bottom:10px;">
                <div style="width:38px; height:52px; background:${tint}; border-radius:6px; display:flex; align-items:center; justify-content:center; font-family:'Fraunces', Georgia, serif; font-size:19px; font-weight:600; color:#2C2636; flex-shrink:0;">
                    ${initial}
                </div>
                <div style="min-width:0; flex:1;">
                    <div style="font-family:'Fraunces', Georgia, serif; font-size:15px; font-weight:500; color:#2C2636; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(book.title)}</div>
                    <div style="font-size:12px; color:#766D84; margin-top:2px;">${escapeHtml(book.author || 'Unknown Author')} · ${book.rating || 0}/5</div>
                </div>
            </div>
        `;
    }).join('');

    const activeProfile = getActiveProfile();
    const cardHeading = activeProfile.name && activeProfile.name !== 'Reader'
        ? `${escapeHtml(activeProfile.name)}'s reading nook.`
        : 'the reading nook.';

    exportArea.innerHTML = `
        <div style="margin-bottom: 20px;">
            <div style="font-family:'Fraunces', Georgia, serif; font-size:24px; font-weight:500; color:#2C2636; letter-spacing:-0.02em;">${cardHeading}</div>
            <div style="font-size:12px; color:#766D84; margin-top:4px;">Recent favorites · ${readBooks.length} ${readBooks.length === 1 ? 'book' : 'books'} finished</div>
        </div>
        ${rowsHtml}
    `;

    document.body.appendChild(exportArea);
    try {
        const canvas = await html2canvas(exportArea, { scale: 2, backgroundColor: '#FAF7F5' });
        const link = document.createElement('a');
        link.download = 'reading-nook-favorites.png';
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast('Downloaded reading-nook-favorites.png');
    } catch {
        showToast('Could not generate share image.');
    } finally {
        document.body.removeChild(exportArea);
        if (pngBtn) {
            pngBtn.textContent = originalLabel;
            renderShareModalSummary();
        }
    }
}

/* ==========================================================================
   Full-Screen Serene Reading Sanctuary, Slide-Over Sound Drawer & Music OAuth
   ========================================================================== */
function loadReadingModePrefs() {
    try {
        const raw = localStorage.getItem(READING_MODE_PREFS_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

function saveReadingModePrefs(partial) {
    const next = { ...loadReadingModePrefs(), ...partial };
    localStorage.setItem(READING_MODE_PREFS_KEY, JSON.stringify(next));
}

function parseSpotifyEmbedUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
    try {
        const url = new URL(rawUrl.trim());
        if (url.hostname !== 'open.spotify.com') return null;
        const match = url.pathname.match(/\/(?:intl-[a-z-]+\/)?(?:embed\/)?(playlist|album|track|episode)\/([a-zA-Z0-9]+)/);
        if (!match) return null;
        return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator`;
    } catch {
        return null;
    }
}

function parseAppleMusicEmbedUrl(rawUrl) {
    if (typeof rawUrl !== 'string' || !rawUrl.trim()) return null;
    try {
        const url = new URL(rawUrl.trim());
        if (url.hostname !== 'music.apple.com' && url.hostname !== 'embed.music.apple.com') return null;
        if (!url.pathname || url.pathname.length < 4) return null;
        return `https://embed.music.apple.com${url.pathname}${url.search || ''}`;
    } catch {
        return null;
    }
}

function updateSoundTriggerLabel() {
    const topLabel = document.getElementById('rm-sound-trigger-label');
    const topBtn = document.getElementById('rm-sound-trigger');
    const dockBtn = document.getElementById('rm-dock-sound-btn');

    let label = 'Sound';
    if (activeAmbientMode && AMBIENT_LABELS[activeAmbientMode]) {
        label = AMBIENT_LABELS[activeAmbientMode];
    } else if (spotifyState.connected) {
        label = 'Spotify';
    }

    if (topLabel) topLabel.textContent = label;
    if (topBtn) topBtn.classList.toggle('is-active', Boolean(activeAmbientMode) || soundDrawerOpen);
    if (dockBtn) dockBtn.textContent = activeAmbientMode ? `Sound · ${AMBIENT_LABELS[activeAmbientMode]}` : 'Sound';
}

function openSoundDrawer() {
    if (bookDrawerOpen) closeBookDrawer();
    soundDrawerOpen = true;
    document.getElementById('rm-drawer-backdrop')?.classList.add('is-open');
    const drawer = document.getElementById('rm-sound-drawer');
    if (drawer) {
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
    }
    document.getElementById('rm-sound-trigger')?.setAttribute('aria-expanded', 'true');
    updateSoundTriggerLabel();

    if (activeMusicTab === 'spotify') {
        const frame = document.getElementById('rm-spotify-iframe');
        if (frame && !frame.src) frame.src = activeSpotifyEmbed;
    } else if (activeMusicTab === 'apple') {
        const frame = document.getElementById('rm-apple-iframe');
        if (frame && !frame.src) frame.src = activeAppleEmbed;
    }
}

function closeSoundDrawer() {
    soundDrawerOpen = false;
    document.getElementById('rm-drawer-backdrop')?.classList.remove('is-open');
    const drawer = document.getElementById('rm-sound-drawer');
    if (drawer) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
    }
    document.getElementById('rm-sound-trigger')?.setAttribute('aria-expanded', 'false');
    updateSoundTriggerLabel();
}

function toggleSoundDrawer() {
    if (soundDrawerOpen) closeSoundDrawer();
    else openSoundDrawer();
}

/* Visual Searchable Book Switcher Drawer (Left Side) */
function openBookDrawer() {
    if (soundDrawerOpen) closeSoundDrawer();
    bookDrawerOpen = true;
    document.getElementById('rm-book-drawer-backdrop')?.classList.add('is-open');
    const drawer = document.getElementById('rm-book-drawer');
    if (drawer) {
        drawer.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
    }
    document.getElementById('rm-book-drawer-trigger')?.setAttribute('aria-expanded', 'true');
    document.getElementById('rm-book-drawer-trigger')?.classList.add('is-active');

    const hasNightstand = library.some(b => b.status === 'reading');
    if (activeRmShelfTab === 'reading' && !hasNightstand) {
        activeRmShelfTab = 'all';
    }
    syncReadingModeShelfTabs();
    renderReadingModeBookList();
    setTimeout(() => document.getElementById('rm-book-search')?.focus(), 140);
}

function closeBookDrawer() {
    bookDrawerOpen = false;
    document.getElementById('rm-book-drawer-backdrop')?.classList.remove('is-open');
    const drawer = document.getElementById('rm-book-drawer');
    if (drawer) {
        drawer.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
    }
    document.getElementById('rm-book-drawer-trigger')?.setAttribute('aria-expanded', 'false');
    document.getElementById('rm-book-drawer-trigger')?.classList.remove('is-active');
}

function toggleBookDrawer() {
    if (bookDrawerOpen) closeBookDrawer();
    else openBookDrawer();
}

function handleCoverStageClick(event) {
    if (readingTimerRunning) return;
    event.stopPropagation();
    toggleBookDrawer();
}

function syncReadingModeShelfTabs() {
    document.querySelectorAll('[data-rm-shelf-tab]').forEach(btn => {
        const isActive = btn.dataset.rmShelfTab === activeRmShelfTab;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
    });
}

function setReadingModeShelfTab(tab) {
    activeRmShelfTab = ['reading', 'tbr', 'all'].includes(tab) ? tab : 'all';
    syncReadingModeShelfTabs();
    renderReadingModeBookList();
}

function getReadingModeCycleBooks() {
    const nightstand = library.filter(b => b.status === 'reading');
    if (nightstand.length && nightstand.some(b => b.id === readingModeBookId)) {
        return nightstand;
    }
    return [...library].sort((a, b) => {
        const score = s => (s === 'reading' ? 0 : s === 'tbr' ? 1 : 2);
        return score(a.status) - score(b.status) || b.id - a.id;
    });
}

function cycleReadingModeBook(step) {
    const list = getReadingModeCycleBooks();
    if (list.length <= 1) return;
    const idx = list.findIndex(b => b.id === readingModeBookId);
    const nextIdx = (idx === -1 ? 0 : (idx + step + list.length) % list.length);
    readingModeBookId = list[nextIdx].id;
    renderReadingModeBook();
    renderReadingModeBookList();
}

function renderReadingModeBookList() {
    const listEl = document.getElementById('rm-book-list');
    if (!listEl) return;

    const query = (document.getElementById('rm-book-search')?.value || '').trim().toLowerCase();
    const sorted = [...library].sort((a, b) => {
        const score = s => (s === 'reading' ? 0 : s === 'tbr' ? 1 : 2);
        return score(a.status) - score(b.status) || b.id - a.id;
    });

    const filtered = sorted.filter(book => {
        if (activeRmShelfTab !== 'all' && book.status !== activeRmShelfTab) return false;
        if (!query) return true;
        const hay = `${book.title || ''} ${book.author || ''} ${(book.genres || []).join(' ')}`.toLowerCase();
        return hay.includes(query);
    });

    if (!filtered.length) {
        listEl.innerHTML = `<p class="rm-book-list-empty">${query ? 'No matching titles found.' : 'No titles on this shelf yet.'}</p>`;
        return;
    }

    listEl.innerHTML = filtered.map(book => {
        const format = getBookFormat(book);
        const primaryGenre = (book.genres && book.genres[0]) || 'Fantasy';
        const tint = getGenreColor(primaryGenre);
        const safeCover = sanitizeSafeUrl(book.cover);
        const initial = escapeHtml((book.title || '?').trim().charAt(0).toUpperCase());
        const thumbHtml = safeCover
            ? `<div class="rm-book-thumb" style="background: ${tint}"><img src="${escapeHtml(safeCover)}" alt="" referrerpolicy="no-referrer"></div>`
            : `<div class="rm-book-thumb" style="background: ${tint}">${initial}</div>`;

        const mode = getProgressMode(book);
        const cur = Math.max(0, Math.floor(Number(book.progressCurrent) || 0));
        const progressBit = mode === 'part' && cur > 0
            ? ` · Part ${cur}`
            : mode === 'chapter' && cur > 0
                ? ` · Ch. ${cur}`
                : '';
        const shelfLabel = book.status === 'reading' ? 'Nightstand' : book.status === 'tbr' ? 'TBR' : book.status === 'read' ? 'Read' : 'Graveyard';
        const subText = `${book.author || 'Unknown Author'} · ${shelfLabel}${progressBit}`;

        return `
            <button type="button" class="rm-book-item ${book.id === readingModeBookId ? 'active' : ''}" onclick="selectReadingModeBook(${book.id})">
                ${thumbHtml}
                <span class="rm-book-item-meta">
                    <span class="rm-book-item-title">${escapeHtml(book.title)}</span>
                    <span class="rm-book-item-sub">${escapeHtml(subText)}</span>
                </span>
            </button>
        `;
    }).join('');
}

/* Native Browser Fullscreen API Integration */
function isReadingFullscreenActive() {
    return Boolean(document.fullscreenElement || document.webkitFullscreenElement);
}

function syncReadingFullscreenUI() {
    const active = isReadingFullscreenActive();
    const topLabel = document.getElementById('rm-fullscreen-label');
    const topBtn = document.getElementById('rm-fullscreen-btn');
    const dockBtn = document.getElementById('rm-dock-fs-btn');
    if (topLabel) topLabel.textContent = active ? 'Exit full' : 'Fullscreen';
    if (topBtn) topBtn.classList.toggle('is-active', active);
    if (dockBtn) dockBtn.textContent = active ? 'Exit full' : 'Fullscreen';
}

function requestReadingFullscreen() {
    const target = document.getElementById('reading-mode-overlay') || document.documentElement;
    const req = target.requestFullscreen || target.webkitRequestFullscreen;
    if (typeof req === 'function' && !isReadingFullscreenActive()) {
        try {
            const result = req.call(target);
            if (result && typeof result.catch === 'function') {
                result.catch(() => {
                    // Gracefully stay in full-viewport overlay if host iframe blocks fullscreen
                });
            }
        } catch {
            // Gracefully stay in full-viewport overlay
        }
    }
}

function exitReadingFullscreen() {
    if (!isReadingFullscreenActive()) return;
    const exit = document.exitFullscreen || document.webkitExitFullscreen;
    if (typeof exit === 'function') {
        try {
            const result = exit.call(document);
            if (result && typeof result.catch === 'function') result.catch(() => {});
        } catch {
            // Ignore exit errors
        }
    }
}

function toggleReadingFullscreen() {
    if (isReadingFullscreenActive()) {
        exitReadingFullscreen();
    } else {
        requestReadingFullscreen();
    }
}

document.addEventListener('fullscreenchange', syncReadingFullscreenUI);
document.addEventListener('webkitfullscreenchange', syncReadingFullscreenUI);

function initReadingModeMusic() {
    const prefs = loadReadingModePrefs();
    if (prefs.spotifyEmbed) activeSpotifyEmbed = prefs.spotifyEmbed;
    if (prefs.appleEmbed) activeAppleEmbed = prefs.appleEmbed;
    if (prefs.rmTheme) setReadingModeTheme(prefs.rmTheme, { persist: false });

    renderMusicPlaylists();
    refreshSpotifyStatus();
    refreshAppleMusicStatus();
    updateSoundTriggerLabel();
}

function renderMusicPlaylists() {
    const spList = document.getElementById('rm-spotify-list');
    if (spList) {
        spList.innerHTML = SPOTIFY_PLAYLISTS.map(p => `
            <button type="button" class="rm-playlist-chip ${activeSpotifyEmbed === p.embed ? 'active' : ''}" onclick="selectSpotifyPlaylist('${p.id}')">
                ${escapeHtml(p.label)}
            </button>
        `).join('');
    }
    const apList = document.getElementById('rm-apple-list');
    if (apList) {
        apList.innerHTML = APPLE_PLAYLISTS.map(p => `
            <button type="button" class="rm-playlist-chip ${activeAppleEmbed === p.embed ? 'active' : ''}" onclick="selectApplePlaylist('${p.id}')">
                ${escapeHtml(p.label)}
            </button>
        `).join('');
    }
    renderSpotifyUserPlaylists();
}

/* Spotify OAuth Account Connection */
async function refreshSpotifyStatus() {
    try {
        const res = await fetch('/api/spotify/status');
        if (!res.ok) return;
        const data = await res.json();
        spotifyState.configured = Boolean(data.configured);
        spotifyState.connected = Boolean(data.connected);
        spotifyState.user = data.user || null;
        spotifyState.redirectUri = data.redirectUri || '';
        renderSpotifyAccountCard();
        if (spotifyState.connected) {
            loadSpotifyUserPlaylists();
        }
    } catch {
        // Keep defaults on transient network error
    }
}

function renderSpotifyAccountCard() {
    const titleEl = document.getElementById('rm-spotify-account-title');
    const subEl = document.getElementById('rm-spotify-account-sub');
    const connectBtn = document.getElementById('rm-spotify-connect-btn');
    const disconnectBtn = document.getElementById('rm-spotify-disconnect-btn');
    const userSection = document.getElementById('rm-spotify-user-section');
    if (!titleEl || !subEl || !connectBtn) return;

    if (spotifyState.connected && spotifyState.user) {
        titleEl.textContent = `Connected as ${spotifyState.user.displayName}`;
        subEl.textContent = 'Tap any of your playlists below to play right here.';
        connectBtn.classList.add('hidden');
        disconnectBtn?.classList.remove('hidden');
        userSection?.classList.remove('hidden');
    } else if (spotifyState.configured) {
        titleEl.textContent = 'Your Spotify library';
        subEl.textContent = 'Sign in once to browse and play your own playlists here.';
        connectBtn.textContent = 'Connect Spotify';
        connectBtn.classList.remove('hidden');
        disconnectBtn?.classList.add('hidden');
        userSection?.classList.add('hidden');
    } else {
        titleEl.textContent = 'Connect your Spotify account';
        subEl.textContent = 'Add SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in Settings to browse your own playlists, or tap any curated mix below.';
        connectBtn.textContent = 'Connect Spotify';
        connectBtn.classList.remove('hidden');
        disconnectBtn?.classList.add('hidden');
        userSection?.classList.add('hidden');
    }
    updateSoundTriggerLabel();
}

async function connectSpotifyAccount() {
    const btn = document.getElementById('rm-spotify-connect-btn');
    if (btn) btn.disabled = true;
    try {
        const res = await fetch('/api/spotify/auth-url');
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.url) {
            showToast(data.error || 'Spotify app credentials are not configured yet.');
            return;
        }
        const popup = window.open(data.url, 'spotify_oauth_popup', 'width=560,height=720');
        if (!popup) {
            showToast('Please allow popups for this site to connect Spotify.');
        }
    } catch {
        showToast('Could not start Spotify connection right now.');
    } finally {
        if (btn) btn.disabled = false;
    }
}

async function loadSpotifyUserPlaylists() {
    try {
        const res = await fetch('/api/spotify/playlists');
        if (!res.ok) {
            const errData = await res.json().catch(() => ({}));
            if (res.status === 401) {
                spotifyState.connected = false;
                spotifyState.user = null;
                spotifyState.playlists = [];
                renderSpotifyAccountCard();
            } else if (res.status === 403 && errData.error) {
                showToast(errData.error);
            }
            return;
        }
        const data = await res.json();
        spotifyState.connected = true;
        spotifyState.user = data.user || spotifyState.user;
        spotifyState.playlists = Array.isArray(data.playlists) ? data.playlists : [];
        renderSpotifyAccountCard();
        renderSpotifyUserPlaylists();
    } catch {
        // Ignore transient failure
    }
}

function renderSpotifyUserPlaylists() {
    const listEl = document.getElementById('rm-spotify-user-list');
    const sectionEl = document.getElementById('rm-spotify-user-section');
    if (!listEl || !sectionEl) return;

    if (!spotifyState.connected || !spotifyState.playlists.length) {
        sectionEl.classList.add('hidden');
        listEl.innerHTML = '';
        return;
    }

    sectionEl.classList.remove('hidden');
    listEl.innerHTML = '';
    spotifyState.playlists.forEach(p => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `rm-user-playlist-item ${activeSpotifyEmbed === p.embedUrl ? 'active' : ''}`;
        btn.onclick = () => selectUserSpotifyPlaylist(p.embedUrl, p.name);

        if (p.image) {
            const img = document.createElement('img');
            img.src = p.image;
            img.alt = '';
            img.className = 'rm-user-playlist-art';
            img.referrerPolicy = 'no-referrer';
            btn.appendChild(img);
        }

        const meta = document.createElement('span');
        meta.className = 'rm-user-playlist-meta';
        const nameEl = document.createElement('span');
        nameEl.className = 'rm-user-playlist-name';
        nameEl.textContent = p.name;
        const countEl = document.createElement('span');
        countEl.className = 'rm-user-playlist-count';
        countEl.textContent = `${p.tracksTotal} tracks`;
        meta.appendChild(nameEl);
        meta.appendChild(countEl);
        btn.appendChild(meta);
        listEl.appendChild(btn);
    });
}

function selectUserSpotifyPlaylist(embedUrl, name) {
    activeSpotifyEmbed = embedUrl;
    const frame = document.getElementById('rm-spotify-iframe');
    if (frame) frame.src = activeSpotifyEmbed;
    saveReadingModePrefs({ spotifyEmbed: activeSpotifyEmbed });
    renderMusicPlaylists();
    showToast(`Loaded "${name}".`);
}

async function disconnectSpotifyAccount() {
    try {
        await fetch('/api/spotify/disconnect', {
            method: 'POST',
            headers: { 'X-Requested-With': 'ReadingNook' }
        });
    } catch {
        // Proceed with local state cleanup
    }
    spotifyState.connected = false;
    spotifyState.user = null;
    spotifyState.playlists = [];
    renderSpotifyAccountCard();
    renderSpotifyUserPlaylists();
    showToast('Disconnected Spotify.');
}

/* Apple Music MusicKit Account Connection */
async function refreshAppleMusicStatus() {
    try {
        const res = await fetch('/api/apple-music/status');
        if (!res.ok) return;
        const data = await res.json();
        appleMusicState.configured = Boolean(data.configured);
        appleMusicState.developerToken = data.developerToken || null;
        renderAppleAccountCard();
    } catch {
        // Ignore transient failure
    }
}

function renderAppleAccountCard() {
    const titleEl = document.getElementById('rm-apple-account-title');
    const subEl = document.getElementById('rm-apple-account-sub');
    const btn = document.getElementById('rm-apple-connect-btn');
    if (!titleEl || !subEl || !btn) return;

    if (appleMusicState.connected) {
        titleEl.textContent = 'Apple Music connected';
        subEl.textContent = 'Tap any playlist from your Apple Music library below.';
        btn.classList.add('hidden');
    } else if (appleMusicState.configured) {
        titleEl.textContent = 'Your Apple Music library';
        subEl.textContent = 'Sign in with Apple Music to browse your own playlists here.';
        btn.classList.remove('hidden');
    } else {
        titleEl.textContent = 'Apple Music';
        subEl.textContent = 'Add APPLE_MUSIC_DEVELOPER_TOKEN in Settings to browse your personal library, or play any curated mix below right away.';
        btn.classList.remove('hidden');
    }
}

function loadMusicKitScript() {
    return new Promise((resolve, reject) => {
        if (window.MusicKit) return resolve(window.MusicKit);
        const script = document.createElement('script');
        script.src = 'https://js-cdn.music.apple.com/musickit/v3/musickit.js';
        script.async = true;
        script.onload = () => resolve(window.MusicKit);
        script.onerror = () => reject(new Error('Could not load Apple MusicKit.'));
        document.head.appendChild(script);
    });
}

async function connectAppleMusicAccount() {
    if (!appleMusicState.configured || !appleMusicState.developerToken) {
        showToast('Apple Music library sign-in needs APPLE_MUSIC_DEVELOPER_TOKEN in Settings. Curated mixes below work right away.');
        return;
    }
    const btn = document.getElementById('rm-apple-connect-btn');
    if (btn) btn.disabled = true;
    try {
        const MusicKit = await loadMusicKitScript();
        await MusicKit.configure({
            developerToken: appleMusicState.developerToken,
            app: { name: 'the reading nook.', build: '1.0.0' }
        });
        const music = MusicKit.getInstance();
        await music.authorize();
        appleMusicState.connected = true;

        const resp = await music.api.music('/v1/me/library/playlists', { limit: 20 });
        const items = Array.isArray(resp?.data?.data) ? resp.data.data : [];
        appleMusicState.playlists = items.map(p => ({
            id: p.id,
            name: p.attributes?.name || 'Playlist',
            musicInstance: music
        }));
        renderAppleAccountCard();
        renderAppleUserPlaylists();
        showToast('Connected to Apple Music.');
    } catch {
        showToast('Could not connect Apple Music right now.');
    } finally {
        if (btn) btn.disabled = false;
    }
}

function renderAppleUserPlaylists() {
    const section = document.getElementById('rm-apple-user-section');
    const list = document.getElementById('rm-apple-user-list');
    if (!section || !list) return;
    if (!appleMusicState.connected || !appleMusicState.playlists.length) {
        section.classList.add('hidden');
        return;
    }
    section.classList.remove('hidden');
    list.innerHTML = '';
    appleMusicState.playlists.forEach(p => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'rm-user-playlist-item';
        btn.textContent = p.name;
        btn.onclick = async () => {
            try {
                await p.musicInstance.setQueue({ libraryPlaylist: p.id });
                await p.musicInstance.play();
                showToast(`Playing "${p.name}" on Apple Music.`);
            } catch {
                showToast('Could not start playback for that playlist.');
            }
        };
        list.appendChild(btn);
    });
}

// Listen for OAuth popup completion messages
window.addEventListener('message', event => {
    const origin = event.origin || '';
    if (!origin.endsWith('.run.app') && !origin.includes('localhost')) return;
    if (event.data?.type === 'SPOTIFY_OAUTH_SUCCESS') {
        showToast('Connected to Spotify.');
        loadSpotifyUserPlaylists();
    } else if (event.data?.type === 'SPOTIFY_OAUTH_ERROR') {
        showToast(event.data?.message || 'Spotify sign-in did not complete.');
    }
});

function selectSpotifyPlaylist(id) {
    const item = SPOTIFY_PLAYLISTS.find(p => p.id === id);
    if (!item) return;
    activeSpotifyEmbed = item.embed;
    const frame = document.getElementById('rm-spotify-iframe');
    if (frame) frame.src = activeSpotifyEmbed;
    saveReadingModePrefs({ spotifyEmbed: activeSpotifyEmbed });
    renderMusicPlaylists();
}

function handleCustomSpotifyLink(event) {
    event.preventDefault();
    const input = document.getElementById('rm-spotify-input');
    const embed = parseSpotifyEmbedUrl(input.value);
    if (!embed) {
        showToast('Enter a valid Spotify link (open.spotify.com).');
        return;
    }
    activeSpotifyEmbed = embed;
    const frame = document.getElementById('rm-spotify-iframe');
    if (frame) frame.src = activeSpotifyEmbed;
    saveReadingModePrefs({ spotifyEmbed: activeSpotifyEmbed });
    input.value = '';
    renderMusicPlaylists();
    showToast('Loaded your Spotify playlist.');
}

function selectApplePlaylist(id) {
    const item = APPLE_PLAYLISTS.find(p => p.id === id);
    if (!item) return;
    activeAppleEmbed = item.embed;
    const frame = document.getElementById('rm-apple-iframe');
    if (frame) frame.src = activeAppleEmbed;
    saveReadingModePrefs({ appleEmbed: activeAppleEmbed });
    renderMusicPlaylists();
}

function handleCustomAppleLink(event) {
    event.preventDefault();
    const input = document.getElementById('rm-apple-input');
    const embed = parseAppleMusicEmbedUrl(input.value);
    if (!embed) {
        showToast('Enter a valid Apple Music link (music.apple.com).');
        return;
    }
    activeAppleEmbed = embed;
    const frame = document.getElementById('rm-apple-iframe');
    if (frame) frame.src = activeAppleEmbed;
    saveReadingModePrefs({ appleEmbed: activeAppleEmbed });
    input.value = '';
    renderMusicPlaylists();
    showToast('Loaded your Apple Music playlist.');
}

function switchMusicTab(tab) {
    activeMusicTab = tab;
    document.querySelectorAll('[data-music-tab]').forEach(btn => {
        const isActive = btn.dataset.musicTab === tab;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-selected', String(isActive));
    });
    document.getElementById('rm-panel-spotify')?.classList.toggle('hidden', tab !== 'spotify');
    document.getElementById('rm-panel-apple')?.classList.toggle('hidden', tab !== 'apple');
    document.getElementById('rm-panel-ambient')?.classList.toggle('hidden', tab !== 'ambient');

    if (tab === 'spotify') {
        const frame = document.getElementById('rm-spotify-iframe');
        if (frame && !frame.src) frame.src = activeSpotifyEmbed;
    } else if (tab === 'apple') {
        const frame = document.getElementById('rm-apple-iframe');
        if (frame && !frame.src) frame.src = activeAppleEmbed;
    }
}

/* Built-in Web Audio Ambient Soundscapes (Soft Rain, Fireplace, Quiet Library, Evening Breeze) */
function stopAmbientSound() {
    clearInterval(ambientCrackleTimer);
    ambientCrackleTimer = null;
    ambientActiveNodes.forEach(node => {
        try {
            if (typeof node.stop === 'function') node.stop();
            if (typeof node.disconnect === 'function') node.disconnect();
        } catch {
            // Ignore already-stopped nodes
        }
    });
    ambientActiveNodes = [];
    activeAmbientMode = null;
    document.querySelectorAll('[data-ambient]').forEach(btn => btn.classList.remove('active'));
    updateSoundTriggerLabel();
}

function createNoiseBuffer(ctx, type) {
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 4;
    const buffer = ctx.createBuffer(2, length, sampleRate);

    for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        let lastOut = 0;
        for (let i = 0; i < length; i++) {
            const white = Math.random() * 2 - 1;
            if (type === 'brown') {
                lastOut = (lastOut + 0.02 * white) / 1.02;
                data[i] = lastOut * 3.2;
            } else {
                b0 = 0.99886 * b0 + white * 0.0555179;
                b1 = 0.99332 * b1 + white * 0.0750759;
                b2 = 0.96900 * b2 + white * 0.1538520;
                b3 = 0.86650 * b3 + white * 0.3104856;
                b4 = 0.55000 * b4 + white * 0.5329522;
                b5 = -0.7616 * b5 - white * 0.0168980;
                data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.05;
                b6 = white * 0.115926;
            }
        }
    }
    return buffer;
}

function toggleAmbientSound(mode) {
    if (activeAmbientMode === mode) {
        stopAmbientSound();
        showToast('Ambient sound paused.');
        return;
    }

    stopAmbientSound();

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) {
        showToast('Web Audio is not supported in this browser.');
        return;
    }

    if (!ambientAudioCtx) {
        ambientAudioCtx = new AudioCtx();
    }
    if (ambientAudioCtx.state === 'suspended') {
        ambientAudioCtx.resume();
    }

    const volSlider = document.getElementById('rm-ambient-volume');
    const volume = (Number(volSlider?.value ?? 38) / 100) * 0.65;

    ambientMasterGain = ambientAudioCtx.createGain();
    ambientMasterGain.gain.setValueAtTime(0.001, ambientAudioCtx.currentTime);
    ambientMasterGain.gain.exponentialRampToValueAtTime(Math.max(0.001, volume), ambientAudioCtx.currentTime + 0.6);
    ambientMasterGain.connect(ambientAudioCtx.destination);

    const src = ambientAudioCtx.createBufferSource();
    src.buffer = createNoiseBuffer(ambientAudioCtx, mode === 'rain' || mode === 'breeze' ? 'pink' : 'brown');
    src.loop = true;

    const filter = ambientAudioCtx.createBiquadFilter();
    if (mode === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        filter.Q.value = 0.45;
    } else if (mode === 'fireplace') {
        filter.type = 'lowpass';
        filter.frequency.value = 260;
    } else if (mode === 'breeze') {
        filter.type = 'bandpass';
        filter.frequency.value = 540;
        filter.Q.value = 0.9;
        const lfo = ambientAudioCtx.createOscillator();
        const lfoGain = ambientAudioCtx.createGain();
        lfo.frequency.value = 0.14;
        lfoGain.gain.value = 220;
        lfo.connect(lfoGain);
        lfoGain.connect(filter.frequency);
        lfo.start();
        ambientActiveNodes.push(lfo, lfoGain);
    } else {
        filter.type = 'lowpass';
        filter.frequency.value = 420;
    }

    src.connect(filter);
    filter.connect(ambientMasterGain);
    src.start();
    ambientActiveNodes.push(src, filter, ambientMasterGain);

    if (mode === 'fireplace') {
        ambientCrackleTimer = setInterval(() => {
            if (!ambientAudioCtx || !ambientMasterGain || activeAmbientMode !== 'fireplace') return;
            if (Math.random() > 0.45) return;
            const osc = ambientAudioCtx.createOscillator();
            const g = ambientAudioCtx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = 1600 + Math.random() * 2400;
            const now = ambientAudioCtx.currentTime;
            g.gain.setValueAtTime(0.0001, now);
            g.gain.linearRampToValueAtTime(0.04 + Math.random() * 0.04, now + 0.004);
            g.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);
            osc.connect(g);
            g.connect(ambientMasterGain);
            osc.start(now);
            osc.stop(now + 0.04);
        }, 280);
    }

    activeAmbientMode = mode;
    document.querySelectorAll('[data-ambient]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.ambient === mode);
    });
    updateSoundTriggerLabel();
}

function updateAmbientVolume(val) {
    const pct = Math.max(0, Math.min(100, Number(val) || 0));
    const label = document.getElementById('rm-ambient-vol-val');
    if (label) label.textContent = `${pct}%`;
    if (ambientMasterGain && ambientAudioCtx) {
        ambientMasterGain.gain.setTargetAtTime((pct / 100) * 0.65, ambientAudioCtx.currentTime, 0.08);
    }
}

/* Serene Reading Sanctuary Lifecycle & Auto-Quiet Session Timer */
function openReadingMode(bookId = null) {
    readingModeOpen = true;
    const nightstand = library.filter(b => b.status === 'reading');
    if (bookId && library.some(b => b.id === bookId)) {
        readingModeBookId = bookId;
    } else if (readingModeBookId && library.some(b => b.id === readingModeBookId)) {
        // Keep current selection
    } else if (nightstand.length > 0) {
        readingModeBookId = nightstand[0].id;
    } else if (library.length > 0) {
        readingModeBookId = library[0].id;
    } else {
        readingModeBookId = null;
    }

    activeRmShelfTab = nightstand.length > 0 ? 'reading' : 'all';
    const searchEl = document.getElementById('rm-book-search');
    if (searchEl) searchEl.value = '';
    populateReadingModeSwitcher();
    renderReadingModeBook();
    initReadingModeMusic();
    renderReadingTimerDisplay();

    const overlay = document.getElementById('reading-mode-overlay');
    overlay.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    requestReadingFullscreen();
    syncReadingFullscreenUI();
}

function closeReadingMode() {
    if (!readingModeOpen) return;
    readingModeOpen = false;
    closeBookDrawer();
    closeSoundDrawer();
    pauseReadingTimer();
    stopAmbientSound();
    clearTimeout(sessionControlsTimer);
    exitReadingFullscreen();
    const overlay = document.getElementById('reading-mode-overlay');
    overlay.classList.remove('is-open', 'is-session-active', 'is-controls-revealed');
    document.body.style.overflow = '';
}

function setReadingModeTheme(theme, { persist = true } = {}) {
    const valid = ['paper', 'dusk', 'midnight', 'rainy'].includes(theme) ? theme : 'paper';
    const overlay = document.getElementById('reading-mode-overlay');
    if (overlay) overlay.dataset.rmTheme = valid;
    document.querySelectorAll('[data-rm-theme-btn]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.rmThemeBtn === valid);
    });
    if (persist) saveReadingModePrefs({ rmTheme: valid });
}

function revealSessionControlsTemporarily() {
    if (!readingTimerRunning) return;
    const overlay = document.getElementById('reading-mode-overlay');
    if (!overlay) return;
    overlay.classList.add('is-controls-revealed');
    clearTimeout(sessionControlsTimer);
    sessionControlsTimer = setTimeout(() => {
        if (readingTimerRunning && !soundDrawerOpen && !bookDrawerOpen) {
            overlay.classList.remove('is-controls-revealed');
        }
    }, 3200);
}

function populateReadingModeSwitcher() {
    syncReadingModeShelfTabs();
    renderReadingModeBookList();
    updateReadingModeCycleRow();
}

function updateReadingModeCycleRow() {
    const row = document.getElementById('rm-cycle-row');
    const indexEl = document.getElementById('rm-cycle-index');
    if (!row || !indexEl) return;

    const list = getReadingModeCycleBooks();
    if (list.length <= 1) {
        row.classList.add('hidden');
        return;
    }
    row.classList.remove('hidden');
    const idx = Math.max(0, list.findIndex(b => b.id === readingModeBookId));
    indexEl.textContent = `${idx + 1} / ${list.length}`;
}

function selectReadingModeBook(val) {
    const id = Number(val);
    if (!Number.isFinite(id)) return;
    readingModeBookId = id;
    renderReadingModeBook();
    populateReadingModeSwitcher();
    closeBookDrawer();
}

function renderReadingModeBook() {
    const book = library.find(b => b.id === readingModeBookId) || null;
    const coverStage = document.getElementById('rm-cover-stage');
    const kickerEl = document.getElementById('rm-book-kicker');
    const titleEl = document.getElementById('rm-book-title');
    const authorEl = document.getElementById('rm-book-author');
    const progressPanel = document.getElementById('rm-progress-panel');
    const progressTextEl = document.getElementById('rm-progress-text');
    const plusBtn = document.getElementById('rm-step-plus-btn');
    const openLink = document.getElementById('rm-open-link');
    const finishBtn = document.getElementById('rm-finish-btn');

    if (!book) {
        coverStage.innerHTML = '<div class="rm-cover-monogram" style="background: #F4C5D3">✦</div>';
        kickerEl.textContent = 'Reading Nook';
        titleEl.textContent = 'Pick a story to settle in';
        authorEl.textContent = 'Choose a title from your Nightstand to begin.';
        progressPanel.classList.add('hidden');
        openLink.classList.add('hidden');
        finishBtn.classList.add('hidden');
        return;
    }

    const format = getBookFormat(book);
    const formatMeta = getFormatMeta(format);
    const primaryGenre = (book.genres && book.genres[0]) || 'Fantasy';
    const mainColor = getGenreColor(primaryGenre);
    const safeCover = sanitizeSafeUrl(book.cover);
    const initial = escapeHtml((book.title || '?').trim().charAt(0).toUpperCase());

    if (safeCover) {
        coverStage.innerHTML = `<img src="${escapeHtml(safeCover)}" alt="Cover for ${escapeHtml(book.title)}" referrerpolicy="no-referrer">`;
    } else {
        coverStage.innerHTML = `<div class="rm-cover-monogram" style="background: ${mainColor}">${initial}</div>`;
    }

    const formatLabel = format === 'novel' && book.isSeries ? 'Novel Series' : formatMeta.label;
    const releasePart = format !== 'novel' && book.releaseStatus === 'ongoing' ? ' · Ongoing' : '';
    kickerEl.textContent = `${formatLabel}${releasePart}`;
    titleEl.textContent = book.title;
    authorEl.textContent = book.author || 'Unknown Author';

    const mode = getProgressMode(book);
    if (mode === 'none') {
        progressPanel.classList.add('hidden');
    } else {
        progressPanel.classList.remove('hidden');
        const current = Math.max(0, Math.floor(Number(book.progressCurrent) || 0));
        const total = Math.max(0, Math.floor(Number(book.progressTotal) || 0));
        const isPart = mode === 'part';
        progressTextEl.textContent = isPart
            ? (total > 0 ? `Part ${current || 1} of ${total}` : `Part ${current || 1}`)
            : (total > 0 ? `Ch. ${current} / ${total}` : `Ch. ${current}`);
        plusBtn.textContent = isPart ? '+1 Part' : '+1 ch';
    }

    const safeShopUrl = sanitizeSafeUrl(book.shopUrl) || getDefaultBookLink(book.title, book.author, format);
    openLink.href = safeShopUrl;
    openLink.classList.remove('hidden');
    finishBtn.classList.toggle('hidden', book.status === 'read');
    updateReadingModeCycleRow();
}

function adjustReadingModeProgress(delta) {
    if (!readingModeBookId) return;
    stepBookProgress(readingModeBookId, delta);
}

function openReadingModeProgressEdit() {
    if (!readingModeBookId) return;
    openProgressPrompt(readingModeBookId, { moveToReading: false });
}

function finishFromReadingMode() {
    if (!readingModeBookId) return;
    const targetId = readingModeBookId;
    closeReadingMode();
    openRatingModal(targetId);
}

function setReadingTimerPreset(minutes) {
    pauseReadingTimer();
    readingTimerPresetMin = minutes;
    readingTimerSeconds = minutes > 0 ? minutes * 60 : 0;
    document.querySelectorAll('[data-timer-mode]').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.timerMode) === minutes);
    });
    renderReadingTimerDisplay();
}

function renderReadingTimerDisplay() {
    const el = document.getElementById('rm-timer-display');
    if (!el) return;
    const mins = Math.floor(readingTimerSeconds / 60);
    const secs = readingTimerSeconds % 60;
    el.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function toggleReadingTimer() {
    if (readingTimerRunning) {
        pauseReadingTimer();
        return;
    }
    readingTimerRunning = true;
    closeBookDrawer();
    closeSoundDrawer();
    const overlay = document.getElementById('reading-mode-overlay');
    overlay?.classList.add('is-session-active');
    overlay?.classList.remove('is-controls-revealed');

    const btn = document.getElementById('rm-timer-toggle-btn');
    if (btn) btn.textContent = 'Pause';
    const dockPause = document.getElementById('rm-dock-pause-btn');
    if (dockPause) dockPause.textContent = 'Pause';

    readingTimerInterval = setInterval(() => {
        if (readingTimerPresetMin > 0) {
            if (readingTimerSeconds <= 1) {
                readingTimerSeconds = 0;
                renderReadingTimerDisplay();
                pauseReadingTimer();
                recordReadingActivity({ sessions: 1 });
                showToast('Session complete — hope you enjoyed your chapter.');
                return;
            }
            readingTimerSeconds -= 1;
        } else {
            readingTimerSeconds += 1;
        }
        renderReadingTimerDisplay();
    }, 1000);
}

function pauseReadingTimer() {
    const wasOpenSessionReady = readingTimerRunning && readingTimerPresetMin === 0 && readingTimerSeconds >= 60 && !readingSessionLoggedCurrent;
    readingTimerRunning = false;
    clearInterval(readingTimerInterval);
    readingTimerInterval = null;
    clearTimeout(sessionControlsTimer);

    if (wasOpenSessionReady) {
        readingSessionLoggedCurrent = true;
        recordReadingActivity({ sessions: 1 });
    }

    const overlay = document.getElementById('reading-mode-overlay');
    overlay?.classList.remove('is-session-active', 'is-controls-revealed');

    const btn = document.getElementById('rm-timer-toggle-btn');
    if (btn) btn.textContent = readingTimerSeconds > 0 && readingTimerPresetMin === 0 ? 'Resume Session' : 'Begin Session';
    const dockPause = document.getElementById('rm-dock-pause-btn');
    if (dockPause) dockPause.textContent = 'Resume';
}

function resetReadingTimer() {
    pauseReadingTimer();
    readingSessionLoggedCurrent = false;
    readingTimerSeconds = readingTimerPresetMin > 0 ? readingTimerPresetMin * 60 : 0;
    renderReadingTimerDisplay();
}

/* ==========================================================================
   Context-Aware Weekly Release Calendar (Ongoing Serialized Titles)
   ========================================================================== */
function loadReleaseCalendarMode() {
    try {
        const val = localStorage.getItem(CALENDAR_MODE_KEY);
        if (val === 'always' || val === 'hide' || val === 'auto') return val;
    } catch {
        // Ignore storage read errors
    }
    return 'auto';
}

function saveReleaseCalendarMode(mode) {
    releaseCalendarMode = mode === 'always' || mode === 'hide' ? mode : 'auto';
    try {
        localStorage.setItem(CALENDAR_MODE_KEY, releaseCalendarMode);
    } catch {
        // Ignore storage quota errors
    }
}

function getTodayWeekdayCode() {
    const jsDay = new Date().getDay();
    return (WEEKDAYS.find(d => d.jsDay === jsDay) || WEEKDAYS[0]).code;
}

function formatUpdateDaysShort(days) {
    const normalized = normalizeUpdateDays(days);
    return normalized
        .map(code => WEEKDAYS.find(d => d.code === code)?.short || code)
        .join(', ');
}

function getOngoingSerializedTitles() {
    return library.filter(book => {
        const format = getBookFormat(book);
        return format !== 'novel'
            && book.releaseStatus === 'ongoing'
            && book.status !== 'dnf';
    });
}

function getHiatusSerializedTitles() {
    return library.filter(book => {
        const format = getBookFormat(book);
        return format !== 'novel'
            && book.releaseStatus === 'hiatus'
            && book.status !== 'dnf';
    });
}

async function toggleBookHiatus(bookId) {
    const book = library.find(b => b.id === bookId);
    if (!book || getBookFormat(book) === 'novel') return;

    const nextRelease = book.releaseStatus === 'hiatus' ? 'ongoing' : 'hiatus';
    const updates = { releaseStatus: nextRelease };

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.updateBookDetails(currentUser.id, bookId, updates);
        } catch (err) {
            showToast(formatSyncError(err));
            return;
        }
    } else {
        library = library.map(b => (b.id === bookId ? { ...b, ...updates } : b));
        updateUI({ persist: true });
    }

    showToast(nextRelease === 'hiatus'
        ? `Marked "${book.title}" as on hiatus.`
        : `Resumed "${book.title}" as ongoing.`);
}

function setReleaseScheduleView(view) {
    releaseScheduleView = view === 'week' || view === 'hiatus' ? view : 'today';
    document.querySelectorAll('[data-release-view]').forEach(btn => {
        const active = btn.dataset.releaseView === releaseScheduleView;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    renderReleaseSchedule();
}

function renderReleaseSchedule() {
    const section = document.getElementById('release-schedule-section');
    const metaEl = document.getElementById('release-schedule-meta');
    const bodyEl = document.getElementById('release-schedule-body');
    const hiatusCountEl = document.getElementById('release-hiatus-count');
    if (!section || !bodyEl) return;

    const ongoing = getOngoingSerializedTitles();
    const hiatus = getHiatusSerializedTitles();
    const shouldShow = releaseCalendarMode === 'always'
        || (releaseCalendarMode === 'auto' && (ongoing.length > 0 || hiatus.length > 0));

    section.classList.toggle('hidden', !shouldShow);
    if (!shouldShow) return;

    if (hiatusCountEl) {
        hiatusCountEl.textContent = hiatus.length > 0 ? `(${hiatus.length})` : '';
    }

    const todayCode = getTodayWeekdayCode();
    const todayMeta = WEEKDAYS.find(d => d.code === todayCode) || WEEKDAYS[0];
    const scheduled = ongoing.filter(b => normalizeUpdateDays(b.updateDays).length > 0);
    const unscheduled = ongoing.filter(b => normalizeUpdateDays(b.updateDays).length === 0);
    const todayDrops = scheduled.filter(b => normalizeUpdateDays(b.updateDays).includes(todayCode));

    if (metaEl) {
        if (releaseScheduleView === 'hiatus') {
            metaEl.textContent = hiatus.length
                ? `${hiatus.length} serialized ${hiatus.length === 1 ? 'title' : 'titles'} paused on hiatus`
                : 'No titles currently on hiatus';
        } else if (!ongoing.length && hiatus.length > 0) {
            metaEl.textContent = `${todayMeta.full} · ${hiatus.length} on hiatus`;
        } else if (!ongoing.length) {
            metaEl.textContent = `${todayMeta.full} · No ongoing comics or webnovels tracked yet`;
        } else if (todayDrops.length > 0) {
            metaEl.textContent = `${todayMeta.full} · ${todayDrops.length} ${todayDrops.length === 1 ? 'title updates' : 'titles update'} today${hiatus.length ? ` · ${hiatus.length} on hiatus` : ''}`;
        } else {
            metaEl.textContent = `${todayMeta.full} · ${scheduled.length} scheduled across the week${hiatus.length ? ` · ${hiatus.length} on hiatus` : ''}`;
        }
    }

    let mainHtml = '';

    if (releaseScheduleView === 'hiatus') {
        if (hiatus.length > 0) {
            const rowsHtml = hiatus.map(book => {
                const format = getBookFormat(book);
                const formatLabel = getFormatMeta(format).label;
                const linkInfo = formatReadingLinkDisplay(book);
                const readLinkText = linkInfo.isCustom ? `${linkInfo.hostLabel} ↗` : 'Read ↗';
                const chLabel = book.progressCurrent > 0 ? `Paused at Ch. ${book.progressCurrent}` : 'Not started';
                const coverTint = getGenreColor((book.genres && book.genres[0]) || 'Fantasy');
                const safeCover = sanitizeSafeUrl(book.cover);
                const coverHtml = safeCover
                    ? `<img src="${escapeHtml(safeCover)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
                    : escapeHtml((book.title || '?').charAt(0).toUpperCase());
                const hiatusNoteHtml = book.hiatusNote
                    ? `<div class="release-hiatus-note">${escapeHtml(book.hiatusNote)}</div>`
                    : '';

                return `
                    <article class="release-hiatus-row">
                        <div class="release-drop-cover" style="background:${coverTint}" aria-hidden="true">${coverHtml}</div>
                        <div class="release-drop-info">
                            <h3 class="release-drop-title" title="${escapeHtml(book.title)}">${escapeHtml(book.title)}</h3>
                            <div class="release-drop-meta">
                                <span>${escapeHtml(formatLabel)}</span>
                                <span class="meta-sep" aria-hidden="true">·</span>
                                <span class="mono-num">${escapeHtml(chLabel)}</span>
                            </div>
                            ${hiatusNoteHtml}
                        </div>
                        <div class="release-drop-actions">
                            <button type="button" class="btn-secondary btn-compact" onclick="toggleBookHiatus(${book.id})" title="Mark back to ongoing">Resume</button>
                            <button type="button" class="btn-subtle btn-compact" onclick="openEditModal(${book.id})" title="Edit hiatus note">Note</button>
                            <a href="${escapeHtml(linkInfo.href)}" target="_blank" rel="noopener noreferrer" class="release-read-link" title="${escapeHtml(linkInfo.href)}">${escapeHtml(readLinkText)}</a>
                        </div>
                    </article>
                `;
            }).join('');
            mainHtml = `<div class="release-hiatus-list">${rowsHtml}</div>`;
        } else {
            mainHtml = `
                <div class="release-empty-day">
                    <span>No manhwa, manga, manhua, or webnovels are on hiatus right now. Use the Hiatus button on any ongoing card to park a paused series here.</span>
                </div>
            `;
        }
    } else if (releaseScheduleView === 'today') {
        if (todayDrops.length > 0) {
            const rowsHtml = todayDrops.map(book => {
                const format = getBookFormat(book);
                const formatLabel = getFormatMeta(format).label;
                const linkInfo = formatReadingLinkDisplay(book);
                const readLinkText = linkInfo.isCustom ? `${linkInfo.hostLabel} ↗` : 'Read ↗';
                const chLabel = book.progressCurrent > 0 ? `Ch. ${book.progressCurrent}` : 'Not started';
                const coverTint = getGenreColor((book.genres && book.genres[0]) || 'Fantasy');
                const safeCover = sanitizeSafeUrl(book.cover);
                const coverHtml = safeCover
                    ? `<img src="${escapeHtml(safeCover)}" alt="" loading="lazy" referrerpolicy="no-referrer">`
                    : escapeHtml((book.title || '?').charAt(0).toUpperCase());

                return `
                    <article class="release-drop-row">
                        <div class="release-drop-cover" style="background:${coverTint}" aria-hidden="true">${coverHtml}</div>
                        <div class="release-drop-info">
                            <h3 class="release-drop-title" title="${escapeHtml(book.title)}">${escapeHtml(book.title)}</h3>
                            <div class="release-drop-meta">
                                <span>${escapeHtml(formatLabel)}</span>
                                <span class="meta-sep" aria-hidden="true">·</span>
                                <span class="mono-num">${escapeHtml(chLabel)}</span>
                            </div>
                        </div>
                        <div class="release-drop-actions">
                            <button type="button" class="btn-secondary btn-compact mono-num" onclick="stepBookProgress(${book.id}, 1)" title="Mark next chapter read">+1 ch</button>
                            <a href="${escapeHtml(linkInfo.href)}" target="_blank" rel="noopener noreferrer" class="release-read-link" title="${escapeHtml(linkInfo.href)}">${escapeHtml(readLinkText)}</a>
                        </div>
                    </article>
                `;
            }).join('');
            mainHtml = `<div class="release-today-list">${rowsHtml}</div>`;
        } else if (scheduled.length > 0) {
            const todayIdx = WEEKDAYS.findIndex(d => d.code === todayCode);
            let nextDayMsg = 'No scheduled drops today.';
            for (let offset = 1; offset <= 6; offset++) {
                const candidate = WEEKDAYS[(todayIdx + offset) % 7];
                const count = scheduled.filter(b => normalizeUpdateDays(b.updateDays).includes(candidate.code)).length;
                if (count > 0) {
                    nextDayMsg = `No drops scheduled for ${todayMeta.full}. Next up: ${count} ${count === 1 ? 'title' : 'titles'} on ${candidate.full}.`;
                    break;
                }
            }
            mainHtml = `
                <div class="release-empty-day">
                    <span>${escapeHtml(nextDayMsg)}</span>
                    <button type="button" class="text-action" onclick="setReleaseScheduleView('week')">View full week</button>
                </div>
            `;
        } else {
            mainHtml = `
                <div class="release-empty-day">
                    <span>Assign an update day to any ongoing manhwa, manga, manhua, or webnovel to get one-click release links right here.</span>
                </div>
            `;
        }
    } else {
        const colsHtml = WEEKDAYS.map(day => {
            const isToday = day.code === todayCode;
            const dayBooks = scheduled.filter(b => normalizeUpdateDays(b.updateDays).includes(day.code));
            const itemsHtml = dayBooks.length
                ? dayBooks.map(book => {
                    const format = getBookFormat(book);
                    const readUrl = sanitizeSafeUrl(book.shopUrl) || getDefaultBookLink(book.title, book.author, format);
                    const chLabel = book.progressCurrent > 0 ? `Ch. ${book.progressCurrent}` : getFormatMeta(format).label;
                    return `
                        <div class="release-week-item">
                            <div class="release-week-item-title" title="${escapeHtml(book.title)}">${escapeHtml(book.title)}</div>
                            <div class="release-week-item-meta mono-num">${escapeHtml(chLabel)}</div>
                            <div class="release-week-item-actions">
                                <a href="${escapeHtml(readUrl)}" target="_blank" rel="noopener noreferrer" class="release-week-link">Read ↗</a>
                                <button type="button" class="release-week-ch-btn" onclick="stepBookProgress(${book.id}, 1)" title="Mark next chapter read">+1</button>
                            </div>
                        </div>
                    `;
                }).join('')
                : `<div class="release-day-none">—</div>`;

            return `
                <div class="release-day-col ${isToday ? 'is-today' : ''}">
                    <div class="release-day-col-head">
                        <span class="release-day-name">${day.short}${isToday ? ' <span class="release-day-today-tag">· Today</span>' : ''}</span>
                        <span class="release-day-count mono-num">${dayBooks.length || ''}</span>
                    </div>
                    <div class="release-day-items">${itemsHtml}</div>
                </div>
            `;
        }).join('');
        mainHtml = `<div class="release-week-grid">${colsHtml}</div>`;
    }

    const unscheduledHtml = releaseScheduleView !== 'hiatus' && unscheduled.length > 0
        ? `
            <div class="release-unscheduled">
                <span>Set update day for:</span>
                ${unscheduled.slice(0, 6).map(book => `<button type="button" class="release-unscheduled-btn" onclick="openEditModal(${book.id})">${escapeHtml(book.title)}</button>`).join('')}
                ${unscheduled.length > 6 ? `<span class="mono-num">+${unscheduled.length - 6} more</span>` : ''}
            </div>
        `
        : '';

    bodyEl.innerHTML = `${mainHtml}${unscheduledHtml}`;
}

/* ==========================================================================
   Quote Vault & Aesthetic Quote Card Studio
   ========================================================================== */
function normalizeQuoteEntryLocal(raw) {
    const id = String(raw?.id || `quote-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`).slice(0, 80);
    const text = String(raw?.text || '').trim().slice(0, 800);
    const bookTitle = String(raw?.bookTitle || '').trim().slice(0, 180);
    const bookAuthor = String(raw?.bookAuthor || '').trim().slice(0, 120);
    const speaker = String(raw?.speaker || '').trim().slice(0, 80);
    const marker = String(raw?.marker || '').trim().slice(0, 48);
    const style = QUOTE_CARD_THEMES[raw?.cardStyle] ? raw.cardStyle : 'linen';
    const rawBookId = Number(raw?.bookId);
    const bookId = Number.isFinite(rawBookId) && rawBookId >= 0 ? Math.floor(rawBookId) : 0;
    const now = Date.now();
    return {
        id,
        bookId,
        bookTitle,
        bookAuthor,
        text,
        speaker,
        marker,
        cardStyle: style,
        createdAt: Number.isFinite(Number(raw?.createdAt)) ? Number(raw.createdAt) : now,
        updatedAt: Number.isFinite(Number(raw?.updatedAt)) ? Number(raw.updatedAt) : now
    };
}

function loadGuestQuotes() {
    try {
        const raw = localStorage.getItem(QUOTES_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (!Array.isArray(parsed)) return [];
        return parsed
            .map(normalizeQuoteEntryLocal)
            .filter(q => q.text && q.bookTitle)
            .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
    } catch {
        return [];
    }
}

function saveGuestQuotes() {
    if (authProvider === 'google') return;
    if (authProvider === 'email' && authToken) {
        syncEmailQuotes(quotes);
        return;
    }
    try {
        localStorage.setItem(QUOTES_STORAGE_KEY, JSON.stringify(quotes));
    } catch {
        // Ignore storage quota errors
    }
}

async function loadEmailQuotes(guestQuotesToMigrate = []) {
    if (!authToken) return;
    try {
        const res = await fetch('/api/quotes', {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        if (!res.ok) return;
        const data = await res.json().catch(() => ({}));
        const remote = Array.isArray(data.quotes)
            ? data.quotes.map(normalizeQuoteEntryLocal).filter(q => q.text && q.bookTitle)
            : [];
        if (remote.length === 0 && guestQuotesToMigrate.length > 0) {
            quotes = guestQuotesToMigrate;
            await syncEmailQuotes(quotes);
        } else {
            quotes = remote.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        }
    } catch {
        // Non-fatal fallback
    }
}

async function syncEmailQuotes(list) {
    if (!authToken) return;
    try {
        await fetch('/api/quotes', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ quotes: list })
        });
    } catch {
        showToast('Could not sync quote vault right now.');
    }
}

function updateQuoteVaultBadge() {
    const labelEl = document.getElementById('quote-vault-count-label');
    if (labelEl) {
        labelEl.textContent = quotes.length > 0 ? `(${quotes.length})` : '';
    }
}

function openQuoteVault(prefillBookId = null) {
    populateQuoteBookSelects();
    populateQuoteVaultFilterSelect();
    updateQuoteVaultBadge();

    if (prefillBookId) {
        const book = library.find(b => b.id === prefillBookId);
        resetQuoteStudioForm({ keepOpen: true });
        if (book) {
            const selectEl = document.getElementById('quote-book-select');
            if (selectEl) selectEl.value = String(book.id);
            document.getElementById('quote-book-title').value = book.title || '';
            document.getElementById('quote-book-author').value = book.author || '';
            const markerInput = document.getElementById('quote-marker');
            if (markerInput && !markerInput.value) {
                markerInput.value = getDefaultJournalMarker(book);
            }
        }
        switchQuoteModalTab('studio');
    } else {
        switchQuoteModalTab(activeQuoteTab || 'studio');
    }

    renderQuoteCardPreview();
    renderQuoteVaultList();
    document.getElementById('quotes-overlay').classList.add('is-open');
}

function closeQuoteVault() {
    document.getElementById('quotes-overlay')?.classList.remove('is-open');
}

function switchQuoteModalTab(tab) {
    activeQuoteTab = tab === 'vault' ? 'vault' : 'studio';
    document.querySelectorAll('[data-quote-tab]').forEach(btn => {
        const active = btn.dataset.quoteTab === activeQuoteTab;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    document.getElementById('quote-panel-studio')?.classList.toggle('hidden', activeQuoteTab !== 'studio');
    document.getElementById('quote-panel-vault')?.classList.toggle('hidden', activeQuoteTab !== 'vault');
    if (activeQuoteTab === 'vault') {
        populateQuoteVaultFilterSelect();
        renderQuoteVaultList();
    } else {
        renderQuoteCardPreview();
    }
}

function populateQuoteBookSelects() {
    const selectEl = document.getElementById('quote-book-select');
    if (!selectEl) return;
    const prevValue = selectEl.value;
    const sorted = [...library].sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    selectEl.innerHTML = `<option value="">Choose a book or type custom title...</option>` + sorted
        .map(book => `<option value="${book.id}">${escapeHtml(book.title)}${book.author ? ` — ${escapeHtml(book.author)}` : ''}</option>`)
        .join('');
    if (prevValue && sorted.some(b => String(b.id) === prevValue)) {
        selectEl.value = prevValue;
    }
}

function populateQuoteVaultFilterSelect() {
    const filterEl = document.getElementById('quote-vault-book-filter');
    if (!filterEl) return;
    const prevValue = filterEl.value || 'all';
    const titles = Array.from(new Set(quotes.map(q => q.bookTitle).filter(Boolean)))
        .sort((a, b) => a.localeCompare(b));
    filterEl.innerHTML = `<option value="all">All titles (${quotes.length})</option>` + titles
        .map(title => `<option value="${escapeHtml(title)}">${escapeHtml(title)}</option>`)
        .join('');
    if (prevValue === 'all' || titles.includes(prevValue)) {
        filterEl.value = prevValue;
    }
}

function handleQuoteBookSelectChange() {
    const selectEl = document.getElementById('quote-book-select');
    const selectedId = Number(selectEl?.value || 0);
    if (!selectedId) {
        renderQuoteCardPreview();
        return;
    }
    const book = library.find(b => b.id === selectedId);
    if (!book) return;
    document.getElementById('quote-book-title').value = book.title || '';
    document.getElementById('quote-book-author').value = book.author || '';
    const markerInput = document.getElementById('quote-marker');
    if (markerInput && !markerInput.value.trim()) {
        markerInput.value = getDefaultJournalMarker(book);
    }
    renderQuoteCardPreview();
}

function selectQuoteCardStyle(style) {
    activeQuoteStyle = QUOTE_CARD_THEMES[style] ? style : 'linen';
    document.querySelectorAll('[data-quote-style]').forEach(btn => {
        const active = btn.dataset.quoteStyle === activeQuoteStyle;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
    });
    renderQuoteCardPreview();
}

function selectQuoteCardRatio(ratio) {
    activeQuoteRatio = QUOTE_CARD_RATIOS[ratio] ? ratio : 'square';
    document.querySelectorAll('[data-quote-ratio]').forEach(btn => {
        const active = btn.dataset.quoteRatio === activeQuoteRatio;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
    });
    renderQuoteCardPreview();
}

function getActiveQuoteFormData() {
    const bookIdVal = Number(document.getElementById('quote-book-select')?.value || 0);
    return {
        bookId: Number.isFinite(bookIdVal) && bookIdVal > 0 ? Math.floor(bookIdVal) : 0,
        bookTitle: (document.getElementById('quote-book-title')?.value || '').trim().slice(0, 180),
        bookAuthor: (document.getElementById('quote-book-author')?.value || '').trim().slice(0, 120),
        text: (document.getElementById('quote-text')?.value || '').trim().slice(0, 800),
        speaker: (document.getElementById('quote-speaker')?.value || '').trim().slice(0, 80),
        marker: (document.getElementById('quote-marker')?.value || '').trim().slice(0, 48),
        cardStyle: activeQuoteStyle
    };
}

function renderQuoteCardPreview() {
    const previewEl = document.getElementById('quote-card-preview');
    const charEl = document.getElementById('quote-char-count');
    if (!previewEl) return;

    const rawText = document.getElementById('quote-text')?.value || '';
    if (charEl) charEl.textContent = `${rawText.length} / 800`;

    const data = getActiveQuoteFormData();
    const displayText = data.text || '“The Beauty of the House is immeasurable; its Kindness infinite.”';
    const displayTitle = data.bookTitle || 'Piranesi';
    const metaParts = [data.bookAuthor || (!data.bookTitle ? 'Susanna Clarke' : ''), data.marker].filter(Boolean);
    const lengthClass = displayText.length <= 95 ? 'is-short' : (displayText.length >= 260 ? 'is-long' : '');

    previewEl.className = `quote-card-canvas theme-${activeQuoteStyle} ratio-${activeQuoteRatio}`;
    previewEl.innerHTML = `
        <div class="qc-top-mark" aria-hidden="true">“</div>
        <div class="qc-body">
            <p class="qc-text ${lengthClass}">${escapeHtml(displayText)}</p>
            ${data.speaker ? `<div class="qc-speaker">— ${escapeHtml(data.speaker)}</div>` : ''}
        </div>
        <div class="qc-footer">
            <div class="qc-source">
                <div class="qc-book-title">${escapeHtml(displayTitle)}</div>
                ${metaParts.length ? `<div class="qc-book-meta">${escapeHtml(metaParts.join(' · '))}</div>` : ''}
            </div>
            <div class="qc-colophon">the reading nook.</div>
        </div>
    `;
}

function resetQuoteStudioForm() {
    editingQuoteId = null;
    const selectEl = document.getElementById('quote-book-select');
    if (selectEl) selectEl.value = '';
    const titleEl = document.getElementById('quote-book-title');
    if (titleEl) titleEl.value = '';
    const authorEl = document.getElementById('quote-book-author');
    if (authorEl) authorEl.value = '';
    const textEl = document.getElementById('quote-text');
    if (textEl) textEl.value = '';
    const speakerEl = document.getElementById('quote-speaker');
    if (speakerEl) speakerEl.value = '';
    const markerEl = document.getElementById('quote-marker');
    if (markerEl) markerEl.value = '';

    const headingEl = document.getElementById('quote-form-heading');
    if (headingEl) headingEl.textContent = 'Craft a quote card';
    const saveBtn = document.getElementById('quote-save-btn');
    if (saveBtn) saveBtn.textContent = 'Save to Vault';
    document.getElementById('quote-cancel-edit-btn')?.classList.add('hidden');
    renderQuoteCardPreview();
}

function cancelEditQuote() {
    resetQuoteStudioForm();
}

async function handleQuoteSubmit(event) {
    event.preventDefault();
    const data = getActiveQuoteFormData();
    if (!data.bookTitle || !data.text) {
        showToast('Add a title and quote before saving.');
        return;
    }

    const saveBtn = document.getElementById('quote-save-btn');
    if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = editingQuoteId ? 'Updating...' : 'Saving...';
    }

    try {
        if (editingQuoteId) {
            if (authProvider === 'google' && currentUser && window.ReadingNookFirebase?.updateQuote) {
                await window.ReadingNookFirebase.updateQuote(currentUser.id, editingQuoteId, data);
            } else {
                quotes = quotes.map(q => q.id === editingQuoteId
                    ? { ...q, ...data, updatedAt: Date.now() }
                    : q);
                saveGuestQuotes();
            }
            showToast('Quote updated.');
            resetQuoteStudioForm();
        } else {
            const newQuote = normalizeQuoteEntryLocal({
                id: `quote-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                ...data,
                createdAt: Date.now(),
                updatedAt: Date.now()
            });
            if (authProvider === 'google' && currentUser && window.ReadingNookFirebase?.createQuote) {
                await window.ReadingNookFirebase.createQuote(currentUser.id, newQuote);
            } else {
                quotes.unshift(newQuote);
                saveGuestQuotes();
            }
            showToast('Saved quote to your vault.');
            document.getElementById('quote-text').value = '';
            document.getElementById('quote-speaker').value = '';
            renderQuoteCardPreview();
        }
        updateQuoteVaultBadge();
        populateQuoteVaultFilterSelect();
        renderQuoteVaultList();
    } catch (err) {
        showToast(formatSyncError(err));
    } finally {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = editingQuoteId ? 'Update Quote' : 'Save to Vault';
        }
    }
}

async function exportQuoteCardPng(quoteData, ratioKey = activeQuoteRatio) {
    if (typeof html2canvas !== 'function') {
        showToast('Export helper is still loading. Try again in a moment.');
        return;
    }
    const text = (quoteData?.text || '').trim();
    const bookTitle = (quoteData?.bookTitle || '').trim();
    if (!text) {
        showToast('Type a quote first to download a card.');
        return;
    }

    const theme = QUOTE_CARD_THEMES[quoteData.cardStyle] || QUOTE_CARD_THEMES.linen;
    const dims = QUOTE_CARD_RATIOS[ratioKey] || QUOTE_CARD_RATIOS.square;
    const metaParts = [quoteData.bookAuthor, quoteData.marker].filter(Boolean);
    const fontSize = text.length <= 95 ? '30px' : (text.length >= 260 ? '20px' : '25px');
    const lineHeight = text.length <= 95 ? '1.42' : '1.5';

    const exportNode = document.createElement('div');
    exportNode.style.cssText = [
        `width: ${dims.width}px`,
        `min-height: ${dims.height}px`,
        `padding: ${dims.padding}`,
        `background: ${theme.bg}`,
        `color: ${theme.ink}`,
        `border: 1px solid ${theme.border}`,
        'box-sizing: border-box',
        'display: flex',
        'flex-direction: column',
        'justify-content: space-between',
        'gap: 28px',
        'font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif',
        'position: fixed',
        'left: -9999px',
        'top: 0'
    ].join(';');

    exportNode.innerHTML = `
        <div style="font-family:'Fraunces', Georgia, serif; font-size:56px; line-height:0.65; color:${theme.accent};">“</div>
        <div style="flex:1; display:flex; flex-direction:column; justify-content:center; gap:16px;">
            <p style="margin:0; font-family:'Fraunces', Georgia, serif; font-size:${fontSize}; line-height:${lineHeight}; font-weight:400; letter-spacing:-0.01em; color:${theme.ink}; white-space:pre-wrap; word-break:break-word;">${escapeHtml(text)}</p>
            ${quoteData.speaker ? `<div style="font-size:15px; font-weight:600; color:${theme.accent};">— ${escapeHtml(quoteData.speaker)}</div>` : ''}
        </div>
        <div style="padding-top:18px; border-top:1px solid ${theme.rule}; display:flex; align-items:flex-end; justify-content:space-between; gap:18px;">
            <div style="min-width:0;">
                <div style="font-family:'Fraunces', Georgia, serif; font-size:18px; font-weight:500; color:${theme.ink}; line-height:1.25;">${escapeHtml(bookTitle || 'Untitled')}</div>
                ${metaParts.length ? `<div style="margin-top:4px; font-size:13px; color:${theme.muted};">${escapeHtml(metaParts.join(' · '))}</div>` : ''}
            </div>
            <div style="font-family:'Fraunces', Georgia, serif; font-size:13px; color:${theme.muted}; white-space:nowrap; flex-shrink:0;">the reading nook.</div>
        </div>
    `;

    document.body.appendChild(exportNode);
    try {
        const canvas = await html2canvas(exportNode, { scale: 2, backgroundColor: theme.bg });
        const slug = (bookTitle || 'quote')
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
            .slice(0, 36) || 'quote';
        const link = document.createElement('a');
        link.download = `reading-nook-${slug}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
        showToast(`Downloaded reading-nook-${slug}.png`);
    } catch {
        showToast('Could not export quote card.');
    } finally {
        document.body.removeChild(exportNode);
    }
}

async function exportActiveQuoteCard() {
    const data = getActiveQuoteFormData();
    const btn = document.getElementById('quote-export-btn');
    if (btn) {
        btn.disabled = true;
        btn.textContent = 'Exporting...';
    }
    try {
        await exportQuoteCardPng(data, activeQuoteRatio);
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.textContent = 'Download PNG';
        }
    }
}

async function copyActiveQuoteText() {
    const data = getActiveQuoteFormData();
    if (!data.text) {
        showToast('Type a quote first to copy.');
        return;
    }
    const attributionParts = [
        data.speaker ? `— ${data.speaker}` : '',
        data.bookTitle ? `${data.bookTitle}${data.bookAuthor ? ` by ${data.bookAuthor}` : ''}` : '',
        data.marker || ''
    ].filter(Boolean);
    const formatted = `“${data.text}”${attributionParts.length ? `\n${attributionParts.join(' · ')}` : ''}`;

    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(formatted);
            showToast('Quote copied to clipboard.');
        } else {
            showToast('Clipboard access is unavailable in this browser.');
        }
    } catch {
        showToast('Could not copy quote.');
    }
}

function renderQuoteVaultList() {
    const listEl = document.getElementById('quote-vault-list');
    if (!listEl) return;

    const query = (document.getElementById('quote-vault-search')?.value || '').trim().toLowerCase();
    const titleFilter = document.getElementById('quote-vault-book-filter')?.value || 'all';

    const filtered = quotes.filter(q => {
        if (titleFilter !== 'all' && q.bookTitle !== titleFilter) return false;
        if (!query) return true;
        return [q.text, q.bookTitle, q.bookAuthor, q.speaker, q.marker]
            .some(field => String(field || '').toLowerCase().includes(query));
    });

    if (!filtered.length) {
        listEl.innerHTML = `<div class="quote-vault-empty">${quotes.length
            ? 'No saved quotes match your search.'
            : 'Your quote vault is quiet. Craft a passage in Card Studio and save it here.'}</div>`;
        return;
    }

    listEl.innerHTML = filtered.map(q => {
        const safeId = escapeHtml(q.id);
        const metaParts = [
            q.speaker ? `— ${q.speaker}` : '',
            q.bookTitle,
            q.bookAuthor,
            q.marker
        ].filter(Boolean);

        return `
            <article class="quote-vault-item">
                <p class="quote-vault-text">“${escapeHtml(q.text)}”</p>
                <div class="quote-vault-footer">
                    <div class="quote-vault-meta">${metaParts.map(p => `<span>${escapeHtml(p)}</span>`).join('<span class="meta-sep" aria-hidden="true">·</span>')}</div>
                    <div class="quote-vault-actions">
                        <button type="button" class="btn-secondary btn-compact" onclick="exportSavedQuoteCard('${safeId}')">PNG</button>
                        <button type="button" class="btn-subtle btn-compact" onclick="openQuoteInStudio('${safeId}')">Style</button>
                        <button type="button" class="btn-subtle btn-compact" onclick="editSavedQuote('${safeId}')">Edit</button>
                        <button type="button" class="btn-subtle btn-compact btn-danger-subtle" onclick="deleteSavedQuote('${safeId}')">Delete</button>
                    </div>
                </div>
            </article>
        `;
    }).join('');
}

function loadQuoteIntoStudio(quote, { asEdit = false } = {}) {
    if (!quote) return;
    editingQuoteId = asEdit ? quote.id : null;
    populateQuoteBookSelects();
    const selectEl = document.getElementById('quote-book-select');
    if (selectEl) {
        selectEl.value = quote.bookId && library.some(b => b.id === quote.bookId) ? String(quote.bookId) : '';
    }
    document.getElementById('quote-book-title').value = quote.bookTitle || '';
    document.getElementById('quote-book-author').value = quote.bookAuthor || '';
    document.getElementById('quote-text').value = quote.text || '';
    document.getElementById('quote-speaker').value = quote.speaker || '';
    document.getElementById('quote-marker').value = quote.marker || '';
    selectQuoteCardStyle(quote.cardStyle || 'linen');

    const headingEl = document.getElementById('quote-form-heading');
    if (headingEl) headingEl.textContent = asEdit ? 'Edit saved quote' : 'Craft a quote card';
    const saveBtn = document.getElementById('quote-save-btn');
    if (saveBtn) saveBtn.textContent = asEdit ? 'Update Quote' : 'Save to Vault';
    document.getElementById('quote-cancel-edit-btn')?.classList.toggle('hidden', !asEdit);
    switchQuoteModalTab('studio');
    renderQuoteCardPreview();
}

function openQuoteInStudio(quoteId) {
    const quote = quotes.find(q => q.id === quoteId);
    if (!quote) return;
    loadQuoteIntoStudio(quote, { asEdit: false });
}

function editSavedQuote(quoteId) {
    const quote = quotes.find(q => q.id === quoteId);
    if (!quote) return;
    loadQuoteIntoStudio(quote, { asEdit: true });
}

async function exportSavedQuoteCard(quoteId) {
    const quote = quotes.find(q => q.id === quoteId);
    if (!quote) return;
    await exportQuoteCardPng(quote, activeQuoteRatio);
}

function deleteSavedQuote(quoteId) {
    const quote = quotes.find(q => q.id === quoteId);
    if (!quote) return;
    openConfirmModal(
        'Remove quote?',
        `Remove this quote from "${quote.bookTitle}"? This cannot be undone.`,
        'Remove',
        async () => {
            try {
                if (authProvider === 'google' && currentUser && window.ReadingNookFirebase?.deleteQuote) {
                    await window.ReadingNookFirebase.deleteQuote(currentUser.id, quoteId);
                } else {
                    quotes = quotes.filter(q => q.id !== quoteId);
                    saveGuestQuotes();
                }
                if (editingQuoteId === quoteId) {
                    resetQuoteStudioForm();
                }
                updateQuoteVaultBadge();
                populateQuoteVaultFilterSelect();
                renderQuoteVaultList();
                showToast('Quote removed.');
            } catch (err) {
                showToast(formatSyncError(err));
            }
        }
    );
}

/* ==========================================================================
   Daily Reading Streak & 26-Week Activity Heatmap
   ========================================================================== */
function getLocalDateKey(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

function parseLocalDateKey(dateKey) {
    if (typeof dateKey !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return null;
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Date(y, m - 1, d, 12, 0, 0, 0);
}

function shiftLocalDateKey(dateKey, deltaDays) {
    const dt = parseLocalDateKey(dateKey);
    if (!dt) return getLocalDateKey();
    dt.setDate(dt.getDate() + deltaDays);
    return getLocalDateKey(dt);
}

function normalizeActivityDayLocal(dateKey, raw) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(dateKey || ''))) return null;
    const chapters = Math.max(0, Math.min(9999, Math.floor(Number(raw?.chapters) || 0)));
    const journalEntries = Math.max(0, Math.min(999, Math.floor(Number(raw?.journalEntries) || 0)));
    const booksFinished = Math.max(0, Math.min(999, Math.floor(Number(raw?.booksFinished) || 0)));
    const sessions = Math.max(0, Math.min(999, Math.floor(Number(raw?.sessions) || 0)));
    if (chapters + journalEntries + booksFinished + sessions <= 0) return null;
    return {
        date: dateKey,
        chapters,
        journalEntries,
        booksFinished,
        sessions,
        updatedAt: Number.isFinite(Number(raw?.updatedAt)) ? Number(raw.updatedAt) : Date.now()
    };
}

function normalizeActivityMapLocal(rawMap) {
    const out = {};
    if (!rawMap || typeof rawMap !== 'object' || Array.isArray(rawMap)) return out;
    for (const [key, val] of Object.entries(rawMap)) {
        const clean = normalizeActivityDayLocal(key, val);
        if (clean) out[key] = clean;
    }
    return out;
}

function loadGuestActivityLog() {
    try {
        const raw = localStorage.getItem(ACTIVITY_STORAGE_KEY);
        if (!raw) return {};
        return normalizeActivityMapLocal(JSON.parse(raw));
    } catch {
        return {};
    }
}

function saveGuestActivityLog() {
    try {
        localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(activityLog));
    } catch {
        // Ignore storage quota issues
    }
}

async function syncEmailActivityLog() {
    if (authProvider !== 'email' || !authToken) return;
    try {
        await fetch('/api/activity', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ activity: activityLog })
        });
    } catch {
        // Non-fatal sync error
    }
}

async function loadEmailActivityLog(guestActivityToMerge = null) {
    if (authProvider !== 'email' || !authToken) return;
    try {
        const res = await fetch('/api/activity', {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = await res.json().catch(() => ({}));
        const remote = normalizeActivityMapLocal(data?.activity);
        if (Object.keys(remote).length === 0 && guestActivityToMerge && Object.keys(guestActivityToMerge).length > 0) {
            activityLog = normalizeActivityMapLocal(guestActivityToMerge);
            await syncEmailActivityLog();
        } else {
            activityLog = remote;
        }
    } catch {
        activityLog = guestActivityToMerge ? normalizeActivityMapLocal(guestActivityToMerge) : {};
    }
}

function getEffectiveActivityMap() {
    const merged = {};
    for (const [k, v] of Object.entries(activityLog || {})) {
        merged[k] = { ...v };
    }
    // Gently reflect historical finished dates on the heatmap even before chapter logs
    for (const book of library) {
        if (book.status !== 'read') continue;
        const finKey = normalizeIsoDateInput(book.finishedDate);
        if (!finKey) continue;
        if (!merged[finKey]) {
            merged[finKey] = {
                date: finKey,
                chapters: 0,
                journalEntries: 0,
                booksFinished: 1,
                sessions: 0,
                updatedAt: book.finishedAt || Date.now(),
                inferredOnly: true
            };
        } else if (merged[finKey].booksFinished === 0) {
            merged[finKey] = { ...merged[finKey], booksFinished: 1 };
        }
    }
    return merged;
}

function isActivityDayActive(entry) {
    if (!entry) return false;
    return (entry.chapters || 0) + (entry.journalEntries || 0) + (entry.booksFinished || 0) + (entry.sessions || 0) > 0;
}

function recordReadingActivity(deltas = {}) {
    const addChapters = Math.max(0, Math.min(500, Math.floor(Number(deltas.chapters) || 0)));
    const addJournals = Math.max(0, Math.min(50, Math.floor(Number(deltas.journalEntries) || 0)));
    const addFinished = Math.max(0, Math.min(50, Math.floor(Number(deltas.booksFinished) || 0)));
    const addSessions = Math.max(0, Math.min(50, Math.floor(Number(deltas.sessions) || 0)));
    if (addChapters + addJournals + addFinished + addSessions <= 0) return;

    const todayKey = getLocalDateKey();
    const prev = activityLog[todayKey] || {
        date: todayKey,
        chapters: 0,
        journalEntries: 0,
        booksFinished: 0,
        sessions: 0
    };

    activityLog = {
        ...activityLog,
        [todayKey]: {
            date: todayKey,
            chapters: Math.min(9999, (prev.chapters || 0) + addChapters),
            journalEntries: Math.min(999, (prev.journalEntries || 0) + addJournals),
            booksFinished: Math.min(999, (prev.booksFinished || 0) + addFinished),
            sessions: Math.min(999, (prev.sessions || 0) + addSessions),
            updatedAt: Date.now()
        }
    };

    renderHeaderStreak();
    renderActivityHeatmap();
    if (document.getElementById('wrapped-overlay')?.classList.contains('is-open')) {
        renderWrappedPreview();
    }

    if (authProvider === 'google' && currentUser && typeof window.ReadingNookFirebase?.logActivityDay === 'function') {
        window.ReadingNookFirebase.logActivityDay(currentUser.id, todayKey, {
            chapters: addChapters,
            journalEntries: addJournals,
            booksFinished: addFinished,
            sessions: addSessions
        }).catch(() => {
            // Non-fatal background sync error
        });
    } else if (authProvider === 'email' && authToken) {
        syncEmailActivityLog();
    } else {
        saveGuestActivityLog();
    }
}

function computeReadingStreakStats() {
    const map = getEffectiveActivityMap();
    const todayKey = getLocalDateKey();
    const yesterdayKey = shiftLocalDateKey(todayKey, -1);

    const loggedToday = isActivityDayActive(map[todayKey]);
    let currentStreak = 0;
    let cursor = loggedToday ? todayKey : (isActivityDayActive(map[yesterdayKey]) ? yesterdayKey : null);
    while (cursor && isActivityDayActive(map[cursor])) {
        currentStreak += 1;
        cursor = shiftLocalDateKey(cursor, -1);
    }

    const activeKeys = Object.keys(map)
        .filter(k => isActivityDayActive(map[k]))
        .sort();

    let longestStreak = 0;
    let running = 0;
    let prevKey = null;
    for (const key of activeKeys) {
        if (prevKey && shiftLocalDateKey(prevKey, 1) === key) {
            running += 1;
        } else {
            running = 1;
        }
        if (running > longestStreak) longestStreak = running;
        prevKey = key;
    }

    const cutoffKey = shiftLocalDateKey(todayKey, -181);
    let activeDays182 = 0;
    let chapters182 = 0;
    for (const key of activeKeys) {
        if (key >= cutoffKey && key <= todayKey) {
            activeDays182 += 1;
            chapters182 += map[key]?.chapters || 0;
        }
    }

    return {
        currentStreak,
        longestStreak,
        loggedToday,
        activeDays182,
        chapters182
    };
}

function renderHeaderStreak() {
    const btn = document.getElementById('streak-trigger-btn');
    const countEl = document.getElementById('header-streak-count');
    if (!btn || !countEl) return;

    const stats = computeReadingStreakStats();
    countEl.textContent = String(stats.currentStreak);
    btn.classList.toggle('is-active', stats.currentStreak > 0);

    const statusCopy = stats.currentStreak > 0
        ? (stats.loggedToday
            ? `${stats.currentStreak}-day reading streak · Active today`
            : `${stats.currentStreak}-day reading streak · Log a chapter or journal note today to keep it going`)
        : 'Start a daily reading streak by logging chapter progress or a journal note';

    btn.title = statusCopy;
    btn.setAttribute('aria-label', statusCopy);
}

function renderInsightsSummary() {
    const summaryEl = document.getElementById('insights-summary-text');
    if (!summaryEl) return;
    const stats = computeReadingStreakStats();
    const parts = [];
    if (stats.currentStreak > 0) {
        parts.push(`${stats.currentStreak}-day streak`);
    }
    if (stats.activeDays182 > 0) {
        parts.push(`${stats.activeDays182} active ${stats.activeDays182 === 1 ? 'day' : 'days'}`);
    }
    if (parts.length > 0) {
        parts.push('Format mix & heatmap');
        summaryEl.textContent = parts.join(' · ');
    } else {
        summaryEl.textContent = 'Format mix & 26-week reading rhythm';
    }
}

function setInsightsExpanded(expanded, { persist = true, renderCharts = true } = {}) {
    insightsExpanded = Boolean(expanded);
    if (persist) {
        try {
            localStorage.setItem(INSIGHTS_EXPANDED_KEY, String(insightsExpanded));
        } catch {
            // Ignore private-mode storage errors
        }
    }

    const body = document.getElementById('insights-collapsible-body');
    const toggleBtn = document.getElementById('insights-toggle-btn');
    const toggleLabel = document.getElementById('insights-toggle-label');

    if (body) body.classList.toggle('hidden', !insightsExpanded);
    if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', String(insightsExpanded));
        toggleBtn.classList.toggle('is-open', insightsExpanded);
    }
    if (toggleLabel) {
        toggleLabel.textContent = insightsExpanded ? 'Hide' : 'Show';
    }

    if (insightsExpanded && renderCharts) {
        renderFormatDistributionChart();
        renderActivityHeatmap();
        requestAnimationFrame(() => {
            window.dispatchEvent(new Event('resize'));
        });
    }
}

function toggleInsightsPanel() {
    setInsightsExpanded(!insightsExpanded, { persist: true, renderCharts: true });
}

function scrollToActivityHeatmap() {
    const wasCollapsed = !insightsExpanded;
    if (wasCollapsed) {
        setInsightsExpanded(true, { persist: true, renderCharts: true });
    }
    const section = document.getElementById('activity-heatmap-section');
    if (!section) return;
    requestAnimationFrame(() => {
        section.scrollIntoView({ behavior: 'smooth', block: 'center' });
        section.classList.add('is-highlighted');
        clearTimeout(heatmapHighlightTimer);
        heatmapHighlightTimer = setTimeout(() => {
            section.classList.remove('is-highlighted');
        }, 1600);
    });
}

function getHeatmapIntensityLevel(entry) {
    if (!entry) return 0;
    const score = (entry.chapters || 0)
        + (entry.journalEntries || 0) * 2
        + (entry.booksFinished || 0) * 3
        + (entry.sessions || 0) * 2;
    if (score <= 0) return 0;
    if (score <= 2) return 1;
    if (score <= 5) return 2;
    if (score <= 10) return 3;
    return 4;
}

function formatActivityDaySummary(dateKey, entry) {
    const dt = parseLocalDateKey(dateKey);
    const dateLabel = dt
        ? `${MONTH_SHORT_NAMES[dt.getMonth()]} ${dt.getDate()}, ${dt.getFullYear()}`
        : dateKey;
    if (!entry || !isActivityDayActive(entry)) {
        return `${dateLabel} · No reading logged`;
    }
    const parts = [];
    if (entry.chapters > 0) {
        parts.push(`${entry.chapters} ${entry.chapters === 1 ? 'chapter' : 'chapters'}`);
    }
    if (entry.journalEntries > 0) {
        parts.push(`${entry.journalEntries} ${entry.journalEntries === 1 ? 'journal note' : 'journal notes'}`);
    }
    if (entry.booksFinished > 0) {
        parts.push(`${entry.booksFinished} ${entry.booksFinished === 1 ? 'book finished' : 'books finished'}`);
    }
    if (entry.sessions > 0) {
        parts.push(`${entry.sessions} ${entry.sessions === 1 ? 'reading session' : 'reading sessions'}`);
    }
    return `${dateLabel} · ${parts.join(' · ')}`;
}

function inspectActivityDay(dateKey) {
    const captionEl = document.getElementById('activity-heatmap-caption');
    if (!captionEl) return;
    const map = getEffectiveActivityMap();
    captionEl.textContent = formatActivityDaySummary(dateKey, map[dateKey]);
}

function renderActivityHeatmap() {
    const gridEl = document.getElementById('activity-heatmap-grid');
    const monthsEl = document.getElementById('activity-heatmap-months');
    const summaryEl = document.getElementById('heatmap-summary-meta');
    if (!gridEl || !monthsEl) return;

    const map = getEffectiveActivityMap();
    const stats = computeReadingStreakStats();
    const todayKey = getLocalDateKey();

    if (summaryEl) {
        if (stats.activeDays182 === 0 && stats.currentStreak === 0) {
            summaryEl.innerHTML = 'Log chapter progress or add a journal reflection to spark your daily reading streak.';
        } else {
            const parts = [
                `<span class="${stats.currentStreak > 0 ? 'heatmap-summary-accent' : 'heatmap-summary-strong'} mono-num">${stats.currentStreak}-day streak</span>`,
                `<span class="meta-sep" aria-hidden="true">·</span>`,
                `<span>Longest <strong class="heatmap-summary-strong mono-num">${stats.longestStreak}d</strong></span>`,
                `<span class="meta-sep" aria-hidden="true">·</span>`,
                `<span><strong class="heatmap-summary-strong mono-num">${stats.activeDays182}</strong> active ${stats.activeDays182 === 1 ? 'day' : 'days'} (6 mo)</span>`
            ];
            if (stats.chapters182 > 0) {
                parts.push(`<span class="meta-sep" aria-hidden="true">·</span>`);
                parts.push(`<span><strong class="heatmap-summary-strong mono-num">${stats.chapters182}</strong> ${stats.chapters182 === 1 ? 'ch' : 'chs'} logged</span>`);
            }
            summaryEl.innerHTML = parts.join('');
        }
    }

    // Align 26 columns Mon (row 0) through Sun (row 6), ending on the Sunday of the current week
    const todayDate = parseLocalDateKey(todayKey);
    const mondayIdx = (todayDate.getDay() + 6) % 7; // Mon=0 ... Sun=6
    const daysToWeekEnd = 6 - mondayIdx;
    const endKey = shiftLocalDateKey(todayKey, daysToWeekEnd);
    const totalDays = 26 * 7;
    const startKey = shiftLocalDateKey(endKey, -(totalDays - 1));

    const monthLabels = new Array(26).fill('');
    let lastLabeledMonth = -1;
    const cellsHtml = [];

    for (let i = 0; i < totalDays; i++) {
        const key = shiftLocalDateKey(startKey, i);
        const colIdx = Math.floor(i / 7);
        const rowIdx = i % 7;
        const dt = parseLocalDateKey(key);
        if (rowIdx === 0 && dt) {
            const m = dt.getMonth();
            if (m !== lastLabeledMonth) {
                monthLabels[colIdx] = MONTH_SHORT_NAMES[m];
                lastLabeledMonth = m;
            }
        }

        const isFuture = key > todayKey;
        const isToday = key === todayKey;
        const entry = isFuture ? null : map[key];
        const level = isFuture ? 0 : getHeatmapIntensityLevel(entry);
        const label = isFuture ? '' : formatActivityDaySummary(key, entry);

        cellsHtml.push(`
            <button
                type="button"
                class="heatmap-cell lvl-${level}${isToday ? ' is-today' : ''}${isFuture ? ' is-future' : ''}"
                title="${escapeHtml(label)}"
                aria-label="${escapeHtml(label || key)}"
                onmouseenter="inspectActivityDay('${key}')"
                onfocus="inspectActivityDay('${key}')"
                onclick="inspectActivityDay('${key}')"
                ${isFuture ? 'tabindex="-1" disabled' : ''}
            ></button>
        `);
    }

    monthsEl.innerHTML = monthLabels
        .map(label => `<span class="heatmap-month-label">${escapeHtml(label)}</span>`)
        .join('');
    gridEl.innerHTML = cellsHtml.join('');
}

/* ==========================================================================
   Monthly & Yearly Reading Wrap-Up Card Studio ("Reading Wrapped")
   ========================================================================== */
function getBookFinishedYearMonth(book) {
    if (!book || book.status !== 'read') return null;
    const iso = normalizeIsoDateInput(book.finishedDate);
    if (iso) {
        const [y, m] = iso.split('-').map(Number);
        return { year: y, month: m - 1 };
    }
    if (Number.isFinite(Number(book.finishedAt)) && Number(book.finishedAt) > 0) {
        const dt = new Date(Number(book.finishedAt));
        if (!Number.isNaN(dt.getTime())) {
            return { year: dt.getFullYear(), month: dt.getMonth() };
        }
    }
    return null;
}

function getAvailableWrappedYears() {
    const nowYear = new Date().getFullYear();
    const yearSet = new Set([nowYear, nowYear - 1]);
    for (const book of library) {
        const ym = getBookFinishedYearMonth(book);
        if (ym && ym.year >= 2000 && ym.year <= nowYear + 1) {
            yearSet.add(ym.year);
        }
    }
    for (const dateKey of Object.keys(activityLog || {})) {
        const y = Number(dateKey.slice(0, 4));
        if (Number.isFinite(y) && y >= 2000 && y <= nowYear + 1) {
            yearSet.add(y);
        }
    }
    return Array.from(yearSet).sort((a, b) => b - a);
}

function populateWrappedSelectors() {
    const monthSelect = document.getElementById('wrapped-month-select');
    const yearSelect = document.getElementById('wrapped-year-select');
    if (monthSelect) {
        monthSelect.innerHTML = MONTH_NAMES
            .map((name, idx) => `<option value="${idx}">${name}</option>`)
            .join('');
        monthSelect.value = String(wrappedMonth);
    }
    if (yearSelect) {
        const years = getAvailableWrappedYears();
        if (!years.includes(wrappedYear)) wrappedYear = years[0];
        yearSelect.innerHTML = years
            .map(y => `<option value="${y}">${y}</option>`)
            .join('');
        yearSelect.value = String(wrappedYear);
    }
}

function openWrappedModal() {
    const now = new Date();
    wrappedYear = now.getFullYear();
    wrappedMonth = now.getMonth();
    populateWrappedSelectors();
    setWrappedPeriodMode(wrappedPeriodMode);
    selectWrappedCardStyle(wrappedStyle);
    document.getElementById('wrapped-overlay')?.classList.add('is-open');
}

function closeWrappedModal() {
    document.getElementById('wrapped-overlay')?.classList.remove('is-open');
}

function setWrappedPeriodMode(mode) {
    wrappedPeriodMode = mode === 'year' ? 'year' : 'month';
    document.querySelectorAll('[data-wrapped-period]').forEach(btn => {
        const active = btn.dataset.wrappedPeriod === wrappedPeriodMode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    const monthGroup = document.getElementById('wrapped-month-group');
    if (monthGroup) {
        monthGroup.classList.toggle('hidden', wrappedPeriodMode === 'year');
    }
    renderWrappedPreview();
}

function selectWrappedCardStyle(style) {
    wrappedStyle = QUOTE_CARD_THEMES[style] ? style : 'linen';
    document.querySelectorAll('[data-wrapped-style]').forEach(btn => {
        const active = btn.dataset.wrappedStyle === wrappedStyle;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-checked', String(active));
    });
    renderWrappedPreview();
}

function computeWrappedData() {
    const yearSelect = document.getElementById('wrapped-year-select');
    const monthSelect = document.getElementById('wrapped-month-select');
    const year = Number(yearSelect?.value) || wrappedYear || new Date().getFullYear();
    const month = monthSelect ? Number(monthSelect.value) : wrappedMonth;
    wrappedYear = year;
    wrappedMonth = Number.isFinite(month) ? month : new Date().getMonth();

    const isMonth = wrappedPeriodMode === 'month';
    const prefix = isMonth
        ? `${year}-${String(wrappedMonth + 1).padStart(2, '0')}-`
        : `${year}-`;

    const finishedBooks = library.filter(book => {
        const ym = getBookFinishedYearMonth(book);
        if (!ym) return false;
        return isMonth ? (ym.year === year && ym.month === wrappedMonth) : (ym.year === year);
    });

    const rated = finishedBooks.filter(b => normalizeHalfStar(b.rating) > 0);
    const avgRating = rated.length
        ? (rated.reduce((sum, b) => sum + normalizeHalfStar(b.rating), 0) / rated.length).toFixed(1)
        : '—';

    let chaptersLogged = 0;
    let journalCount = 0;
    let activeDays = 0;
    const effectiveMap = getEffectiveActivityMap();
    for (const [dateKey, entry] of Object.entries(effectiveMap)) {
        if (!dateKey.startsWith(prefix)) continue;
        if (isActivityDayActive(entry)) {
            activeDays += 1;
            chaptersLogged += entry.chapters || 0;
            journalCount += entry.journalEntries || 0;
        }
    }

    const standouts = [...finishedBooks]
        .sort((a, b) => {
            const diff = normalizeHalfStar(b.rating) - normalizeHalfStar(a.rating);
            if (diff !== 0) return diff;
            return (b.finishedAt || 0) - (a.finishedAt || 0);
        })
        .slice(0, 3);

    const genreCounts = new Map();
    const formatCounts = new Map();
    for (const b of finishedBooks) {
        const fmtLabel = getFormatMeta(getBookFormat(b)).plural;
        formatCounts.set(fmtLabel, (formatCounts.get(fmtLabel) || 0) + 1);
        for (const g of (Array.isArray(b.genres) ? b.genres : [])) {
            genreCounts.set(g, (genreCounts.get(g) || 0) + 1);
        }
    }

    const topGenres = Array.from(genreCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name]) => name);

    const formatSummary = Array.from(formatCounts.entries())
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([label, count]) => `${count} ${label}`);

    const streakStats = computeReadingStreakStats();
    const periodLabel = isMonth ? `${MONTH_NAMES[wrappedMonth]} ${year}` : `${year} in Reading`;

    return {
        isMonth,
        year,
        month: wrappedMonth,
        periodLabel,
        readerName: getActiveDisplayName(),
        finishedCount: finishedBooks.length,
        avgRating,
        chaptersLogged,
        journalCount,
        activeDays,
        standouts,
        topGenres,
        formatSummary,
        longestStreak: streakStats.longestStreak,
        currentStreak: streakStats.currentStreak
    };
}

function buildWrappedCardInnerHtml(data, { useMonogramCovers = false } = {}) {
    const kicker = data.isMonth ? 'Monthly Wrap-Up' : 'Yearly Wrap-Up';
    const thirdKpiVal = data.chaptersLogged > 0 ? String(data.chaptersLogged) : String(data.activeDays);
    const thirdKpiLabel = data.chaptersLogged > 0 ? 'Chapters logged' : 'Active days';

    let standoutsHtml = '';
    if (data.standouts.length > 0) {
        const rows = data.standouts.map(book => {
            const tint = getGenreColor((book.genres && book.genres[0]) || 'Fantasy');
            const safeCover = sanitizeSafeUrl(book.cover);
            const coverVisual = !useMonogramCovers && safeCover
                ? `<img src="${escapeHtml(safeCover)}" alt="" crossorigin="anonymous" referrerpolicy="no-referrer">`
                : escapeHtml((book.title || '?').charAt(0).toUpperCase());
            const rVal = normalizeHalfStar(book.rating);
            const metaParts = [getFormatMeta(getBookFormat(book)).label];
            if (rVal > 0) metaParts.push(`★ ${formatRatingNumber(rVal)}/5`);
            return `
                <div class="wc-standout-row">
                    <div class="wc-standout-cover" style="background:${tint}" aria-hidden="true">${coverVisual}</div>
                    <div class="wc-standout-info">
                        <div class="wc-standout-title">${escapeHtml(book.title)}</div>
                        <div class="wc-standout-meta">${escapeHtml(metaParts.join(' · '))}</div>
                    </div>
                </div>
            `;
        }).join('');
        standoutsHtml = `
            <div class="wc-section">
                <div class="wc-section-label">Standout ${data.standouts.length === 1 ? 'read' : 'reads'}</div>
                <div class="wc-standout-list">${rows}</div>
            </div>
        `;
    } else {
        standoutsHtml = `
            <div class="wc-section">
                <div class="wc-section-label">Shelf snapshot</div>
                <div class="wc-lines">No finished books dated in this ${data.isMonth ? 'month' : 'year'} yet — chapters and active reading days are still captured above.</div>
            </div>
        `;
    }

    const tasteParts = [];
    if (data.topGenres.length > 0) {
        tasteParts.push(`<div><strong>Top genres:</strong> ${escapeHtml(data.topGenres.join(' · '))}</div>`);
    }
    if (data.formatSummary.length > 0) {
        tasteParts.push(`<div><strong>Formats:</strong> ${escapeHtml(data.formatSummary.join(' · '))}</div>`);
    }
    const tasteHtml = tasteParts.length
        ? `<div class="wc-section"><div class="wc-lines">${tasteParts.join('')}</div></div>`
        : '';

    const footerMeta = data.longestStreak > 0
        ? `Best streak: ${data.longestStreak}d`
        : `${data.activeDays} active ${data.activeDays === 1 ? 'day' : 'days'}`;

    return `
        <div>
            <div class="wc-kicker">${escapeHtml(kicker)}</div>
            <h4 class="wc-headline">${escapeHtml(data.periodLabel)}</h4>
            <p class="wc-reader-sub">${escapeHtml(data.readerName)}'s shelf</p>
        </div>

        <div class="wc-kpi-grid">
            <div class="wc-kpi-box">
                <span class="wc-kpi-value mono-num">${data.finishedCount}</span>
                <span class="wc-kpi-label">${data.finishedCount === 1 ? 'Finished' : 'Finished'}</span>
            </div>
            <div class="wc-kpi-box">
                <span class="wc-kpi-value mono-num">${escapeHtml(data.avgRating)}</span>
                <span class="wc-kpi-label">Avg rating</span>
            </div>
            <div class="wc-kpi-box">
                <span class="wc-kpi-value mono-num">${escapeHtml(thirdKpiVal)}</span>
                <span class="wc-kpi-label">${escapeHtml(thirdKpiLabel)}</span>
            </div>
        </div>

        ${standoutsHtml}
        ${tasteHtml}

        <div class="wc-footer">
            <span>${escapeHtml(footerMeta)}</span>
            <span class="wc-colophon">the reading nook.</span>
        </div>
    `;
}

function renderWrappedPreview() {
    const previewEl = document.getElementById('wrapped-card-preview');
    const helperEl = document.getElementById('wrapped-helper-note');
    if (!previewEl) return;

    const data = computeWrappedData();
    previewEl.className = `wrapped-card-canvas theme-${wrappedStyle}`;
    previewEl.innerHTML = buildWrappedCardInnerHtml(data);

    if (helperEl) {
        if (data.finishedCount === 0) {
            helperEl.textContent = data.isMonth
                ? 'Tip: Finish a book or set its Finished date in Edit Details, or switch to Yearly for a wider view.'
                : 'Tip: Books finished with a date in this year appear automatically in your standout reads.';
        } else {
            helperEl.textContent = `Includes ${data.finishedCount} finished ${data.finishedCount === 1 ? 'title' : 'titles'}${data.chaptersLogged > 0 ? ` and ${data.chaptersLogged} logged chapters` : ''}.`;
        }
    }
}

async function exportWrappedCard() {
    if (typeof window.html2canvas !== 'function') {
        showToast('Card exporter is still loading — please try again in a moment.');
        return;
    }

    const exportBtn = document.getElementById('wrapped-export-btn');
    if (exportBtn) {
        exportBtn.disabled = true;
        exportBtn.textContent = 'Exporting...';
    }

    const data = computeWrappedData();
    const theme = QUOTE_CARD_THEMES[wrappedStyle] || QUOTE_CARD_THEMES.linen;

    const renderOffscreen = async (useMonogramCovers) => {
        const host = document.createElement('div');
        host.style.position = 'fixed';
        host.style.left = '-9999px';
        host.style.top = '0';
        host.style.width = '440px';
        host.style.zIndex = '-1';

        const card = document.createElement('div');
        card.className = `wrapped-card-canvas theme-${wrappedStyle}`;
        card.style.width = '440px';
        card.style.maxWidth = '440px';
        card.style.padding = '34px 32px 28px';
        card.style.background = theme.bg;
        card.style.color = theme.ink;
        card.style.borderColor = theme.border;
        card.innerHTML = buildWrappedCardInnerHtml(data, { useMonogramCovers });

        host.appendChild(card);
        document.body.appendChild(host);
        try {
            const canvas = await window.html2canvas(card, {
                scale: 2,
                backgroundColor: theme.bg,
                useCORS: true,
                allowTaint: false,
                logging: false
            });
            return canvas.toDataURL('image/png');
        } finally {
            document.body.removeChild(host);
        }
    };

    try {
        let dataUrl;
        try {
            dataUrl = await renderOffscreen(false);
        } catch {
            // Fallback cleanly to monogram covers if a third-party cover host blocks CORS
            dataUrl = await renderOffscreen(true);
        }

        const link = document.createElement('a');
        const slug = data.periodLabel.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        link.download = `reading-wrapup-${slug || 'card'}.png`;
        link.href = dataUrl;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('Reading wrap-up card downloaded.');
    } catch {
        showToast('Could not export the wrap-up card. Please try again.');
    } finally {
        if (exportBtn) {
            exportBtn.disabled = false;
            exportBtn.textContent = 'Download PNG';
        }
    }
}

async function copyWrappedSummary() {
    const data = computeWrappedData();
    const lines = [
        `${data.periodLabel} — ${data.readerName}'s Reading Wrap-Up`,
        `Finished: ${data.finishedCount} | Avg Rating: ${data.avgRating}${data.chaptersLogged > 0 ? ` | Chapters: ${data.chaptersLogged}` : ` | Active Days: ${data.activeDays}`}`
    ];
    if (data.standouts.length > 0) {
        lines.push('Standout reads:');
        for (const b of data.standouts) {
            const r = normalizeHalfStar(b.rating);
            lines.push(`• ${b.title}${r > 0 ? ` (${formatRatingNumber(r)}/5)` : ''}`);
        }
    }
    if (data.topGenres.length > 0) {
        lines.push(`Top genres: ${data.topGenres.join(', ')}`);
    }
    if (data.formatSummary.length > 0) {
        lines.push(`Formats: ${data.formatSummary.join(', ')}`);
    }
    const text = lines.join('\n');

    try {
        await navigator.clipboard.writeText(text);
        showToast('Wrap-up summary copied to clipboard.');
    } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Wrap-up summary copied to clipboard.');
    }
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
authHydratingHint = loadInitialAuthHydratingHint();
initGenrePicker();
handleComposerFormatChange();
syncReadViewButtons();
updateQuoteVaultBadge();
setInsightsExpanded(localStorage.getItem(INSIGHTS_EXPANDED_KEY) === 'true', { persist: false, renderCharts: false });
applyTheme(localStorage.getItem(THEME_KEY) || 'light');
updateAuthUI();
updateUI();
initFirebaseAuthListener();