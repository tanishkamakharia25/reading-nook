const STORAGE_KEY = 'myLibrary';
const THEME_KEY = 'theme';

const GENRE_COLORS = {
    'Fiction': '#CDE4FB',
    'Non-Fiction': '#CFE9DC',
    'Mystery': '#E3D5FA',
    'Romance': '#FAD2DF',
    'Academic': '#FCE0CC',
    'Thriller': '#C7DDF7',
    'Horror': '#F9CFC9',
    'Sci-Fi': '#D5F0D2',
    'Fantasy': '#F9EDCA',
    'Manhwa': '#CCEBF2',
    'Manhua': '#DDD6FB',
    'Dark': '#DDD8D3'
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
        cover: null,
        shopUrl: 'https://www.amazon.in/s?k=Piranesi%20Susanna%20Clarke',
        genres: ['Fantasy', 'Mystery'],
        status: 'reading',
        rating: 0,
        note: ''
    },
    {
        id: 1700000002,
        title: 'Before the Coffee Gets Cold',
        author: 'Toshikazu Kawaguchi',
        cover: null,
        shopUrl: 'https://www.amazon.in/s?k=Before%20the%20Coffee%20Gets%20Cold%20Toshikazu%20Kawaguchi',
        genres: ['Fiction', 'Fantasy'],
        status: 'tbr',
        rating: 0,
        note: ''
    },
    {
        id: 1700000003,
        title: 'The Secret History',
        author: 'Donna Tartt',
        cover: null,
        shopUrl: 'https://www.amazon.in/s?k=The%20Secret%20History%20Donna%20Tartt',
        genres: ['Dark', 'Academic'],
        status: 'read',
        rating: 5,
        note: 'Atmospheric, sharp, and impossible to put down.'
    }
];

let library = loadLibrary();
let currentBookId = null;
let selectedModalRating = 5;
let activeShelfFilter = 'all';
let activeGenreFilter = null;
let pendingConfirmAction = null;
let toastTimer = null;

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
    localStorage.setItem(STORAGE_KEY, JSON.stringify(library));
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
    document.getElementById('theme-icon-sun').classList.toggle('hidden', !isDark);
    document.getElementById('theme-icon-moon').classList.toggle('hidden', isDark);
    document.getElementById('theme-label').textContent = isDark ? 'Light' : 'Dark';
}

function toggleDarkMode() {
    const next = document.body.classList.contains('dark-mode') ? 'light' : 'dark';
    localStorage.setItem(THEME_KEY, next);
    applyTheme(next);
}

/* ==========================================================================
   Genre Checkboxes & Filter Index
   ========================================================================== */
function initGenrePicker() {
    const checkboxList = document.getElementById('checkbox-list');
    checkboxList.innerHTML = Object.entries(GENRE_COLORS)
        .map(([genre, hex]) => `
            <label class="genre-option" style="--genre-tint: ${hex}">
                <input type="checkbox" name="genre" value="${escapeHtml(genre)}" onchange="handleGenreCheckboxChange(this)">
                <span class="genre-swatch-dot" style="background: ${hex}" aria-hidden="true"></span>
                <span>${escapeHtml(genre)}</span>
            </label>
        `)
        .join('');
}

function handleGenreCheckboxChange(input) {
    input.closest('.genre-option').classList.toggle('is-selected', input.checked);
    updateGenreSelectedCount();
}

