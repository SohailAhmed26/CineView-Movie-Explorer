const API_KEY = '6fa09de0c7adb5427cc0416290773fee';
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_500 = 'https://image.tmdb.org/t/p/w500';
const IMG_780 = 'https://image.tmdb.org/t/p/w780';
const IMG_185 = 'https://image.tmdb.org/t/p/w185';

const GENRES = [
    { id: 28, name: 'Action', icon: '💥' },
    { id: 12, name: 'Adventure', icon: '🗺️' },
    { id: 16, name: 'Animation', icon: '🎨' },
    { id: 35, name: 'Comedy', icon: '😂' },
    { id: 80, name: 'Crime', icon: '🔫' },
    { id: 99, name: 'Documentary', icon: '📽️' },
    { id: 18, name: 'Drama', icon: '🎭' },
    { id: 10751, name: 'Family', icon: '👨‍👩‍👧' },
    { id: 14, name: 'Fantasy', icon: '🧙' },
    { id: 36, name: 'History', icon: '📜' },
    { id: 27, name: 'Horror', icon: '👻' },
    { id: 10402, name: 'Music', icon: '🎵' },
    { id: 9648, name: 'Mystery', icon: '🔍' },
    { id: 10749, name: 'Romance', icon: '❤️' },
    { id: 878, name: 'Sci-Fi', icon: '🚀' },
    { id: 53, name: 'Thriller', icon: '😱' },
    { id: 10752, name: 'War', icon: '⚔️' },
    { id: 37, name: 'Western', icon: '🤠' },
];

const grid = document.getElementById('movie-grid');
const paginationEl = document.getElementById('pagination');
const sectionLbl = document.getElementById('section-label');
const overlay = document.getElementById('overlay');
const modal = document.getElementById('modal');
const modalInner = document.getElementById('modal-inner');
const modalClose = document.getElementById('modal-close');

const navHome = document.getElementById('nav-home');
const navPopular = document.getElementById('nav-popular');
const navTopRated = document.getElementById('nav-toprated');
const desktopCatBtn = document.getElementById('desktop-cat-btn');
const desktopCatDropdown = document.getElementById('desktop-cat-dropdown');
const desktopCatWrapper = document.getElementById('desktop-cat-wrapper');
const desktopSearchInput = document.getElementById('desktop-search-input');
const desktopSearchBtn = document.getElementById('desktop-search-btn');

const hamburger = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
const mobHome = document.getElementById('mob-home');
const mobPopular = document.getElementById('mob-popular');
const mobTopRated = document.getElementById('mob-toprated');
const mobCatBtn = document.getElementById('mob-cat-btn');
const mobCatGrid = document.getElementById('mob-cat-grid');
const mobSearchInput = document.getElementById('mob-search-input');
const mobSearchBtn = document.getElementById('mob-search-btn');

let currentPage = 1;
let totalPages = 1;
let currentEndpoint = '/movie/popular';
let currentLabel = 'Popular Movies';
let currentQuery = '';
let currentGenreId = null;
let mode = 'browse';

hamburger.addEventListener('click', (e) => {
    e.stopPropagation();
    hamburger.classList.toggle('open');
    mobileMenu.classList.toggle('open');
});

function closeMobileMenu() {
    hamburger.classList.remove('open');
    mobileMenu.classList.remove('open');
}

document.addEventListener('click', (e) => {
    if (!mobileMenu.contains(e.target) && !hamburger.contains(e.target)) {
        closeMobileMenu();
    }
});

mobCatBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    mobCatBtn.classList.toggle('open');
    mobCatGrid.classList.toggle('open');
});

desktopCatBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = desktopCatDropdown.classList.contains('open');
    desktopCatDropdown.classList.toggle('open', !isOpen);
    desktopCatBtn.classList.toggle('open', !isOpen);
});

document.addEventListener('click', (e) => {
    if (!desktopCatWrapper.contains(e.target)) {
        desktopCatDropdown.classList.remove('open');
        desktopCatBtn.classList.remove('open');
    }
});

