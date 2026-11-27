const STORAGE_KEY = 'myLibrary';
const THEME_KEY = 'theme';
const GUEST_PROFILE_KEY = 'nookGuestProfile';

const CUTE_AVATARS = [
    { id: 'sleepy-cat', label: 'Sleepy Cat', src: '/src/assets/images/avatar_sleepy_cat_1795815007732.jpg' },
    { id: 'tea-bunny', label: 'Tea Bunny', src: '/src/assets/images/avatar_tea_bunny_1795815009126.jpg' },
    { id: 'bookish-fox', label: 'Bookish Fox', src: '/src/assets/images/avatar_bookish_fox_1795815007842.jpg' },
    { id: 'froggy-reader', label: 'Froggy', src: '/src/assets/images/avatar_froggy_reader_1795815008393.jpg' },
    { id: 'cloud-bear', label: 'Cloud Bear', src: '/src/assets/images/avatar_cloud_bear_1795815011327.jpg' },
    { id: 'moon-owl', label: 'Moon Owl', src: '/src/assets/images/avatar_moon_owl_1795815009934.jpg' }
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

const RATING_LABELS = {
    5: 'Perfection',
    4: 'Great',
    3: 'Decent',
    2: 'Not for me',
    1: 'Disliked'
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

let library = loadLibrary();
let currentBookId = null;
let editingBookId = null;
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
    if (typeof raw !== 'string' || !raw.trim()) return null;
    try {
        const parsed = new URL(raw.trim());
        if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
        parsed.protocol = 'https:';
        return parsed.toString();
    } catch {
        return null;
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
   Theme Management
   ========================================================================== */
function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('dark-mode', isDark);
    const lightBtn = document.getElementById('theme-btn-light');
    const darkBtn = document.getElementById('theme-btn-dark');
    if (lightBtn && darkBtn) {
        lightBtn.classList.toggle('active', !isDark);
        lightBtn.setAttribute('aria-pressed', String(!isDark));
        darkBtn.classList.toggle('active', isDark);
        darkBtn.setAttribute('aria-pressed', String(isDark));
    }
    renderFormatDistributionChart();
}

function setTheme(theme) {
    const normalized = theme === 'dark' ? 'dark' : 'light';
    localStorage.setItem(THEME_KEY, normalized);
    applyTheme(normalized);
}

function toggleDarkMode() {
    setTheme(document.body.classList.contains('dark-mode') ? 'light' : 'dark');
}

/* ==========================================================================
   Genre Checkboxes, Format Controls & Filter Index
   ========================================================================== */
function handleComposerFormatChange() {
    const format = document.getElementById('book-format')?.value || 'novel';
    const isNovel = format === 'novel';
    const seriesGroup = document.getElementById('composer-series-group');
    const releaseGroup = document.getElementById('composer-release-group');
    const releaseSelect = document.getElementById('release-status');
    if (seriesGroup) seriesGroup.classList.toggle('hidden', !isNovel);
    if (releaseGroup) releaseGroup.classList.toggle('hidden', isNovel);
    if (releaseSelect) releaseSelect.value = getFormatMeta(format).defaultRelease;
}

function initGenrePicker() {
    const checkboxList = document.getElementById('checkbox-list');
    checkboxList.innerHTML = GENRE_CATALOG
        .map(g => `
            <label class="genre-option" data-genre-cat="${g.category}" style="--genre-tint: ${g.color}">
                <input type="checkbox" name="genre" value="${escapeHtml(g.name)}" onchange="handleGenreCheckboxChange(this)">
                <span class="genre-swatch-dot" style="background: ${g.color}" aria-hidden="true"></span>
                <span>${escapeHtml(g.name)}</span>
            </label>
        `)
        .join('');
    applyComposerGenreCategory();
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
    document.querySelectorAll('#checkbox-list .genre-option').forEach(label => {
        const show = activeComposerGenreCat === 'all' || label.dataset.genreCat === activeComposerGenreCat;
        label.classList.toggle('hidden', !show);
    });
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
    const count = document.querySelectorAll('input[name="genre"]:checked').length;
    const label = document.getElementById('genre-selected-count');
    label.textContent = count ? `${count} / 6 selected` : 'Optional · up to 6';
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
    const counts = {};

    library.forEach(book => {
        (book.genres || []).forEach(g => {
            counts[g] = (counts[g] || 0) + 1;
        });
    });

    clearBtn.classList.toggle('hidden', !activeGenreFilter);

    const visibleGenres = GENRE_CATALOG.filter(g =>
        activeLegendGenreCat === 'all' || g.category === activeLegendGenreCat
    );

    legend.innerHTML = visibleGenres
        .map(g => {
            const count = counts[g.name] || 0;
            const isActive = activeGenreFilter === g.name;
            const safeGenreArg = escapeHtml(g.name).replace(/'/g, "\\'");
            return `
                <button type="button" class="legend-item ${isActive ? 'active' : ''}" onclick="toggleGenreFilter('${safeGenreArg}')">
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
    const content = headerBtn.nextElementSibling;
    if (content) {
        content.classList.toggle('is-collapsed', isCollapsed);
    }
}

function selectShelfFilter(shelf) {
    activeShelfFilter = shelf;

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
            });
        } catch (err) {
            showToast(formatSyncError(err));
            return;
        }
    } else {
        library = library.map(b => (b.id === bookId ? { ...b, progressCurrent: nextVal } : b));
        updateUI({ persist: true });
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
    const shopUrl = customUrl || getDefaultBookLink(title, author, format);

    const defaultGenre = format === 'novel' ? 'Literary Fiction' : 'Fantasy';

    const newBook = {
        id: Date.now(),
        title,
        author,
        format,
        isSeries,
        releaseStatus,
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
    document.querySelectorAll('input[name="genre"]').forEach(cb => {
        cb.checked = false;
        cb.closest('.genre-option').classList.remove('is-selected');
    });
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

async function moveStatus(id, newStatus) {
    if (newStatus === 'read') {
        openRatingModal(id);
        return;
    }

    const book = library.find(b => b.id === id);
    if (!book) return;

    // Ask-later flow: when moving a series novel or a manhwa/manhua/manga/webnovel to Nightstand, ask part or chapter
    if (newStatus === 'reading' && getProgressMode(book) !== 'none') {
        openProgressPrompt(id, { moveToReading: true });
        return;
    }

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.updateBookStatus(currentUser.id, id, newStatus);
        } catch (err) {
            showToast(formatSyncError(err));
            return;
        }
    } else {
        library = library.map(b => (b.id === id ? { ...b, status: newStatus } : b));
        updateUI({ persist: true });
    }

    const labels = {
        reading: 'Nightstand',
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
   Rating & Confirmation Modals
   ========================================================================== */
function openRatingModal(id) {
    const book = library.find(b => b.id === id);
    if (!book) return;

    currentBookId = id;
    selectedModalRating = book.rating > 0 ? book.rating : 5;
    document.getElementById('rating-book-subtitle').textContent = `${book.title} — ${book.author}`;
    document.getElementById('rating-note').value = book.note || '';
    selectRating(selectedModalRating);

    const overlay = document.getElementById('modal-overlay');
    overlay.classList.add('is-open');
    document.getElementById('rating-note').focus();
}

function selectRating(value) {
    selectedModalRating = value;
    document.querySelectorAll('.star-option').forEach(btn => {
        btn.classList.toggle('active', Number(btn.dataset.rating) === value);
    });
}

function closeRatingModal() {
    document.getElementById('modal-overlay').classList.remove('is-open');
    currentBookId = null;
}

async function confirmRating() {
    const note = document.getElementById('rating-note').value.trim();
    const bookId = currentBookId;
    const book = library.find(b => b.id === bookId);
    const ratingVal = selectedModalRating;

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.updateBookRating(currentUser.id, bookId, ratingVal, note);
        } catch (err) {
            showToast(formatSyncError(err));
            return;
        }
        closeRatingModal();
        if (book) {
            showToast(`Saved ${ratingVal}/5 for "${book.title}".`);
        }
        return;
    }

    library = library.map(b =>
        b.id === bookId
            ? { ...b, status: 'read', rating: ratingVal, note, finishedAt: b.finishedAt || Date.now() }
            : b
    );
    closeRatingModal();
    updateUI({ persist: true });
    if (book) {
        showToast(`Saved ${ratingVal}/5 for "${book.title}".`);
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
    document.getElementById('edit-shop-url').value = book.shopUrl || '';

    updateEditProgressVisibility();

    const bookGenres = new Set(Array.isArray(book.genres) ? book.genres : []);
    const listEl = document.getElementById('edit-checkbox-list');
    listEl.innerHTML = GENRE_CATALOG
        .map(g => {
            const checked = bookGenres.has(g.name);
            return `
                <label class="genre-option ${checked ? 'is-selected' : ''}" style="--genre-tint: ${g.color}">
                    <input type="checkbox" name="edit-genre" value="${escapeHtml(g.name)}" ${checked ? 'checked' : ''} onchange="handleEditGenreCheckboxChange(this)">
                    <span class="genre-swatch-dot" style="background: ${g.color}" aria-hidden="true"></span>
                    <span>${escapeHtml(g.name)}</span>
                </label>
            `;
        })
        .join('');
    updateEditGenreCount();

    document.getElementById('edit-overlay').classList.add('is-open');
}

function closeEditModal() {
    document.getElementById('edit-overlay').classList.remove('is-open');
    editingBookId = null;
}

function updateEditProgressVisibility() {
    const format = document.getElementById('edit-format')?.value || 'novel';
    const isNovel = format === 'novel';
    const isSeries = Boolean(document.getElementById('edit-is-series')?.checked);

    const releaseGroup = document.getElementById('edit-release-group');
    const seriesGroup = document.getElementById('edit-series-group');
    const progressFields = document.getElementById('edit-progress-fields');
    const curLabel = document.getElementById('edit-progress-current-label');
    const totLabel = document.getElementById('edit-progress-total-label');

    if (releaseGroup) releaseGroup.classList.toggle('hidden', isNovel);
    if (seriesGroup) seriesGroup.classList.toggle('hidden', !isNovel);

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
    const rawUrl = document.getElementById('edit-shop-url').value.trim();
    const shopUrl = sanitizeSafeUrl(rawUrl) || getDefaultBookLink(book.title, book.author, format);
    const selectedGenres = Array.from(document.querySelectorAll('input[name="edit-genre"]:checked'))
        .map(cb => cb.value)
        .slice(0, 6);
    const finalGenres = selectedGenres.length ? selectedGenres : (book.genres?.length ? book.genres : ['Fantasy']);

    const updates = {
        format,
        isSeries,
        releaseStatus,
        progressCurrent,
        progressTotal,
        genres: finalGenres,
        shopUrl
    };

    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    try {
        if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
            await window.ReadingNookFirebase.updateBookDetails(currentUser.id, book.id, updates);
        } else {
            library = library.map(b => (b.id === book.id ? { ...b, ...updates } : b));
            updateUI({ persist: true });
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
   Ask-Later Progress Prompt (Series Parts for Novels / Chapters for Comics)
   ========================================================================== */
function openProgressPrompt(bookId, { moveToReading = false } = {}) {
    const book = library.find(b => b.id === bookId);
    if (!book) return;

    const mode = getProgressMode(book);
    if (mode === 'none') return;

    progressPromptState = { bookId, moveToReading };
    const isPart = mode === 'part';

    document.getElementById('progress-prompt-title').textContent = isPart
        ? 'Which part of the series?'
        : 'Which chapter are you on?';
    document.getElementById('progress-prompt-subtitle').textContent = `${book.title} — ${book.author}`;
    document.getElementById('prompt-current-label').textContent = isPart ? 'Current book / part' : 'Current chapter';
    document.getElementById('prompt-total-label').textContent = isPart ? 'Total parts (opt.)' : 'Total chapters (opt.)';
    document.getElementById('prompt-save-btn').textContent = moveToReading ? 'Start Reading' : 'Save';
    document.getElementById('prompt-skip-btn').textContent = moveToReading ? 'Skip & Start' : 'Cancel';

    const curInput = document.getElementById('prompt-current');
    const totInput = document.getElementById('prompt-total');
    curInput.value = book.progressCurrent > 0 ? String(book.progressCurrent) : '1';
    totInput.value = book.progressTotal > 0 ? String(book.progressTotal) : '';

    document.getElementById('progress-prompt-overlay').classList.add('is-open');
    curInput.focus();
    curInput.select();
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

    if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
        try {
            await window.ReadingNookFirebase.updateBookStatus(currentUser.id, book.id, 'reading');
        } catch (err) {
            showToast(formatSyncError(err));
            return;
        }
    } else {
        library = library.map(b => (b.id === book.id ? { ...b, status: 'reading' } : b));
        updateUI({ persist: true });
    }
    showToast(`Moved "${book.title}" to Nightstand.`);
}

async function handleProgressPromptSubmit(event) {
    event.preventDefault();
    if (!progressPromptState) return;
    const { bookId, moveToReading } = progressPromptState;
    const book = library.find(b => b.id === bookId);
    if (!book) return;

    const saveBtn = document.getElementById('prompt-save-btn');
    const progressCurrent = Math.max(0, Math.min(99999, Math.floor(Number(document.getElementById('prompt-current').value) || 0)));
    const progressTotal = Math.max(0, Math.min(99999, Math.floor(Number(document.getElementById('prompt-total').value) || 0)));

    const updates = { progressCurrent, progressTotal };
    if (moveToReading) updates.status = 'reading';

    saveBtn.disabled = true;
    try {
        if (authProvider === 'google' && currentUser && window.ReadingNookFirebase) {
            await window.ReadingNookFirebase.updateBookDetails(currentUser.id, book.id, updates);
        } else {
            library = library.map(b => (b.id === book.id ? { ...b, ...updates } : b));
            updateUI({ persist: true });
        }
        closeProgressPrompt();
        if (readingModeOpen && readingModeBookId === book.id) {
            renderReadingModeBook();
        }
        const mode = getProgressMode(book);
        const progressLabel = mode === 'part' ? `Part ${progressCurrent}` : `Ch. ${progressCurrent}`;
        showToast(moveToReading
            ? `Started "${book.title}" at ${progressLabel}.`
            : `Updated "${book.title}" to ${progressLabel}.`);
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
    if (type === 'cover') closeCoverPicker();
    if (type === 'progress') closeProgressPrompt();
}

document.addEventListener('keydown', event => {
    const tag = (event.target?.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select';

    if (event.key === 'Escape') {
        const modalIds = ['modal-overlay', 'confirm-overlay', 'auth-overlay', 'profile-overlay', 'goal-overlay', 'edit-overlay', 'cover-picker-overlay', 'progress-prompt-overlay'];
        const anyModalOpen = modalIds.some(id => document.getElementById(id)?.classList.contains('is-open'));
        closeRatingModal();
        closeConfirmModal();
        closeAuthModal();
        closeProfileModal();
        closeGoalModal();
        closeEditModal();
        closeCoverPicker();
        closeProgressPrompt();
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
    const modalIds = ['modal-overlay', 'confirm-overlay', 'auth-overlay', 'profile-overlay', 'goal-overlay', 'edit-overlay', 'cover-picker-overlay', 'progress-prompt-overlay'];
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
    const msg = err instanceof Error ? err.message : String(err || '');
    if (msg.includes('Quota exceeded')) {
        return 'Daily Firestore free-tier quota reached. Quota resets tomorrow.';
    }
    return 'Could not save changes right now. Please try again.';
}

function updateAuthUI() {
    const loginBtn = document.getElementById('open-login-btn');
    const signOutBtn = document.getElementById('signout-btn');
    const avatarEl = document.getElementById('account-avatar');
    const nameEl = document.getElementById('account-name');
    const profile = getActiveProfile();

    renderAvatarIntoElement(avatarEl, profile);
    nameEl.textContent = profile.name;

    if (currentUser) {
        loginBtn.classList.add('hidden');
        signOutBtn.classList.remove('hidden');
    } else {
        loginBtn.classList.remove('hidden');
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
    const cleanName = nameInput.value.trim().slice(0, 80);
    if (!cleanName) {
        nameInput.focus();
        return;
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
}

function initFirebaseAuthListener() {
    if (!window.ReadingNookFirebase) return;
    window.ReadingNookFirebase.subscribeAuth(async fbUser => {
        if (!fbUser) {
            if (authProvider === 'google') {
                stopFirestoreSync();
                authProvider = null;
                currentUser = null;
                updateAuthUI();
                library = loadLibrary();
                updateUI();
            }
            return;
        }

        // Capture any guest books before switching to Firestore library
        const guestBooks = authProvider === null ? loadLibrary() : [];

        authToken = null;
        authProvider = 'google';
        currentUser = {
            id: fbUser.uid,
            name: fbUser.displayName || fbUser.email || 'Reader',
            email: fbUser.email || '',
            photoURL: fbUser.photoURL || '',
            avatarId: 'default',
            yearlyGoal: DEFAULT_YEARLY_GOAL
        };
        updateAuthUI();

        try {
            const savedProfile = await window.ReadingNookFirebase.ensureUserProfile(fbUser);
            if (savedProfile) {
                currentUser = {
                    ...currentUser,
                    name: savedProfile.displayName || currentUser.name,
                    photoURL: savedProfile.photoURL ?? currentUser.photoURL,
                    avatarId: savedProfile.avatarId || 'default',
                    yearlyGoal: normalizeYearlyGoal(savedProfile.yearlyGoal)
                };
                updateAuthUI();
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
    });
}

async function handleGoogleLogin() {
    if (!window.ReadingNookFirebase) {
        showAuthError('Google Sign-In is still initializing. Please try again.');
        return;
    }

    clearAuthError();
    const googleBtn = document.getElementById('google-login-btn');
    const originalHtml = googleBtn.innerHTML;
    googleBtn.disabled = true;
    googleBtn.textContent = 'Connecting to Google...';

    try {
        const user = await window.ReadingNookFirebase.signInWithGoogle();
        closeAuthModal();
        showToast(`Signed in as ${user.displayName || user.email || 'Reader'}.`);
    } catch (err) {
        const code = err?.code || '';
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
            clearAuthError();
        } else if (code === 'auth/popup-blocked') {
            showAuthError('Popup was blocked by your browser. Please allow popups and try again.');
        } else {
            showAuthError('Could not sign in with Google right now. Please try again.');
        }
    } finally {
        googleBtn.disabled = false;
        googleBtn.innerHTML = originalHtml;
    }
}

function openAuthModal(mode = 'login') {
    switchAuthMode(mode);
    document.getElementById('auth-form').reset();
    clearAuthError();
    document.getElementById('auth-overlay').classList.add('is-open');
    const focusTarget = mode === 'register'
        ? document.getElementById('auth-name')
        : document.getElementById('auth-email');
    focusTarget.focus();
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
    updateAuthUI();
    library = loadLibrary();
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
        ? { name, email, password, avatarId: guestProfile.avatarId, yearlyGoal: guestProfile.yearlyGoal, initialBooks: library }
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

        stopFirestoreSync();
        authProvider = 'email';
        authToken = data.token;
        currentUser = data.user;
        library = Array.isArray(data.books) ? data.books : [];

        closeAuthModal();
        updateAuthUI();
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

    buttons.push(`
        <button type="button" class="card-btn card-btn-icon" onclick="openEditModal(${book.id})" aria-label="Edit details for ${escapeHtml(book.title)}" title="Edit format, series &amp; genres">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M13.8 4.2a1.7 1.7 0 0 1 2.4 2.4L7.7 15.1 4.2 16l.9-3.5 8.7-8.3Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </button>
    `);

    const format = getBookFormat(book);
    const safeShopUrl = sanitizeSafeUrl(book.shopUrl) || getDefaultBookLink(book.title || '', book.author || '', format);

    buttons.push(`
        <a href="${escapeHtml(safeShopUrl)}" target="_blank" rel="noopener noreferrer" class="card-btn card-btn-icon" aria-label="Open reading link for ${escapeHtml(book.title)}" title="Open reading / info link">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M11.5 4.5H15.5V8.5M15.2 4.8L9.5 10.5M8 5.5H5.5C4.67 5.5 4 6.17 4 7V14.5C4 15.33 4.67 16 5.5 16H13C13.83 16 14.5 15.33 14.5 14.5V12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </a>
    `);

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
    const mode = getProgressMode(book);
    if (mode === 'none') return '';

    const current = Math.max(0, Math.floor(Number(book.progressCurrent) || 0));
    const total = Math.max(0, Math.floor(Number(book.progressTotal) || 0));
    const shouldShow = book.status === 'reading' || current > 0;
    if (!shouldShow) return '';

    const isPart = mode === 'part';
    let progressText;
    if (current > 0) {
        progressText = isPart
            ? (total > 0 ? `Part ${current} of ${total}` : `Part ${current}`)
            : (total > 0 ? `Ch. ${current} / ${total}` : `Ch. ${current}`);
    } else {
        progressText = isPart ? 'Set series part' : 'Set chapter';
    }

    const pct = total > 0 && current > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
    const barHtml = total > 0 && current > 0
        ? `<span class="progress-mini-track" aria-hidden="true"><span class="progress-mini-fill" style="width: ${pct}%"></span></span>`
        : '';

    const stepLabel = isPart ? '+1 Part' : '+1 ch';
    const stepBtnHtml = book.status === 'reading'
        ? `<button type="button" class="progress-step-btn" onclick="stepBookProgress(${book.id}, 1)" title="Increment ${isPart ? 'series part' : 'chapter'}">${stepLabel}</button>`
        : '';

    return `
        <div class="book-progress-row">
            <button type="button" class="book-progress-trigger mono-num" onclick="openProgressPrompt(${book.id})" title="Click to update ${isPart ? 'series part' : 'chapter'}">
                <span>${progressText}</span>
                ${barHtml}
            </button>
            ${stepBtnHtml}
        </div>
    `;
}

function renderBookCard(book) {
    const format = getBookFormat(book);
    const formatMeta = getFormatMeta(format);
    const formatDisplay = format === 'novel' && book.isSeries ? 'Novel Series' : formatMeta.label;
    const primaryGenre = (book.genres && book.genres[0]) || 'Fantasy';
    const mainColor = GENRE_COLORS[primaryGenre] || '#EAE1E6';
    const genreText = (book.genres || ['Fantasy'])
        .map(g => {
            const swatch = GENRE_COLORS[g] || '#EAE1E6';
            return `<span><span class="genre-inline-swatch" style="background: ${swatch}" aria-hidden="true"></span>${escapeHtml(g)}</span>`;
        })
        .join('<span class="meta-sep" aria-hidden="true">·</span>');

    const releaseHtml = format !== 'novel' && book.releaseStatus === 'ongoing'
        ? `<span class="meta-sep" aria-hidden="true">·</span><span class="book-release-state">Ongoing</span>`
        : format !== 'novel' && book.releaseStatus === 'hiatus'
            ? `<span class="meta-sep" aria-hidden="true">·</span><span class="book-release-state is-hiatus">Hiatus</span>`
            : '';

    const ratingHtml = book.status === 'read' && book.rating
        ? `<span class="meta-sep" aria-hidden="true">·</span><button type="button" class="rating-inline-btn" onclick="openRatingModal(${book.id})">${book.rating}/5 ${escapeHtml(RATING_LABELS[book.rating] || '')}</button>`
        : '';

    const progressHtml = buildBookProgressHtml(book);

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
                    <span class="meta-sep" aria-hidden="true">·</span>
                    ${genreText}
                    ${ratingHtml}
                </div>
                ${progressHtml}
                ${noteHtml}
            </div>
            <div class="book-actions">
                ${buildBookActionsHtml(book)}
            </div>
        </article>
    `;
}

function updateUI({ persist = false } = {}) {
    if (persist) {
        saveLibrary();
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
        container.innerHTML = items.length
            ? items.map(renderBookCard).join('')
            : `<p class="empty-shelf-note">${emptyCopy[shelf]}</p>`;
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
    renderFormatDistributionChart();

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

function renderFormatDistributionChart() {
    const container = document.getElementById('format-distribution-root');
    if (!container || !window.ReadingNookFormatChart?.render) return;
    window.ReadingNookFormatChart.render(container, {
        books: library,
        activeFormat: activeFormatFilter,
        isDark: document.body.classList.contains('dark-mode'),
        onSelectFormat: toggleFormatFilterFromChart,
    });
}

/* ==========================================================================
   Shareable Pastel Favorites Card
   ========================================================================== */
async function shareShelf() {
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
        const tint = GENRE_COLORS[(book.genres && book.genres[0]) || 'Fiction'] || '#FAD2DF';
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
        const tint = GENRE_COLORS[primaryGenre] || '#EAE1E6';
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
    const mainColor = GENRE_COLORS[primaryGenre] || '#EAE1E6';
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
    readingTimerRunning = false;
    clearInterval(readingTimerInterval);
    readingTimerInterval = null;
    clearTimeout(sessionControlsTimer);

    const overlay = document.getElementById('reading-mode-overlay');
    overlay?.classList.remove('is-session-active', 'is-controls-revealed');

    const btn = document.getElementById('rm-timer-toggle-btn');
    if (btn) btn.textContent = readingTimerSeconds > 0 && readingTimerPresetMin === 0 ? 'Resume Session' : 'Begin Session';
    const dockPause = document.getElementById('rm-dock-pause-btn');
    if (dockPause) dockPause.textContent = 'Resume';
}

function resetReadingTimer() {
    pauseReadingTimer();
    readingTimerSeconds = readingTimerPresetMin > 0 ? readingTimerPresetMin * 60 : 0;
    renderReadingTimerDisplay();
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
initGenrePicker();
handleComposerFormatChange();
applyTheme(localStorage.getItem(THEME_KEY) || 'light');
updateAuthUI();
updateUI();
initFirebaseAuthListener();