function updateGenreSelectedCount() {
    const count = document.querySelectorAll('input[name="genre"]:checked').length;
    const label = document.getElementById('genre-selected-count');
    label.textContent = count ? `${count} selected` : 'Optional';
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

    legend.innerHTML = Object.entries(GENRE_COLORS)
        .map(([genre, hex]) => {
            const count = counts[genre] || 0;
            const isActive = activeGenreFilter === genre;
            return `
                <button type="button" class="legend-item ${isActive ? 'active' : ''}" onclick="toggleGenreFilter('${escapeHtml(genre)}')">
                    <span class="legend-name-wrap">
                        <span class="genre-swatch-dot" style="background: ${hex}" aria-hidden="true"></span>
                        <span class="legend-name">${escapeHtml(genre)}</span>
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
   Book CRUD & Cover Fetch
   ========================================================================== */
async function fetchBookData(title, author) {
    try {
        const query = `${title} ${author === 'Unknown Author' ? '' : author}`.trim();
        const res = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&maxResults=1`);
        if (!res.ok) return null;
        const data = await res.json();
        const rawThumb = data.items?.[0]?.volumeInfo?.imageLinks?.thumbnail || null;
        return rawThumb ? rawThumb.replace(/^http:\/\//i, 'https://') : null;
    } catch {
        return null;
    }
}

async function handleAddBook(event) {
    event.preventDefault();
    await addBook();
}

async function addBook() {
    const titleInput = document.getElementById('title');
    const authorInput = document.getElementById('author');
    const statusSelect = document.getElementById('initial-status');
    const addBtn = document.getElementById('add-btn');

    const title = titleInput.value.trim();
    const author = authorInput.value.trim() || 'Unknown Author';
    const initialStatus = statusSelect.value || 'tbr';
    const selectedGenres = Array.from(document.querySelectorAll('input[name="genre"]:checked')).map(cb => cb.value);

    if (!title) {
        titleInput.focus();
        return;
    }

    addBtn.disabled = true;
    addBtn.textContent = 'Adding...';

    const cover = await fetchBookData(title, author);
    const shopUrl = `https://www.amazon.in/s?k=${encodeURIComponent(`${title} ${author}`)}`;

    library.unshift({
        id: Date.now(),
        title,
        author,
        cover,
        shopUrl,
        genres: selectedGenres.length ? selectedGenres : ['Fiction'],
        status: initialStatus,
        rating: 0,
        note: ''
    });

    titleInput.value = '';
    authorInput.value = '';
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

    updateUI();
    showToast(`Added "${title}" to ${initialStatus === 'reading' ? 'Nightstand' : 'TBR'}.`);
}

function loadSampleBooks() {
    if (library.length > 0) return;
    library = SAMPLE_BOOKS.map(b => ({ ...b, genres: [...b.genres] }));
    updateUI();
    showToast('Loaded starter stack.');
}

function moveStatus(id, newStatus) {
    if (newStatus === 'read') {
        openRatingModal(id);
        return;
    }

    const book = library.find(b => b.id === id);
    if (!book) return;

    library = library.map(b => (b.id === id ? { ...b, status: newStatus } : b));
    updateUI();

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
        () => {
            library = library.filter(b => b.id !== id);
            updateUI();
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
        () => {
            library = [];
            activeGenreFilter = null;
            localStorage.removeItem(STORAGE_KEY);
            updateUI();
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

function confirmRating() {
    const note = document.getElementById('rating-note').value.trim();
    const book = library.find(b => b.id === currentBookId);
    library = library.map(b =>
        b.id === currentBookId
            ? { ...b, status: 'read', rating: selectedModalRating, note }
            : b
    );
    closeRatingModal();
    updateUI();
    if (book) {
        showToast(`Saved ${selectedModalRating}/5 for "${book.title}".`);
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

function handleOverlayClick(event, type) {
    if (event.target !== event.currentTarget) return;
    if (type === 'rating') closeRatingModal();
    if (type === 'confirm') closeConfirmModal();
}

document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
        closeRatingModal();
        closeConfirmModal();
    }
});

/* ==========================================================================
   Rendering & Sorting
   ========================================================================== */
function getSortedFilteredBooks() {
    const query = document.getElementById('search-bar').value.trim().toLowerCase();
    const sortBy = document.getElementById('sort-by').value;

    const filtered = library.filter(book => {
        if (activeGenreFilter && !(book.genres || []).includes(activeGenreFilter)) {
            return false;
        }
        if (!query) return true;
        const haystack = [
            book.title || '',
            book.author || '',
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
        return b.id - a.id;
    });
}

function buildBookCoverHtml(book, mainColor) {
    const initial = escapeHtml((book.title || '?').trim().charAt(0).toUpperCase());
    const fallbackHtml = `<div class="paperback-cover" style="background: ${mainColor}"><span class="paperback-initial">${initial}</span></div>`;

    if (book.cover) {
        return `
            <div class="cover-frame" style="background: ${mainColor}">
                <img
                    src="${escapeHtml(book.cover)}"
                    alt="Cover for ${escapeHtml(book.title)}"
                    class="book-cover"
                    referrerpolicy="no-referrer"
                    onerror="this.replaceWith(createPaperbackFallback('${initial}', '${mainColor}'))"
                >
            </div>
        `;
    }

    return `<div class="cover-frame">${fallbackHtml}</div>`;
}

function createPaperbackFallback(initial, color) {
    const div = document.createElement('div');
    div.className = 'paperback-cover';
    div.style.background = color;
    const span = document.createElement('span');
    span.className = 'paperback-initial';
    span.textContent = initial;
    div.appendChild(span);
    return div;
}

function buildBookActionsHtml(book) {
    const buttons = [];

    if (book.status === 'tbr') {
        buttons.push(`<button type="button" class="card-btn card-btn-primary" onclick="moveStatus(${book.id}, 'reading')">Start Reading</button>`);
    } else if (book.status === 'reading') {
        buttons.push(`<button type="button" class="card-btn card-btn-primary" onclick="moveStatus(${book.id}, 'read')">Finish &amp; Rate</button>`);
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
        <a href="${escapeHtml(book.shopUrl)}" target="_blank" rel="noopener noreferrer" class="card-btn card-btn-icon" aria-label="Find ${escapeHtml(book.title)} online" title="Find book online">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M11.5 4.5H15.5V8.5M15.2 4.8L9.5 10.5M8 5.5H5.5C4.67 5.5 4 6.17 4 7V14.5C4 15.33 4.67 16 5.5 16H13C13.83 16 14.5 15.33 14.5 14.5V12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </a>
    `);

    buttons.push(`
        <button type="button" class="card-btn card-btn-icon card-btn-remove" onclick="requestDeleteBook(${book.id})" aria-label="Remove ${escapeHtml(book.title)}" title="Remove book">
            <svg viewBox="0 0 20 20" fill="none" aria-hidden="true">
                <path d="M4.5 6H15.5M8 6V4.5C8 4.22 8.22 4 8.5 4H11.5C11.78 4 12 4.22 12 4.5V6M6 6L6.7 15.1C6.75 15.61 7.18 16 7.7 16H12.3C12.82 16 13.25 15.61 13.3 15.1L14 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        </button>
    `);

    return buttons.join('');
}

function renderBookCard(book) {
    const primaryGenre = (book.genres && book.genres[0]) || 'Fiction';
    const mainColor = GENRE_COLORS[primaryGenre] || '#EAE1E6';
    const genreText = (book.genres || ['Fiction'])
        .map(g => {
            const swatch = GENRE_COLORS[g] || '#EAE1E6';
            return `<span><span class="genre-inline-swatch" style="background: ${swatch}" aria-hidden="true"></span>${escapeHtml(g)}</span>`;
        })
        .join('<span class="meta-sep" aria-hidden="true">·</span>');

    const ratingHtml = book.status === 'read' && book.rating
        ? `<span class="meta-sep" aria-hidden="true">·</span><button type="button" class="rating-inline-btn" onclick="openRatingModal(${book.id})">${book.rating}/5 ${escapeHtml(RATING_LABELS[book.rating] || '')}</button>`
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
                    <span class="book-author">${escapeHtml(book.author || 'Unknown Author')}</span>
                    <span class="meta-sep" aria-hidden="true">·</span>
                    ${genreText}
                    ${ratingHtml}
                </div>
                ${noteHtml}
            </div>
            <div class="book-actions">
                ${buildBookActionsHtml(book)}
            </div>
        </article>
    `;
}

function updateUI() {
    saveLibrary();

    const books = getSortedFilteredBooks();
    const buckets = { reading: [], tbr: [], read: [], dnf: [] };

    books.forEach(book => {
        if (buckets[book.status]) {
            buckets[book.status].push(book);
        }
    });

    const emptyCopy = {
        tbr: 'Your want-to-read library is empty. Add a book on the left.',
        reading: 'Nothing on the nightstand yet. Start a book from your TBR.',
        read: 'No finished books here yet.',
        dnf: 'No books left in between.'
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

    document.getElementById('progress-label').textContent = `${totalRead} of ${library.length} ${library.length === 1 ? 'book' : 'books'} finished`;
    document.getElementById('progress-pct').textContent = `${pct}%`;
    document.getElementById('progress-bar').style.width = `${pct}%`;
    document.getElementById('progress-track').setAttribute('aria-valuenow', String(pct));

    // Empty library welcome banner
    document.getElementById('empty-library-banner').classList.toggle('hidden', library.length > 0);

    // Active genre filter summary
    const filterSummary = document.getElementById('active-filter-summary');
    if (activeGenreFilter) {
        filterSummary.classList.remove('hidden');
        filterSummary.innerHTML = `Showing <strong>${escapeHtml(activeGenreFilter)}</strong> <button type="button" class="text-action" onclick="clearGenreFilter()">Clear</button>`;
    } else {
        filterSummary.classList.add('hidden');
        filterSummary.innerHTML = '';
    }

    renderGenreLegend();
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

    exportArea.innerHTML = `
        <div style="margin-bottom: 20px;">
            <div style="font-family:'Fraunces', Georgia, serif; font-size:24px; font-weight:500; color:#2C2636; letter-spacing:-0.02em;">the reading nook.</div>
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
   Bootstrap
   ========================================================================== */
initGenrePicker();
applyTheme(localStorage.getItem(THEME_KEY) || 'light');
updateUI();