function makeCatItem(g, isMobile) {
    const item = document.createElement('div');
    item.className = 'cat-item';
    item.dataset.id = g.id;

    const icon = document.createElement('span');
    icon.className = 'cat-icon';
    icon.textContent = g.icon;

    const name = document.createElement('span');
    name.textContent = g.name;

    item.appendChild(icon);
    item.appendChild(name);

    item.addEventListener('click', () => {
        selectGenre(g.id, g.name, g.icon);
        if (isMobile) closeMobileMenu();
    });
    return item;
}

function buildGenreLists() {
    GENRES.forEach(g => {
        desktopCatDropdown.appendChild(makeCatItem(g, false));
        mobCatGrid.appendChild(makeCatItem(g, true));
    });
}

function selectGenre(id, name, icon) {
    currentGenreId = id;
    mode = 'genre';
    currentPage = 1;

    desktopCatDropdown.classList.remove('open');
    desktopCatBtn.classList.remove('open');

    document.querySelectorAll('.cat-item').forEach(el => {
        el.classList.toggle('selected', Number(el.dataset.id) === id);
    });

    clearActiveNav();
    desktopCatBtn.classList.add('active');
    mobCatBtn.classList.add('active');

    loadGenreMovies(id, `${icon} ${name}`, 1);
}

function clearActiveNav() {
    [navHome, navPopular, navTopRated, mobHome, mobPopular, mobTopRated].forEach(n => {
        if (n) n.classList.remove('active');
    });
    desktopCatBtn.classList.remove('active');
    mobCatBtn.classList.remove('active');
    document.querySelectorAll('.cat-item').forEach(el => el.classList.remove('selected'));
}

function setActiveNav(label) {
    clearActiveNav();
    if (label === 'Popular Movies') {
        navPopular.classList.add('active');
        mobPopular.classList.add('active');
    } else if (label === 'Top Rated Movies') {
        navTopRated.classList.add('active');
        mobTopRated.classList.add('active');
    } else {
        navHome.classList.add('active');
        mobHome.classList.add('active');
    }
}

async function apiFetch(path) {
    const sep = path.includes('?') ? '&' : '?';
    const res = await fetch(`${BASE_URL}${path}${sep}api_key=${API_KEY}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
}

function starSVG() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', 'M12 2l3.09 6.26L22 9.27l-5 4.87L18.18 21 12 17.77 5.82 21 7 14.14 2 9.27l6.91-1.01L12 2z');
    svg.appendChild(p);
    return svg;
}

function showLoading() {
    grid.innerHTML = '';
    paginationEl.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'state-box';
    const sp = document.createElement('div');
    sp.className = 'spinner';
    box.appendChild(sp);
    grid.appendChild(box);
}

function showError(msg) {
    grid.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'state-box';
    const em = document.createElement('div');
    em.className = 'emoji'; em.textContent = '⚠️';
    const p = document.createElement('p');
    p.className = 'error-msg'; p.textContent = msg;
    box.appendChild(em); box.appendChild(p);
    grid.appendChild(box);
}

function showEmpty(msg) {
    grid.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'state-box';
    const em = document.createElement('div');
    em.className = 'emoji'; em.textContent = '🎬';
    const p = document.createElement('p'); p.textContent = msg;
    box.appendChild(em); box.appendChild(p);
    grid.appendChild(box);
}

async function renderCards(movies) {
    grid.innerHTML = '';
    if (!movies.length) { showEmpty('No movies found.'); return; }

    const directorDivs = [];

    movies.forEach(m => {
        const card = document.createElement('div');
        card.className = 'card';
        card.setAttribute('role', 'button');
        card.setAttribute('tabindex', '0');

        const posterWrap = document.createElement('div');
        posterWrap.className = 'card-poster';
        const img = document.createElement('img');
        img.src = m.poster_path
            ? IMG_500 + m.poster_path
            : 'https://placehold.co/300x450/1c1c1c/555?text=No+Image';
        img.alt = m.title;
        img.loading = 'lazy';
        posterWrap.appendChild(img);

        const body = document.createElement('div');
        body.className = 'card-body';

        const titleEl = document.createElement('div');
        titleEl.className = 'card-title';
        titleEl.textContent = m.title;

        const meta = document.createElement('div');
        meta.className = 'card-meta';

        const year = document.createElement('span');
        year.textContent = m.release_date ? m.release_date.slice(0, 4) : 'N/A';

        const rating = document.createElement('div');
        rating.className = 'rating';
        rating.appendChild(starSVG());
        const rt = document.createElement('span');
        rt.textContent = m.vote_average ? m.vote_average.toFixed(1) : '–';
        rating.appendChild(rt);

        meta.appendChild(year);
        meta.appendChild(rating);

        const overview = document.createElement('div');
        overview.className = 'card-overview';
        overview.textContent = m.overview || 'No overview available.';

        const dirDiv = document.createElement('div');
        dirDiv.className = 'card-director';
        const dirLabel = document.createElement('span');
        dirLabel.textContent = 'Director: ';
        const dirName = document.createElement('strong');
        dirName.textContent = '…';
        dirDiv.appendChild(dirLabel);
        dirDiv.appendChild(dirName);

        body.appendChild(titleEl);
        body.appendChild(meta);
        body.appendChild(overview);
        body.appendChild(dirDiv);

        card.appendChild(posterWrap);
        card.appendChild(body);

        card.addEventListener('click', () => openModal(m.id));
        card.addEventListener('keydown', e => {
            if (e.key === 'Enter' || e.key === ' ') openModal(m.id);
        });

        grid.appendChild(card);
        directorDivs.push({ movieId: m.id, dirName });
    });

    await Promise.all(directorDivs.map(({ movieId, dirName }) =>
        apiFetch(`/movie/${movieId}/credits?language=en-US`)
            .then(c => {
                const dir = c.crew && c.crew.find(p => p.job === 'Director');
                dirName.textContent = dir ? dir.name : 'N/A';
            })
            .catch(() => { dirName.textContent = 'N/A'; })
    ));
}

async function loadMovies(endpoint, label, page = 1) {
    if (!API_KEY) { showError('API key not configured.'); return; }
    currentEndpoint = endpoint;
    currentLabel = label;
    currentPage = page;
    mode = 'browse';
    currentQuery = '';
    currentGenreId = null;
    sectionLbl.textContent = label;
    showLoading();
    try {
        const data = await apiFetch(`${endpoint}?language=en-US&page=${page}`);
        totalPages = Math.min(data.total_pages || 1, 500);
        await renderCards(data.results || []);
        renderPagination();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
        showError('Failed to load movies. Check API key or network.');
    }
}

async function loadGenreMovies(genreId, label, page = 1) {
    if (!API_KEY) { showError('API key not configured.'); return; }
    currentGenreId = genreId;
    currentLabel = label;
    currentPage = page;
    mode = 'genre';
    sectionLbl.textContent = label;
    showLoading();
    try {
        const data = await apiFetch(`/discover/movie?with_genres=${genreId}&language=en-US&sort_by=popularity.desc&page=${page}`);
        totalPages = Math.min(data.total_pages || 1, 500);
        await renderCards(data.results || []);
        renderPagination();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
        showError('Failed to load genre movies.');
    }
}

async function searchMovies(page = 1) {
    const q = currentQuery || desktopSearchInput.value.trim() || mobSearchInput.value.trim();
    if (!q) { alert('Please enter a movie name.'); return; }
    if (!API_KEY) { showError('API key not configured.'); return; }
    currentQuery = q;
    currentPage = page;
    mode = 'search';
    currentGenreId = null;
    sectionLbl.textContent = `Results for "${q}"`;
    clearActiveNav();
    showLoading();
    try {
        const data = await apiFetch(`/search/movie?query=${encodeURIComponent(q)}&language=en-US&page=${page}`);
        totalPages = Math.min(data.total_pages || 1, 500);
        await renderCards(data.results || []);
        renderPagination();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
        showError('Search failed. Please try again.');
    }
}

function renderPagination() {
    paginationEl.innerHTML = '';
    if (totalPages <= 1) return;

    const goTo = (p) => {
        if (mode === 'search') searchMovies(p);
        else if (mode === 'genre') loadGenreMovies(currentGenreId, currentLabel, p);
        else loadMovies(currentEndpoint, currentLabel, p);
    };

    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-nav';
    prevBtn.textContent = '← Prev';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => goTo(currentPage - 1));
    paginationEl.appendChild(prevBtn);

    getPageNumbers(currentPage, totalPages).forEach(p => {
        if (p === '...') {
            const dots = document.createElement('span');
            dots.className = 'page-dots';
            dots.textContent = '…';
            paginationEl.appendChild(dots);
        } else {
            const btn = document.createElement('button');
            btn.className = 'page-btn' + (p === currentPage ? ' active' : '');
            btn.textContent = p;
            btn.addEventListener('click', () => { if (p !== currentPage) goTo(p); });
            paginationEl.appendChild(btn);
        }
    });

    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-nav';
    nextBtn.textContent = 'Next →';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => goTo(currentPage + 1));
    paginationEl.appendChild(nextBtn);
}

function getPageNumbers(current, total) {
    const delta = 2;
    const range = [];
    for (let i = Math.max(2, current - delta); i <= Math.min(total - 1, current + delta); i++) {
        range.push(i);
    }
    if (current - delta > 2) range.unshift('...');
    if (current + delta < total - 1) range.push('...');
    range.unshift(1);
    if (total > 1) range.push(total);
    return range;
}

async function openModal(id) {
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    modalInner.innerHTML = '';

    const loadBox = document.createElement('div');
    loadBox.className = 'state-box';
    loadBox.style.minHeight = '340px';
    const sp = document.createElement('div');
    sp.className = 'spinner';
    loadBox.appendChild(sp);
    modalInner.appendChild(loadBox);

    try {
        const [m, credits] = await Promise.all([
            apiFetch(`/movie/${id}?language=en-US`),
            apiFetch(`/movie/${id}/credits?language=en-US`)
        ]);
        modalInner.innerHTML = '';
        buildModal(m, credits);
    } catch (e) {
        modalInner.innerHTML = '';
        const errBox = document.createElement('div');
        errBox.className = 'state-box';
        errBox.style.minHeight = '200px';
        const p = document.createElement('p');
        p.className = 'error-msg';
        p.textContent = 'Could not load movie details.';
        errBox.appendChild(p);
        modalInner.appendChild(errBox);
    }
}

function buildModal(m, credits) {
    // Poster
    const posterWrap = document.createElement('div');
    posterWrap.className = 'modal-poster';
    const img = document.createElement('img');
    img.src = m.poster_path
        ? IMG_780 + m.poster_path
        : 'https://placehold.co/400x600/1c1c1c/555?text=No+Image';
    img.alt = m.title;
    posterWrap.appendChild(img);

    // Info
    const info = document.createElement('div');
    info.className = 'modal-info';

    const titleEl = document.createElement('div');
    titleEl.className = 'modal-title';
    titleEl.textContent = m.title;
    info.appendChild(titleEl);

    if (m.tagline) {
        const tag = document.createElement('div');
        tag.className = 'modal-tagline';
        tag.textContent = `"${m.tagline}"`;
        info.appendChild(tag);
    }

    if (m.genres && m.genres.length) {
        const badges = document.createElement('div');
        badges.className = 'modal-badges';
        m.genres.forEach(g => {
            const b = document.createElement('span');
            b.className = 'badge'; b.textContent = g.name;
            badges.appendChild(b);
        });
        info.appendChild(badges);
    }

    if (m.vote_average) {
        const rb = document.createElement('div');
        rb.className = 'modal-badges';
        const b = document.createElement('span');
        b.className = 'badge accent';
        b.textContent = `⭐ ${m.vote_average.toFixed(1)} / 10`;
        rb.appendChild(b); info.appendChild(rb);
    }

    const facts = document.createElement('div');
    facts.className = 'modal-facts';
    [
        ['Release Date', m.release_date || 'N/A'],
        ['Runtime', m.runtime ? `${m.runtime} min` : 'N/A'],
        ['Vote Count', m.vote_count ? m.vote_count.toLocaleString() : 'N/A'],
        ['Status', m.status || 'N/A'],
    ].forEach(([label, value]) => {
        const f = document.createElement('div'); f.className = 'fact';
        const lbl = document.createElement('div'); lbl.className = 'fact-label'; lbl.textContent = label;
        const val = document.createElement('div'); val.className = 'fact-value'; val.textContent = value;
        f.appendChild(lbl); f.appendChild(val); facts.appendChild(f);
    });
    info.appendChild(facts);

    if (m.overview) {
        const ov = document.createElement('div');
        ov.className = 'modal-overview'; ov.textContent = m.overview;
        info.appendChild(ov);
    }

    if (credits && credits.crew) {
        const dirs = credits.crew.filter(p => p.job === 'Director');
        if (dirs.length) {
            const lbl = document.createElement('div');
            lbl.className = 'modal-section-label'; lbl.textContent = '🎬 Director';
            info.appendChild(lbl);
            const dn = document.createElement('div');
            dn.className = 'director-name'; dn.textContent = dirs.map(d => d.name).join(', ');
            info.appendChild(dn);
        }
    }

    if (credits && credits.cast && credits.cast.length) {
        const castLbl = document.createElement('div');
        castLbl.className = 'modal-section-label'; castLbl.textContent = '🎭 Cast';
        info.appendChild(castLbl);

        const castList = document.createElement('div');
        castList.className = 'cast-list';
        credits.cast.slice(0, 10).forEach(actor => {
            const item = document.createElement('div'); item.className = 'cast-item';
            const photo = document.createElement('img'); photo.className = 'cast-photo';
            photo.src = actor.profile_path
                ? IMG_185 + actor.profile_path
                : 'https://placehold.co/50x50/2a2a2a/888?text=?';
            photo.alt = actor.name; photo.loading = 'lazy';
            const name = document.createElement('div'); name.className = 'cast-name'; name.textContent = actor.name;
            const char = document.createElement('div'); char.className = 'cast-char'; char.textContent = actor.character || '';
            item.appendChild(photo); item.appendChild(name); item.appendChild(char);
            castList.appendChild(item);
        });
        info.appendChild(castList);
    }

    modalInner.appendChild(posterWrap);
    modalInner.appendChild(info);
    modal.scrollTop = 0;
}

function closeModal() {
    overlay.classList.remove('open');
    document.body.style.overflow = '';
}

desktopSearchBtn.addEventListener('click', () => {
    currentQuery = desktopSearchInput.value.trim();
    searchMovies(1);
});
desktopSearchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { currentQuery = desktopSearchInput.value.trim(); searchMovies(1); }
});

mobSearchBtn.addEventListener('click', () => {
    currentQuery = mobSearchInput.value.trim();
    closeMobileMenu();
    searchMovies(1);
});
mobSearchInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') { currentQuery = mobSearchInput.value.trim(); closeMobileMenu(); searchMovies(1); }
});

modalClose.addEventListener('click', closeModal);
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

navHome.addEventListener('click', e => {
    e.preventDefault();
    desktopSearchInput.value = '';
    setActiveNav('Popular Movies');
    loadMovies('/movie/popular', 'Popular Movies');
});
navPopular.addEventListener('click', e => {
    e.preventDefault();
    desktopSearchInput.value = '';
    setActiveNav('Popular Movies');
    loadMovies('/movie/popular', 'Popular Movies');
});
navTopRated.addEventListener('click', e => {
    e.preventDefault();
    desktopSearchInput.value = '';
    setActiveNav('Top Rated Movies');
    loadMovies('/movie/top_rated', 'Top Rated Movies');
});

mobHome.addEventListener('click', e => {
    e.preventDefault(); closeMobileMenu();
    setActiveNav('Popular Movies');
    loadMovies('/movie/popular', 'Popular Movies');
});
mobPopular.addEventListener('click', e => {
    e.preventDefault(); closeMobileMenu();
    setActiveNav('Popular Movies');
    loadMovies('/movie/popular', 'Popular Movies');
});
mobTopRated.addEventListener('click', e => {
    e.preventDefault(); closeMobileMenu();
    setActiveNav('Top Rated Movies');
    loadMovies('/movie/top_rated', 'Top Rated Movies');
});

buildGenreLists();
loadMovies('/movie/popular', 'Popular Movies');