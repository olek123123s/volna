'use strict';

/* ============================================================
   VOLNA — веб-плеер без лишнего
   Источники: SoundCloud (официальный iframe-виджет), локальные
   файлы, SoundCloud-ссылки и прямые ссылки пользователя.
   ============================================================ */

const AUDIUS_API = 'https://api.audius.co';
const APP_NAME = 'Volna';
const STORAGE_KEY = 'volna.v1';
const ACCOUNTS_KEY = 'volna.accounts.v1';
const SESSION_KEY = 'volna.session.v1';
const GUEST_KEY = 'volna.guest.v1';

const ICONS = {
  home: '<path d="M3 10.6 12 3l9 7.6"/><path d="M5.5 9.4V21h5v-6h3v6h5V9.4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20.3 20.3-3.6-3.6"/>',
  library: '<path d="M9 18V5.5l11-2.5V16"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor" stroke="none"/>',
  pause: '<rect x="7" y="5" width="3.4" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.6" y="5" width="3.4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
  prev: '<path d="M19 19 9 12l10-7z" fill="currentColor" stroke="none"/><rect x="5" y="5" width="2.4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
  next: '<path d="M5 5l10 7-10 7z" fill="currentColor" stroke="none"/><rect x="16.6" y="5" width="2.4" height="14" rx="1.2" fill="currentColor" stroke="none"/>',
  shuffle: '<path d="M3 6h3.5c4.5 0 6.5 12 11 12H21"/><path d="m18 15 3 3-3 3"/><path d="M3 18h3.5c1.2 0 2.2-.8 3-2"/><path d="M13.5 8c.8-1.2 1.8-2 3-2H21"/><path d="m18 3 3 3-3 3"/>',
  repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z"/>',
  heartFill: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.6l-1-1a5.5 5.5 0 0 0-7.8 7.8l1 1L12 21l7.8-7.6 1-1a5.5 5.5 0 0 0 0-7.8Z" fill="currentColor"/>',
  volume: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/>',
  volumeOff: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/>',
  queue: '<path d="M3 6h11M3 12h11M3 18h7"/><path d="m16 15 5 3-5 3z" fill="currentColor" stroke="none"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  link: '<path d="M10 13.5a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1.5 1.5"/><path d="M14 10.5a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1.5-1.5"/>',
  trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="m6 7 1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>',
  upload: '<path d="M12 16V4"/><path d="m7 9 5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  music: '<path d="M9 18V5.5l11-2.5V16"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".8" fill="currentColor" stroke="none"/>',
  more: '<circle cx="5" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
  external: '<path d="M14 4h6v6"/><path d="M20 4 11 13"/><path d="M18 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h5"/>',
  check: '<path d="m4 12.5 5 5L20 6.5"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.2 7.5 9.5 4.3-1.3 7.5-4.9 7.5-9.5V6Z"/><path d="m9 12 2 2 4-4"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1-1.7 2.9-.2-.1a1.7 1.7 0 0 0-1.9.4l-.1.1h-3.4l-.1-.2a1.7 1.7 0 0 0-1.7-1l-.2.1-2.9-1.7.1-.2a1.7 1.7 0 0 0-.4-1.9L7.2 15v-3.4l.2-.1a1.7 1.7 0 0 0 1-1.7l-.1-.2L10 6.7l.2.1a1.7 1.7 0 0 0 1.9-.4l.1-.1h3.4l.1.2a1.7 1.7 0 0 0 1.7 1l.2-.1 2.9 1.7-.1.2a1.7 1.7 0 0 0 .4 1.9l.1.1V15Z"/>',
};

function icon(name, cls = '') {
  return `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

const GENRES = ['phonk', 'lo-fi', 'house', 'hip-hop', 'drum & bass', 'synthwave', 'chill', 'jazz'];
const SOURCE_BADGE = { soundcloud: 'SoundCloud', audius: 'Audius', itunes: 'превью', youtube: 'YouTube', local: 'файл', link: 'ссылка' };
const SOURCE_LABEL = { soundcloud: 'SoundCloud', audius: 'Audius', itunes: 'iTunes', youtube: 'YouTube', local: 'Файл', link: 'Ссылка' };

const RUSSIAN_ARTISTS = [
  { name: 'Kizaru', query: 'kizaru' },
  { name: 'Big Baby Tape', query: 'big baby tape' },
  { name: 'VILLIAN', query: 'VILLIAN Aarne' },
  { name: 'Aarne', query: 'Aarne' },
  { name: 'madk1d', query: 'madk1d' },
  { name: 'Дора', query: 'Дора' },
  { name: 'Тёмный принц', query: 'Тёмный принц' },
  { name: 'Скриптонит', query: 'Скриптонит' },
  { name: 'ЛСП', query: 'ЛСП' },
  { name: 'Молчат Дома', query: 'Molchat Doma' },
  { name: 'ssshhhiiittt!', query: 'ssshhhiiittt' },
  { name: 'ПОШЛАЯ МОЛЛИ', query: 'ПОШЛАЯ МОЛЛИ' },
];

/* то, что не считаем оригиналом: ремиксы, ускорения, каверы и прочее */
const YT_BAD_WORDS = [
  'remix', 'rmx', 'slowed', 'reverb', 'speed up', 'sped up', 'nightcore',
  'bass boosted', 'bassboost', 'cover', 'кавер', 'mashup', 'mash-up',
  'instrumental', 'минус', 'karaoke', 'караоке', '8d audio', 'bootleg',
  'parody', 'tiktok', 'tik tok', 'phonk remix', 'фонк ремикс', 'edit',
  'destroys', 'exposed', 'drama', 'interview', 'reaction', 'podcast',
  'реакция', 'подкаст', 'новости', 'биография', 'документал', 'влог',
  'vlog', 'прикол', 'meme', 'funny', 'shorts', 'разбор',
];

/* официальные каналы артистов — чтобы в подборку не попадали пересказы и аниме */
const YT_OFFICIAL_CHANNELS = {
  'Kizaru': ['haunted family'],
  'Big Baby Tape': ['big baby tape', 'bandana'],
  'VILLIAN': ['villian', 'villain', 'aarne'],
  'Aarne': ['aarne'],
  'madk1d': ['madk1d'],
  'Дора': ['дора', 'dora'],
  'Тёмный принц': ['тёмный принц', 'темный принц'],
  'Скриптонит': ['скриптонит', 'skryptonite'],
  'ЛСП': ['лсп', 'lsp'],
  'Молчат Дома': ['molchat doma', 'молчат дома'],
  'ssshhhiiittt!': ['ssshhhiiittt'],
  'ПОШЛАЯ МОЛЛИ': ['пошлая молли'],
};

/* ---------- utils ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

function fmt(seconds) {
  const s = Math.max(0, Math.floor(Number(seconds) || 0));
  return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
}

function durLabel(track) {
  if (!track) return '0:00';
  if (track.source === 'itunes') return '0:30';
  if (track.source === 'youtube' && !track.duration) return '—';
  return track.duration ? fmt(track.duration) : '—';
}

function artAlts(candidates, primary) {
  const seen = new Set([primary]);
  return candidates.filter((u) => u && !seen.has(u) && seen.add(u));
}

function artImgHTML(track) {
  if (!track || !track.artwork) return '';
  const alts = (track.artworkAlts || []).filter((u) => u && u !== track.artwork);
  const data = alts.length ? ` data-alts="${esc(JSON.stringify(alts))}"` : '';
  return `<img src="${esc(track.artwork)}" alt="" loading="lazy"${data}>`;
}

/* запасные обложки: если CDN отдал ошибку, пробуем следующий вариант */
document.addEventListener('error', (e) => {
  const img = e.target;
  if (!img || img.tagName !== 'IMG' || img.dataset.noFallback === '1') return;
  let alts = [];
  try { alts = img.dataset.alts ? JSON.parse(img.dataset.alts) : []; } catch (_) { alts = []; }
  if (Array.isArray(alts) && alts.length) {
    img.dataset.alts = JSON.stringify(alts.slice(1));
    img.src = alts[0];
    return;
  }
  img.classList.add('is-broken');
}, true);

function plural(n, one, few, many) {
  const n10 = n % 10, n100 = n % 100;
  if (n10 === 1 && n100 !== 11) return one;
  if (n10 >= 2 && n10 <= 4 && (n100 < 10 || n100 >= 20)) return few;
  return many;
}

function hashHue(text) {
  let h = 0;
  for (let i = 0; i < String(text).length; i++) h = (h * 31 + String(text).charCodeAt(i)) % 360;
  return h;
}

function plGradient(playlist) {
  const h = hashHue((playlist && (playlist.name || playlist.id)) || 'volna');
  return `linear-gradient(145deg, hsl(${h} 65% 42%), hsl(${(h + 55) % 360} 72% 28%))`;
}

function initials(name) {
  return String(name || 'V').trim().split(/\s+/).slice(0, 2).map((w) => w[0] || '').join('').toUpperCase();
}

function parseYouTube(url) {
  const patterns = [
    /youtu\.be\/([A-Za-z0-9_-]{11})/,
    /youtube\.com\/(?:watch\?[^#]*v=|embed\/|shorts\/|live\/|v\/)([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = String(url).match(re);
    if (m) return m[1];
  }
  return null;
}

function parseSoundCloudUrl(raw) {
  try {
    const url = new URL(String(raw || '').trim());
    const host = url.hostname.toLowerCase().replace(/^www\./, '');
    if (url.protocol !== 'https:' || !['soundcloud.com', 'm.soundcloud.com'].includes(host)) return null;
    const parts = url.pathname.split('/').filter(Boolean);
    const isTrack = parts.length === 2;
    const isSet = parts.length === 3 && parts[1].toLowerCase() === 'sets';
    if ((!isTrack && !isSet) || ['search', 'stream', 'discover', 'charts', 'upload', 'you'].includes(parts[0].toLowerCase())) return null;
    return 'https://soundcloud.com/' + parts.map((part) => encodeURIComponent(decodeURIComponent(part))).join('/');
  } catch (e) {
    return null;
  }
}

/* ---------- state ---------- */
const state = {
  view: 'home',
  playlistId: null,
  libTab: 'likes',
  queue: [],
  index: -1,
  playing: false,
  shuffle: false,
  repeat: 'off',
  volume: 0.8,
  muted: false,
  likes: [],
  playlists: [],
  local: [],
  links: [],
  query: '',
  searchTab: 'soundcloud',
  searchLoading: false,
  searchError: null,
  youtubeError: false,
  originalsOnly: true,
  autoSkipAge: false,
  soundcloudError: false,
  results: { soundcloud: [], youtube: [], audius: [], itunes: [] },
  catalog: [],
  catalogLoaded: false,
  soundcloudClientId: '',
  soundcloudProxyUrl: '',
  homeArtist: 'Kizaru',
  account: null,
};

/* ---------- storage ---------- */
function normalizePlaylists(value) {
  return Array.isArray(value)
    ? value
      .filter((p) => p && p.id && Array.isArray(p.tracks))
      .map((p) => ({ id: String(p.id), name: String(p.name || 'Плейлист'), tracks: p.tracks.filter(Boolean) }))
    : [];
}

function emptyData() {
  return {
    likes: [], playlists: [], links: [],
    volume: 0.8, shuffle: false, repeat: 'off', muted: false, autoSkipAge: false,
    soundcloudClientId: '', soundcloudProxyUrl: '',
  };
}

function snapshotData() {
  return {
    likes: state.likes,
    playlists: state.playlists,
    links: state.links,
    volume: state.volume,
    shuffle: state.shuffle,
    repeat: state.repeat,
    muted: state.muted,
    autoSkipAge: state.autoSkipAge,
    soundcloudClientId: state.soundcloudClientId,
    soundcloudProxyUrl: state.soundcloudProxyUrl,
  };
}

function applySavedData(data, { reset = false } = {}) {
  const d = data && typeof data === 'object' ? data : {};
  if (reset) {
    const empty = emptyData();
    state.likes = empty.likes;
    state.playlists = empty.playlists;
    state.links = empty.links;
    state.volume = empty.volume;
    state.shuffle = empty.shuffle;
    state.repeat = empty.repeat;
    state.muted = empty.muted;
    state.autoSkipAge = empty.autoSkipAge;
    state.soundcloudClientId = empty.soundcloudClientId;
    state.soundcloudProxyUrl = empty.soundcloudProxyUrl;
  }
  if (Array.isArray(d.likes)) state.likes = d.likes.filter((t) => t && t.key && t.title);
  if (Array.isArray(d.playlists)) state.playlists = normalizePlaylists(d.playlists);
  if (Array.isArray(d.links)) state.links = d.links.filter((t) => t && t.key);
  if (typeof d.volume === 'number') state.volume = clamp(d.volume, 0, 1);
  if (typeof d.shuffle === 'boolean') state.shuffle = d.shuffle;
  if (['off', 'all', 'one'].includes(d.repeat)) state.repeat = d.repeat;
  if (typeof d.muted === 'boolean') state.muted = d.muted;
  if (typeof d.autoSkipAge === 'boolean') state.autoSkipAge = d.autoSkipAge;
  if (typeof d.soundcloudClientId === 'string') state.soundcloudClientId = d.soundcloudClientId;
  if (typeof d.soundcloudProxyUrl === 'string') state.soundcloudProxyUrl = d.soundcloudProxyUrl;
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) applySavedData(JSON.parse(raw));
  } catch (err) {
    console.warn('Не удалось прочитать сохранения', err);
  }
}

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshotData(), (key, value) => (key === '_ytBroken' ? undefined : value)));
  } catch (err) {
    console.warn('Не удалось сохранить', err);
  }
  syncAccount();
}

/* ---------- аккаунты VOLNA (локальные профили) ---------- */
function readAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const data = raw ? JSON.parse(raw) : {};
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch (err) {
    return {};
  }
}

function writeAccounts(map) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map));
  } catch (err) {
    console.warn('Не удалось сохранить профили', err);
  }
}

function readSession() {
  try { return localStorage.getItem(SESSION_KEY) || ''; } catch (err) { return ''; }
}

function writeSession(id) {
  try {
    if (id) localStorage.setItem(SESSION_KEY, id);
    else localStorage.removeItem(SESSION_KEY);
  } catch (err) { /* noop */ }
}

function saveGuest(data) {
  try { localStorage.setItem(GUEST_KEY, JSON.stringify(data)); } catch (err) { /* noop */ }
}

function readGuest() {
  try {
    const raw = localStorage.getItem(GUEST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) { return null; }
}

function hasLibraryData(data) {
  return !!(data && (
    (Array.isArray(data.likes) && data.likes.length) ||
    (Array.isArray(data.playlists) && data.playlists.length) ||
    (Array.isArray(data.links) && data.links.length)
  ));
}

function syncAccount() {
  if (!state.account) return;
  const map = readAccounts();
  const rec = map[state.account.id];
  if (!rec) return;
  rec.name = state.account.name || rec.name;
  rec.data = snapshotData();
  rec.updated = Date.now();
  map[rec.id] = rec;
  writeAccounts(map);
}

function restoreSession() {
  const id = readSession();
  if (!id) return;
  const map = readAccounts();
  const rec = map[id];
  if (!rec) { writeSession(''); return; }
  state.account = { id: rec.id, name: rec.name || 'Профиль', createdAt: rec.createdAt || Date.now() };
  applySavedData(rec.data || {}, { reset: true });
}

function accountStats(data) {
  const d = data || {};
  return {
    likes: Array.isArray(d.likes) ? d.likes.length : 0,
    playlists: Array.isArray(d.playlists) ? d.playlists.length : 0,
    links: Array.isArray(d.links) ? d.links.length : 0,
  };
}

function renderAccount() {
  const box = $('#accountBox');
  if (!box) return;
  if (state.account) {
    box.innerHTML = `
      <button class="account__card" data-action="account-open" aria-label="Профиль ${esc(state.account.name)}">
        <span class="account__avatar">${esc(initials(state.account.name))}</span>
        <span class="account__meta">
          <span class="account__name">${esc(state.account.name)}</span>
          <span class="account__sub">профиль VOLNA</span>
        </span>
        <span class="account__chev">${icon('chevron')}</span>
      </button>`;
  } else {
    box.innerHTML = `
      <button class="account__card account__card--guest" data-action="account-open" aria-label="Войти в аккаунт">
        <span class="account__avatar account__avatar--guest">${icon('user')}</span>
        <span class="account__meta">
          <span class="account__name">Войти в аккаунт</span>
          <span class="account__sub">локальный профиль</span>
        </span>
        <span class="account__chev">${icon('chevron')}</span>
      </button>`;
  }
}

function stopForAccountChange() {
  state.queue = [];
  state.index = -1;
  try { dom.audio.pause(); dom.audio.removeAttribute('src'); dom.audio.load(); } catch (err) { /* noop */ }
  closeYt();
  closeSoundCloud();
  setPlaying(false);
  renderQueue();
  updatePlayer();
  syncCurrentRows();
}

function afterAccountChange(message) {
  closeModal();
  stopForAccountChange();
  dom.audio.volume = state.volume;
  dom.audio.muted = state.muted;
  updateVolumeUI();
  updateModes();
  renderAccount();
  renderSidebar();
  navigate('home');
  if (message) toast(message);
}

function createAccount(name, transfer) {
  const clean = String(name || '').trim().slice(0, 40);
  if (!clean) { toast('Введи имя профиля', { error: true }); return false; }
  const map = readAccounts();
  if (Object.values(map).some((r) => r && String(r.name).toLowerCase() === clean.toLowerCase())) {
    toast('Профиль с таким именем уже есть', { error: true });
    return false;
  }
  if (state.account) syncAccount();
  const id = 'u' + uid();
  const rec = { id, name: clean, createdAt: Date.now(), updated: Date.now(), data: emptyData() };
  if (transfer) {
    rec.data = snapshotData();
    try { localStorage.removeItem(GUEST_KEY); } catch (err) { /* noop */ }
  } else {
    if (!state.account) saveGuest(snapshotData());
    applySavedData(emptyData(), { reset: true });
  }
  map[id] = rec;
  writeAccounts(map);
  state.account = { id, name: clean, createdAt: rec.createdAt };
  writeSession(id);
  persist();
  afterAccountChange(`Профиль «${clean}» создан`);
  return true;
}

function signInAccount(id) {
  const map = readAccounts();
  const rec = map[id];
  if (!rec) { toast('Профиль не найден', { error: true }); return; }
  if (state.account) syncAccount();
  else saveGuest(snapshotData());
  state.account = { id: rec.id, name: rec.name || 'Профиль', createdAt: rec.createdAt || Date.now() };
  applySavedData(rec.data || {}, { reset: true });
  writeSession(rec.id);
  persist();
  afterAccountChange(`С возвращением, ${state.account.name}`);
}

function signOutAccount() {
  if (!state.account) return;
  syncAccount();
  state.account = null;
  writeSession('');
  const guest = readGuest();
  applySavedData(guest || emptyData(), { reset: true });
  persist();
  afterAccountChange('Ты вышел из профиля');
}

async function deleteAccount(id) {
  const map = readAccounts();
  const rec = map[id];
  if (!rec) return;
  const ok = await confirmDialog({
    title: `Удалить профиль «${rec.name}»?`,
    text: 'Библиотека и плейлисты этого профиля удалятся из браузера. Отменить будет нельзя.',
    ok: 'Удалить',
  });
  if (!ok) { openAccountModal(); return; }
  delete map[id];
  writeAccounts(map);
  const wasCurrent = state.account && state.account.id === id;
  if (wasCurrent) {
    state.account = null;
    writeSession('');
    applySavedData(readGuest() || emptyData(), { reset: true });
    persist();
    afterAccountChange('Профиль удалён');
  } else {
    renderAccount();
    openAccountModal();
    toast('Профиль удалён');
  }
}

function openAccountModal() {
  const map = readAccounts();
  const accounts = Object.values(map)
    .filter((r) => r && r.id && r.name)
    .sort((a, b) => (b.updated || 0) - (a.updated || 0));
  const current = state.account;
  const guestData = snapshotData();
  const canTransfer = !current && hasLibraryData(guestData);

  const accountRow = (rec) => {
    const stats = accountStats(rec.data);
    return `
      <button class="acc-item ${current && current.id === rec.id ? 'is-current' : ''}" data-acc-signin="${esc(rec.id)}">
        <span class="account__avatar">${esc(initials(rec.name))}</span>
        <span class="acc-item__meta">
          <span class="acc-item__name">${esc(rec.name)}</span>
          <span class="acc-item__sub">${stats.likes} в избранном · ${stats.playlists} плейлистов · ${stats.links} ссылок</span>
        </span>
        ${current && current.id === rec.id
          ? `<span class="acc-item__badge">${icon('check')} вы</span>`
          : `<span class="acc-item__arrow">${icon('chevron')}</span>`}
      </button>`;
  };

  const others = accounts.filter((r) => !current || r.id !== current.id);

  const body = current
    ? `
      <div class="acc-current">
        <span class="account__avatar account__avatar--lg">${esc(initials(current.name))}</span>
        <div>
          <div class="acc-current__name">${esc(current.name)}</div>
          <div class="acc-current__sub">${accountStats(guestData).likes} в избранном · ${accountStats(guestData).playlists} плейлистов · ${accountStats(guestData).links} ссылок</div>
        </div>
      </div>
      <div class="acc-actions">
        <button class="btn btn--ghost btn--sm" data-acc-signout>${icon('logout')} Выйти</button>
        <button class="btn btn--danger btn--sm" data-acc-delete="${esc(current.id)}">${icon('trash')} Удалить профиль</button>
      </div>
      ${others.length ? `
        <div class="acc-section-title">Сменить профиль</div>
        <div class="acc-list">${others.map(accountRow).join('')}</div>` : ''}`
    : `
      ${accounts.length ? `
        <div class="acc-section-title">Войти в существующий</div>
        <div class="acc-list">${accounts.map(accountRow).join('')}</div>` : ''}
      <form id="accountForm" class="form acc-form">
        <div class="field">
          <label for="accountName">Имя профиля</label>
          <input id="accountName" name="name" maxlength="40" required autofocus placeholder="Например, Алекс">
        </div>
        <label class="check">
          <input type="checkbox" name="transfer" ${canTransfer ? 'checked' : ''}>
          <span>Перенести текущую библиотеку в профиль${canTransfer ? '' : ' (сейчас она пуста)'}</span>
        </label>
        <div class="modal__actions">
          <button type="button" class="btn btn--ghost" data-close>Отмена</button>
          <button type="submit" class="btn btn--grad">${icon('user')} Создать и войти</button>
        </div>
      </form>
      <div class="acc-help">
        <strong>${icon('shield')} Вход в VOLNA — это локальный профиль</strong>
        <p>Он хранит избранное, плейлисты и ссылки в этом браузере. Аккаунт Google сюда не переносится: YouTube запрещает использовать твой вход во встроенных плеерах, поэтому 18+ видео всё равно открываются на YouTube. Зато VOLNA автоматически ищет официальную версию трека без возрастного ограничения.</p>
      </div>`;

  openModal(`
    <div class="modal__head">
      <div>
        <div class="modal__kicker">Аккаунт</div>
        <h3>${current ? 'Твой профиль' : 'Вход в VOLNA'}</h3>
      </div>
      <button class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button>
    </div>
    ${body}
  `);

  $$('[data-acc-signin]', dom.modalPanel).forEach((btn) => {
    btn.addEventListener('click', () => signInAccount(btn.dataset.accSignin));
  });
  const form = $('#accountForm');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const fd = new FormData(form);
      createAccount(fd.get('name'), fd.get('transfer') === 'on');
    });
  }
  const outBtn = $('[data-acc-signout]', dom.modalPanel);
  if (outBtn) outBtn.addEventListener('click', signOutAccount);
  const delBtn = $('[data-acc-delete]', dom.modalPanel);
  if (delBtn) delBtn.addEventListener('click', () => deleteAccount(delBtn.dataset.accDelete));
}

/* ---------- dom ---------- */
const dom = {
  view: $('#view'),
  pageTitle: $('#pageTitle'),
  sidebar: $('#sidebar'),
  scrim: $('#scrim'),
  brand: $('#brand'),
  searchForm: $('#searchForm'),
  searchInput: $('#searchInput'),
  clearSearch: $('#clearSearch'),
  playlistList: $('#playlistList'),
  player: $('#player'),
  pArt: $('#pArt'),
  pArtImg: $('#pArtImg'),
  pTitle: $('#pTitle'),
  pArtist: $('#pArtist'),
  pLike: $('#pLike'),
  playBtn: $('#playBtn'),
  prevBtn: $('#prevBtn'),
  nextBtn: $('#nextBtn'),
  shuffleBtn: $('#shuffleBtn'),
  repeatBtn: $('#repeatBtn'),
  muteBtn: $('#muteBtn'),
  volume: $('#volume'),
  queueBtn: $('#queueBtn'),
  progress: $('#progress'),
  pFill: $('#pFill'),
  pBuffer: $('#pBuffer'),
  pKnob: $('#pKnob'),
  curTime: $('#curTime'),
  durTime: $('#durTime'),
  queuePanel: $('#queuePanel'),
  queueList: $('#queueList'),
  queueSub: $('#queueSub'),
  clearQueue: $('#clearQueue'),
  closeQueue: $('#closeQueue'),
  ytDock: $('#ytDock'),
  ytPh: $('#ytPh'),
  ytHolder: $('#ytHolder'),
  closeYt: $('#closeYt'),
  scDock: $('#scDock'),
  scHolder: $('#scHolder'),
  scPh: $('#scPh'),
  scOpenTrack: $('#scOpenTrack'),
  closeSc: $('#closeSc'),
  modal: $('#modal'),
  modalPanel: $('#modalPanel'),
  drop: $('#drop'),
  fileInput: $('#fileInput'),
  toasts: $('#toasts'),
  audio: $('#audio'),
  addBtn: $('#addBtn'),
  openLinkModal: $('#openLinkModal'),
  createPlaylist: $('#createPlaylist'),
  menuBtn: $('#menuBtn'),
  accountBox: $('#accountBox'),
  accountBtn: $('#accountBtn'),
  installBtn: $('#installBtn'),
};

/* ---------- toast ---------- */
function toast(message, opts = {}) {
  const node = document.createElement('div');
  node.className = 'toast' + (opts.error ? ' toast--error' : '');
  node.textContent = message;
  dom.toasts.appendChild(node);
  setTimeout(() => {
    node.classList.add('is-out');
    setTimeout(() => node.remove(), 300);
  }, opts.ms || 2800);
}

/* ---------- modal ---------- */
function openModal(html) {
  dom.modalPanel.innerHTML = html;
  dom.modal.classList.add('is-open');
  dom.modal.setAttribute('aria-hidden', 'false');
  const focusTarget = dom.modalPanel.querySelector('[autofocus]');
  if (focusTarget) setTimeout(() => { try { focusTarget.focus(); } catch (e) {} }, 90);
}

function closeModal() {
  dom.modal.classList.remove('is-open');
  dom.modal.setAttribute('aria-hidden', 'true');
}

function confirmDialog({ title, text, ok = 'Удалить', danger = true }) {
  return new Promise((resolve) => {
    openModal(`
      <div class="modal__head">
        <div><h3>${esc(title)}</h3></div>
        <button class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button>
      </div>
      <p class="hint" style="font-size:13px;margin-bottom:6px">${esc(text)}</p>
      <div class="modal__actions">
        <button class="btn btn--ghost" id="confirmNo">Отмена</button>
        <button class="btn ${danger ? 'btn--danger' : 'btn--grad'}" id="confirmYes">${esc(ok)}</button>
      </div>
    `);
    const done = (value) => { closeModal(); resolve(value); };
    $('#confirmNo').addEventListener('click', () => done(false));
    $('#confirmYes').addEventListener('click', () => done(true));
  });
}

/* ---------- icons ---------- */
function paintStaticIcons() {
  $$('[data-icon]').forEach((el) => {
    el.innerHTML = icon(el.dataset.icon);
  });
}

/* ---------- данные: Audius ---------- */
async function audiusGet(path) {
  const sep = path.includes('?') ? '&' : '?';
  const res = await fetch(`${AUDIUS_API}${path}${sep}app_name=${encodeURIComponent(APP_NAME)}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error('Audius ' + res.status);
  const json = await res.json();
  return json.data;
}

function normalizeAudius(t) {
  const art = t.artwork || {};
  const artwork = art['480x480'] || art['150x150'] || art['1000x1000'] || '';
  return {
    key: 'a:' + t.id,
    source: 'audius',
    id: t.id,
    title: t.title || 'Без названия',
    artist: (t.user && (t.user.name || t.user.handle)) || 'Audius',
    artwork,
    artworkAlts: artAlts([art['150x150'], art['480x480'], art['1000x1000'], art['640x480']], artwork),
    duration: Number(t.duration) || 0,
    streamUrl: (t.stream && t.stream.url) || '',
    permalink: t.permalink ? 'https://audius.co' + t.permalink : '',
    explicit: !!t.parental_warning_type,
  };
}

async function audiusSearch(query) {
  const data = await audiusGet('/v1/tracks/search?query=' + encodeURIComponent(query) + '&limit=40');
  return (Array.isArray(data) ? data : [])
    .filter((t) => t && t.is_streamable !== false && !t.is_delete)
    .map(normalizeAudius);
}

async function refreshAudiusTrack(track) {
  try {
    const d = await audiusGet('/v1/tracks/' + encodeURIComponent(track.id));
    if (!d) return track.streamUrl || '';
    track.streamUrl = (d.stream && d.stream.url) || track.streamUrl || '';
    if (!track.artwork && d.artwork) track.artwork = d.artwork['480x480'] || '';
    if (!track.duration) track.duration = Number(d.duration) || 0;
  } catch (err) {
    console.warn('Audius refresh failed', err);
  }
  return track.streamUrl || '';
}

/* ---------- данные: iTunes (JSONP, у API нет CORS) ---------- */
function jsonp(url, timeout = 10000) {
  return new Promise((resolve, reject) => {
    const cbName = '_volna_cb_' + Math.random().toString(36).slice(2);
    const script = document.createElement('script');
    let settled = false;
    const cleanup = () => {
      try { delete window[cbName]; } catch (e) { window[cbName] = undefined; }
      script.remove();
      clearTimeout(timer);
    };
    window[cbName] = (data) => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(data);
    };
    const fail = () => {
      if (settled) return;
      settled = true;
      cleanup();
      reject(new Error('iTunes недоступен'));
    };
    const timer = setTimeout(fail, timeout);
    script.onerror = fail;
    script.src = url + (url.includes('?') ? '&' : '?') + 'callback=' + cbName;
    document.head.appendChild(script);
  });
}

function normalizeItunes(r) {
  const base = r.artworkUrl100 || '';
  const artwork = base.replace('100x100bb', '600x600bb');
  return {
    key: 'i:' + r.trackId,
    source: 'itunes',
    id: r.trackId,
    title: r.trackName || 'Без названия',
    artist: r.artistName || 'iTunes',
    album: r.collectionName || '',
    artwork,
    artworkAlts: artAlts([base, base.replace('100x100bb', '300x300bb')], artwork),
    duration: 30,
    streamUrl: r.previewUrl || '',
    permalink: r.trackViewUrl || '',
    explicit: r.trackExplicitness === 'explicit',
  };
}

async function itunesSearch(query) {
  const data = await jsonp(
    'https://itunes.apple.com/search?term=' + encodeURIComponent(query) +
    '&media=music&entity=song&limit=30&country=US'
  );
  const seen = new Set();
  return (data && Array.isArray(data.results) ? data.results : [])
    .filter((r) => r && r.previewUrl && r.kind === 'song' && r.trackName)
    .filter((r) => {
      if (seen.has(r.trackId)) return false;
      seen.add(r.trackId);
      return true;
    })
    .map(normalizeItunes);
}

/* ---------- данные: поиск YouTube (Invidious), играем официальным плеером ---------- */
const INVIDIOUS_HOSTS = [
  'https://invidious.f5.si',
  'https://yt.chocolatemoo53.com',
  'https://invidious.privacyredirect.com',
  'https://iv.melmac.space',
];
let invidiousHost = INVIDIOUS_HOSTS[0];

function decodeEntities(text) {
  const el = document.createElement('textarea');
  el.innerHTML = String(text || '');
  return el.value;
}

function isOriginalYouTube(track) {
  if (!track) return false;
  const s = (track.title + ' ' + track.artist).toLowerCase();
  return !YT_BAD_WORDS.some((w) => s.includes(w));
}

function normalizeYouTube(item) {
  if (!item || item.type !== 'video' || !item.videoId) return null;
  if (item.liveNow || item.premium || item.isUpcoming) return null;
  const id = item.videoId;
  const artwork = 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg';
  return {
    key: 'y:' + id,
    source: 'youtube',
    id,
    videoId: id,
    title: decodeEntities(item.title) || 'YouTube видео',
    artist: decodeEntities(item.author) || 'YouTube',
    artwork,
    artworkAlts: [
      'https://i.ytimg.com/vi/' + id + '/mqdefault.jpg',
      'https://i.ytimg.com/vi/' + id + '/sddefault.jpg',
    ],
    duration: Number(item.lengthSeconds) || 0,
    views: Number(item.viewCount) || 0,
    published: Number(item.published) || 0,
    permalink: 'https://www.youtube.com/watch?v=' + id,
    official: !!item.authorVerified,
    explicit: false,
  };
}

function normalizeSoundCloud(item, artistKey = '') {
  if (!item) return null;
  if (item.policy === 'BLOCK' || item.streamable === false) return null;
  const id = String(item.id || item.key || '');
  const permalink = String(item.url || item.permalink_url || '');
  if (!id || !/^https:\/\/soundcloud\.com\//i.test(permalink)) return null;
  if (/(?<![\p{L}\p{N}])(?:remix|rmx|slowed|reverb|speed.?up|nightcore|cover|кавер|mash.?up|instrumental|karaoke|караоке|bootleg|parody|тик.?ток|edit|reaction|интервью|подкаст|vlog|meme|shorts|версия)(?![\p{L}\p{N}])/iu.test(item.title || '')) return null;
  const user = item.user || {};
  const art = item.artwork || item.artwork_url || item.artworkUrl || '';
  return {
    key: 'sc:' + id,
    source: 'soundcloud',
    id,
    title: decodeEntities(item.title) || 'Без названия',
    artist: decodeEntities(item.artist || user.username) || 'SoundCloud',
    artistKey: item.artistKey || artistKey || '',
    artwork: art ? String(art).replace(/-large(\.[a-z0-9]+)$/i, '-t500x500$1') : '',
    duration: Number(item.duration) > 10000 ? Math.round(Number(item.duration) / 1000) : Number(item.duration) || 0,
    plays: Number(item.plays || item.playback_count) || 0,
    permalink,
    official: !!(item.official || user.verified),
    explicit: !!item.explicit,
  };
}

async function loadSoundCloudCatalog() {
  try {
    const data = await fetchJSON('./catalog/tracks.json');
    const list = Array.isArray(data.tracks) ? data.tracks : [];
    state.catalog = list.map((t) => normalizeSoundCloud(t)).filter(Boolean);
  } catch (err) {
    console.warn('Не удалось загрузить базу SoundCloud', err);
    state.catalog = [];
  }
  state.catalogLoaded = true;
  if (state.view === 'home') renderHome();
  else if (state.view === 'search' && state.query.trim()) runSearch(state.query);
}

function soundcloudText(value) {
  return String(value || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/ё/g, 'е')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function searchSoundCloudCatalog(query) {
  const q = soundcloudText(query);
  if (!q) return [];
  const words = q.split(/\s+/).filter(Boolean);
  const score = (track) => {
    const title = soundcloudText(track.title);
    const artist = soundcloudText(track.artist + ' ' + track.artistKey);
    const all = title + ' ' + artist;
    const hits = words.filter((word) => all.includes(word)).length;
    if (!hits) return -1;
    let value = (hits / words.length) * 80;
    if (title.includes(q)) value += 45;
    if (artist.includes(q)) value += 25;
    if (track.official) value += 8;
    value += Math.log10((track.plays || 0) + 10) * 2;
    return value;
  };
  return state.catalog
    .map((track) => ({ track, score: score(track) }))
    .filter((row) => row.score >= 0)
    .sort((a, b) => b.score - a.score)
    .map((row) => row.track);
}

async function searchSoundCloudLive(query) {
  const proxy = String(state.soundcloudProxyUrl || '').trim();
  if (!proxy) return [];
  let endpoint;
  try {
    endpoint = new URL(proxy);
  } catch (err) {
    throw new Error('Проверь URL SoundCloud Worker');
  }
  if (endpoint.protocol !== 'https:' && endpoint.hostname !== 'localhost' && endpoint.hostname !== '127.0.0.1') {
    throw new Error('Поиск SoundCloud должен идти по HTTPS');
  }
  endpoint.searchParams.set('q', query);
  endpoint.searchParams.set('limit', '30');
  if (state.soundcloudClientId) endpoint.searchParams.set('client_id', state.soundcloudClientId);
  const data = await fetchJSON(endpoint.toString(), 15000);
  const list = Array.isArray(data) ? data : (data.collection || data.tracks || []);
  return list.map((t) => normalizeSoundCloud(t)).filter(Boolean);
}

async function soundcloudSearch(query) {
  const base = searchSoundCloudCatalog(query);
  if (!state.soundcloudProxyUrl) return base;
  const live = await searchSoundCloudLive(query);
  const seen = new Set(base.map((t) => t.key));
  return live.concat(base).filter((t) => {
    if (seen.has(t.key) && base.includes(t)) return true;
    if (seen.has(t.key)) return false;
    seen.add(t.key);
    return true;
  });
}

async function fetchJSON(url, ms = 12000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms);
  try {
    const res = await fetch(url, { headers: { Accept: 'application/json' }, signal: ctrl.signal });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function youtubeSearch(query) {
  const hosts = [invidiousHost, ...INVIDIOUS_HOSTS.filter((h) => h !== invidiousHost)];
  let lastError;
  for (const host of hosts) {
    try {
      const data = await fetchJSON(
        host + '/api/v1/search?q=' + encodeURIComponent(query) + '&type=video&sort_by=relevance'
      );
      if (!Array.isArray(data)) throw new Error('Некорректный ответ');
      invidiousHost = host;
      return data.map(normalizeYouTube).filter(Boolean);
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError || new Error('YouTube недоступен');
}

function rankYouTube(list, query) {
  const norm = (s) => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const q = norm(query);
  const words = q.split(' ').filter((w) => w.length > 2);
  const score = (t) => {
    let s = 0;
    if (t.official) s += 60;
    if (/ - topic$/i.test(t.artist)) s += 45;
    const text = norm(t.title + ' ' + t.artist);
    if (q && text.includes(q)) s += 25;
    else if (words.some((w) => text.includes(w))) s += 12;
    if (t.views) s += Math.log10(t.views + 10) * 4;
    if (t.duration >= 60 && t.duration <= 420) s += 5;
    return s;
  };
  return list.slice().sort((a, b) => score(b) - score(a));
}

function visibleYouTube() {
  const all = state.results.youtube || [];
  return state.originalsOnly
    ? all.filter((t) => isOriginalYouTube(t) && (!t.duration || t.duration <= 15 * 60))
    : all;
}

/* ---------- 18+: официальная версия вместо заблокированного видео ---------- */
function cleanTrackText(value) {
  return String(value || '')
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .replace(/\s*[-–—]\s*topic\s*$/i, '')
    .replace(/\s*[|•]\s*.*$/g, ' ')
    .replace(/\s+(?:ft|feat|featuring)\.?\s+.*$/i, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeSongText(value) {
  return String(value || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

function titleSimilarity(a, b) {
  const A = new Set(normalizeSongText(a).split(' ').filter((w) => w.length > 1));
  const B = new Set(normalizeSongText(b).split(' ').filter((w) => w.length > 1));
  if (!A.size || !B.size) return 0;
  let hits = 0;
  A.forEach((word) => { if (B.has(word)) hits++; });
  return hits / Math.min(A.size, B.size);
}

function altQuery(track, broad = false) {
  const title = cleanTrackText(track.title);
  const artist = cleanTrackText(track.artist);
  if (broad || !artist || /^youtube$/i.test(artist)) return title;
  const t = normalizeSongText(title);
  const a = normalizeSongText(artist);
  return a && t.includes(a) ? title : `${artist} ${title}`.trim();
}

function ytMusicUrl(query) {
  return 'https://music.youtube.com/search?q=' + encodeURIComponent(query);
}

function isTrustedChannel(track, artist) {
  if (!track) return false;
  const channel = String(track.artist || '');
  if (track.official) return true;
  if (/-\s*topic\s*$/i.test(channel)) return true;
  const wanted = normalizeSongText(cleanTrackText(artist));
  return !!wanted && normalizeSongText(channel) === wanted;
}

function artistSimilarity(channel, artist) {
  const tokens = (value) => new Set(
    normalizeSongText(String(value || '').replace(/-\s*topic\s*$/i, ''))
      .split(' ').filter((w) => w.length > 1)
  );
  const A = tokens(channel);
  const B = tokens(artist);
  if (!A.size || !B.size) return 0;
  const [small, big] = A.size <= B.size ? [A, B] : [B, A];
  let hits = 0;
  small.forEach((word) => { if (big.has(word)) hits++; });
  return hits / small.size;
}

function songTitleOf(track) {
  const full = cleanTrackText(track && track.title);
  const artistTokens = new Set(
    normalizeSongText(cleanTrackText(track && track.artist)).split(' ').filter((w) => w.length > 1)
  );
  if (!artistTokens.size) return full;
  const kept = normalizeSongText(full).split(' ').filter((w) => w.length > 1 && !artistTokens.has(w));
  return kept.length ? kept.join(' ') : full;
}

function altScore(candidate, original) {
  let score = 0;
  if (/-\s*topic\s*$/i.test(candidate.artist || '')) score += 70;
  if (candidate.official) score += 35;
  score += titleSimilarity(songTitleOf(candidate), songTitleOf(original)) * 70;
  if (original.duration && candidate.duration) {
    score += Math.max(0, 12 - Math.abs(original.duration - candidate.duration) / 8);
  }
  if (candidate.views) score += Math.log10(candidate.views + 10) * 2;
  return score;
}

async function findAlternativeVersion(track, { broad = false } = {}) {
  if (!track) return null;
  const query = altQuery(track, broad);
  if (!query) return null;
  let results = [];
  try {
    results = await youtubeSearch(query);
  } catch (err) {
    return null;
  }
  const tried = yt.altTried.get(track.key) || new Set();
  const wanted = songTitleOf(track);
  return results
    .filter((c) => c && c.videoId && c.videoId !== track.videoId)
    .filter((c) => !yt.broken.has(c.videoId) && !tried.has(c.videoId))
    .filter((c) => isOriginalYouTube(c))
    .filter((c) => isTrustedChannel(c, track.artist))
    .filter((c) => artistSimilarity(c.artist, track.artist) >= 0.5)
    .filter((c) => titleSimilarity(songTitleOf(c), wanted) >= 0.6)
    .sort((a, b) => altScore(b, track) - altScore(a, track))[0] || null;
}

function replaceQueueTrack(original, replacement) {
  const idx = state.queue.findIndex((t) => t.key === original.key);
  if (idx >= 0) {
    state.queue[idx] = replacement;
    state.index = idx;
  } else {
    state.queue = [replacement];
    state.index = 0;
  }
  renderQueue();
}

async function handleYouTubeBlocked(track, code) {
  const t = track || current();
  if (!t || t.source !== 'youtube' || t.key !== yt.key) return;
  dom.player.classList.remove('is-loading');
  setPlaying(false);
  t._ytBroken = true;
  if (t.videoId) yt.broken.add(t.videoId);
  dom.ytPh.hidden = false;
  dom.ytPh.textContent = 'YouTube не даёт встроить это видео — ищу официальную версию…';

  const depth = t._altDepth || 0;
  if (depth < 2) {
    const alt = await findAlternativeVersion(t);
    if (!current() || current().key !== t.key || yt.key !== t.key) return;
    if (alt) {
      const tried = yt.altTried.get(t.key) || new Set();
      tried.add(alt.videoId);
      yt.altTried.set(t.key, tried);
      alt._altDepth = depth + 1;
      replaceQueueTrack(t, alt);
      toast(`Включаю официальную версию: ${alt.title}`);
      startPlayback(alt);
      return;
    }
  }

  dom.ytPh.textContent = 'Видео с ограничением 18+ или запретом на встраивание';
  if (state.autoSkipAge) {
    toast('18+ — включаю следующий трек', { error: true });
    playNextPlayable();
    return;
  }
  showAgeGateModal(t, code);
}

function showAgeGateModal(track, code) {
  if (!track) return;
  const query = altQuery(track);
  const reason = code === 101 || code === 150
    ? 'YouTube пометил видео как 18+ или запретил встраивание.'
    : 'YouTube не разрешил встроить это видео.';
  openModal(`
    <div class="modal__head">
      <div>
        <div class="modal__kicker">Ограничение YouTube</div>
        <h3>Это видео не играет во встроенном плеере</h3>
      </div>
      <button class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button>
    </div>
    <div class="age-track">
      <span class="age-track__cover">${track.artwork ? artImgHTML(track) : icon('shield')}</span>
      <span class="age-track__meta">
        <span class="age-track__title">${esc(track.title)}</span>
        <span class="age-track__artist">${esc(track.artist)}</span>
      </span>
      <span class="age-track__badge">18+</span>
    </div>
    <p class="hint age-note">${esc(reason)} Встроенный плеер не может использовать вход Google — это запрет YouTube, а не ошибка VOLNA. Официальной версии без ограничения я не нашёл.</p>
    <div class="age-actions">
      <a class="btn btn--grad" href="${esc(track.permalink)}" target="_blank" rel="noopener">${icon('external')} Открыть на YouTube</a>
      <a class="btn btn--ghost" href="${esc(ytMusicUrl(query))}" target="_blank" rel="noopener">YouTube Music</a>
      <button class="btn btn--ghost" data-age-search>${icon('search')} Искать другую версию</button>
      <button class="btn btn--ghost" data-age-next>${icon('next')} Следующий трек</button>
      <button class="btn btn--ghost" data-age-file>${icon('plus')} Добавить свой файл</button>
    </div>
    <label class="check age-auto">
      <input type="checkbox" data-age-auto ${state.autoSkipAge ? 'checked' : ''}>
      <span>Если версии нет — сразу включать следующий трек</span>
    </label>
    <p class="hint age-foot">Легально слушать 18+ можно на YouTube или YouTube Music под своим аккаунтом. VOLNA не обходит возрастные ограничения и не скачивает видео.</p>
  `);

  const panel = dom.modalPanel;
  const searchBtn = $('[data-age-search]', panel);
  if (searchBtn) {
    searchBtn.addEventListener('click', async () => {
      searchBtn.disabled = true;
      searchBtn.innerHTML = `${icon('search')} Ищу…`;
      const alt = await findAlternativeVersion(track, { broad: true });
      if (alt) {
        closeModal();
        alt._altDepth = (track._altDepth || 0) + 1;
        replaceQueueTrack(track, alt);
        toast(`Нашёл версию: ${alt.title}`);
        startPlayback(alt);
      } else {
        searchBtn.disabled = false;
        searchBtn.innerHTML = `${icon('search')} Искать другую версию`;
        toast('Другой официальной версии не нашёл', { error: true });
      }
    });
  }
  const nextBtn = $('[data-age-next]', panel);
  if (nextBtn) nextBtn.addEventListener('click', () => { closeModal(); playNextPlayable(); });
  const fileBtn = $('[data-age-file]', panel);
  if (fileBtn) fileBtn.addEventListener('click', () => { closeModal(); if (dom.fileInput) dom.fileInput.click(); });
  const autoBtn = $('[data-age-auto]', panel);
  if (autoBtn) {
    autoBtn.addEventListener('change', () => {
      state.autoSkipAge = autoBtn.checked;
      persist();
      toast(autoBtn.checked ? '18+ теперь пропускаются автоматически' : 'Автопропуск 18+ выключен');
    });
  }
}

/* ---------- списки и разметка ---------- */
const lists = new Map();
let listSeq = 0;

function registerList(tracks) {
  const id = 'L' + (++listSeq);
  lists.set(id, tracks);
  return id;
}

function isLiked(key) {
  return state.likes.some((t) => t.key === key);
}

function current() {
  return state.queue[state.index] || null;
}

function currentPlaylist() {
  return state.playlists.find((p) => p.id === state.playlistId) || null;
}

function trackRowHTML(track, index) {
  const liked = isLiked(track.key);
  const badge = SOURCE_BADGE[track.source]
    ? `<span class="track__badge track__badge--${track.source}">${SOURCE_BADGE[track.source]}</span>`
    : '';
  const album = track.album ? ` · <span class="dim">${esc(track.album)}</span>` : '';
  const art = artImgHTML(track);
  return `
    <div class="track" data-key="${esc(track.key)}" data-index="${index}">
      <button class="track__index" data-action="play-row" aria-label="Воспроизвести ${esc(track.title)}">
        <span class="track__num">${String(index + 1).padStart(2, '0')}</span>
        <span class="track__play">${icon('play')}</span>
        <span class="track__eq" aria-hidden="true"><i></i><i></i><i></i></span>
      </button>
      <div class="track__art"><span class="art-ph">${icon('music')}</span>${art}</div>
      <div class="track__meta">
        <div class="track__title" title="${esc(track.title)}">${esc(track.title)}</div>
        <div class="track__sub">${esc(track.artist)}${album}</div>
      </div>
      ${badge}
      <div class="track__dur" data-dur-key="${esc(track.key)}">${durLabel(track)}</div>
      <div class="track__actions">
        <button class="icon-btn heart ${liked ? 'is-active' : ''}" data-action="like" data-like-key="${esc(track.key)}" aria-label="В избранное" aria-pressed="${liked}">${icon(liked ? 'heartFill' : 'heart')}</button>
        <button class="icon-btn" data-action="add-queue" aria-label="В очередь" title="В очередь">${icon('plus')}</button>
        <button class="icon-btn" data-action="menu" aria-label="Ещё" title="Ещё">${icon('more')}</button>
      </div>
    </div>`;
}

function trackListHTML(tracks) {
  if (!tracks || !tracks.length) return '';
  const id = registerList(tracks);
  return `<div class="tracks" data-list="${id}">${tracks.map((t, i) => trackRowHTML(t, i)).join('')}</div>`;
}

function cardHTML(track, listId, index) {
  const art = artImgHTML(track);
  return `
    <article class="card">
      <button class="card__art" data-action="play-card" data-list="${listId}" data-index="${index}" aria-label="Играть ${esc(track.title)}">
        ${art}
        <span class="card__ph">${icon('music')}</span>
        <span class="card__play">${icon('play')}</span>
      </button>
      <div class="card__title" title="${esc(track.title)}">${esc(track.title)}</div>
      <div class="card__sub">${esc(track.artist)}</div>
    </article>`;
}

function railSkeleton(count) {
  return Array.from({ length: count }, () =>
    '<div class="skel-card"><div class="skel"></div><div class="skel skel-line"></div><div class="skel skel-line short"></div></div>'
  ).join('');
}

function listSkeleton(count) {
  return `<div>${Array.from({ length: count }, () =>
    '<div class="skel-row"><div class="skel skel-art"></div><div class="skel-body"><div class="skel skel-line"></div><div class="skel skel-line short"></div></div></div>'
  ).join('')}</div>`;
}

function emptyState(iconName, title, text) {
  return `<div class="empty"><div class="empty__ico">${icon(iconName)}</div><h3>${esc(title)}</h3><p>${esc(text)}</p></div>`;
}

function errorPanel(text) {
  return `<div class="panel"><div><strong>${esc(text)}</strong><div class="hint">Проверь соединение и попробуй снова.</div></div><button class="btn btn--sm btn--ghost" data-action="retry">${icon('repeat')} Повторить</button></div>`;
}

/* ---------- сайдбар ---------- */
function plCoverStyle(playlist) {
  return `background:${plGradient(playlist)}`;
}

function renderSidebar() {
  if (!state.playlists.length) {
    dom.playlistList.innerHTML = '<p class="sidebar__empty">Пока пусто — создай первый.</p>';
    return;
  }
  dom.playlistList.innerHTML = state.playlists.map((p) => `
    <button class="pl-item ${state.view === 'playlist' && state.playlistId === p.id ? 'is-active' : ''}" data-playlist="${p.id}">
      <span class="pl-item__cover" style="${plCoverStyle(p)}">${esc(initials(p.name))}</span>
      <span class="pl-item__name">${esc(p.name)}</span>
      <span class="pl-item__count">${p.tracks.length}</span>
    </button>`).join('');
}

/* ---------- навигация ---------- */
function navigate(view, params = {}) {
  if (view === 'playlist' && params.id) state.playlistId = params.id;
  state.view = view;
  lists.clear();

  $$('.nav__item').forEach((b) => b.classList.toggle('is-active', b.dataset.nav === view || (view === 'playlist' && b.dataset.nav === 'library')));
  dom.pageTitle.textContent = { home: 'Главная', search: 'Поиск', library: 'Библиотека', playlist: 'Плейлист' }[view] || 'VOLNA';
  document.body.classList.remove('sidebar-open');
  window.scrollTo({ top: 0, behavior: 'auto' });
  renderSidebar();

  if (view === 'home') renderHome();
  else if (view === 'search') renderSearch();
  else if (view === 'library') renderLibrary();
  else if (view === 'playlist') renderPlaylist();

  if (view === 'search') {
    setTimeout(() => { try { dom.searchInput.focus({ preventScroll: true }); } catch (e) {} }, 60);
  }
}

function syncCurrentRows() {
  const c = current();
  $$('.track[data-key]').forEach((el) => {
    el.classList.toggle('is-current', !!c && el.dataset.key === c.key);
  });
  $$('.queue-item[data-qindex]').forEach((el) => {
    el.classList.toggle('is-current', Number(el.dataset.qindex) === state.index);
  });
}

/* ---------- главная ---------- */
let homeCache = null;

function renderHome() {
  lists.clear();
  dom.view.innerHTML = `
    <section class="hero">
      <div class="hero__eyebrow"><span class="dot"></span> SoundCloud · подборка VOLNA</div>
      <h1>Включай свою<br><em>волну.</em></h1>
      <p>Подборка треков любимых артистов из SoundCloud. Ищи музыку, собирай плейлисты и слушай через официальный встроенный плеер.</p>
      <div class="hero__chips">
        ${RUSSIAN_ARTISTS.slice(0, 8).map((a) => `<button class="chip" data-action="artist-search" data-artist="${esc(a.name)}">${esc(a.name)}</button>`).join('')}
      </div>
    </section>

    <section class="section">
      <div class="section__head">
        <h2>Артисты из базы SoundCloud</h2>
        <button class="linkish" data-action="artist-search" data-artist="${esc(state.homeArtist)}" id="rusSearchAll">Все треки ${icon('next')}</button>
      </div>
      <div class="hero__chips" id="rusChips" style="margin-top:0">
        ${RUSSIAN_ARTISTS.map((a) => `<button class="chip ${state.homeArtist === a.name ? 'is-on' : ''}" data-action="rus-artist" data-artist="${esc(a.name)}">${esc(a.name)}</button>`).join('')}
      </div>
      <div class="rail" id="rusRail" style="margin-top:18px">${railSkeleton(6)}</div>
    </section>

    <section class="section">
      <div class="section__head">
        <h2>Самое популярное в базе</h2>
        <button class="linkish" data-action="play-rail">Слушать всё ${icon('play')}</button>
      </div>
      <div class="rail" id="homeRail">${railSkeleton(6)}</div>
    </section>

    <section class="section">
      <div class="section__head">
        <h2>Ещё в каталоге</h2>
        <span class="section__hint">SoundCloud</span>
      </div>
      <div id="homeList">${listSkeleton(5)}</div>
    </section>`;

  loadHomeData();
  loadRussianRail(state.homeArtist);
}

let rusSeq = 0;

async function loadRussianRail(artistName) {
  const rail = $('#rusRail');
  if (!rail) return;
  const seq = ++rusSeq;
  const artist = RUSSIAN_ARTISTS.find((a) => a.name === artistName) || RUSSIAN_ARTISTS[0];
  rail.innerHTML = railSkeleton(6);

  if (!state.catalogLoaded) return;
  if (seq !== rusSeq || state.view !== 'home' || !document.contains(rail)) return;
  const tracks = state.catalog
    .filter((t) => t.artistKey === artist.name)
    .sort((a, b) => (b.plays || 0) - (a.plays || 0))
    .slice(0, 14);
  if (!tracks.length) {
    rail.innerHTML = `<div class="panel"><div><strong>Пока нет треков ${esc(artist.name)} в базе</strong><div class="hint">Можно открыть поиск SoundCloud или подключить живой каталог.</div></div><button class="btn btn--sm btn--ghost" data-action="sc-settings">${icon('settings')} Настроить</button></div>`;
    return;
  }
  const listId = registerList(tracks);
  rail.innerHTML = tracks.map((t, i) => cardHTML(t, listId, i)).join('');
  rail.dataset.list = listId;
  syncCurrentRows();
}

async function loadHomeData() {
  const rail = $('#homeRail');
  const list = $('#homeList');
  if (!rail || !list) return;
  if (!state.catalogLoaded) return;
  if (state.view !== 'home' || !document.contains(rail)) return;
  const popular = state.catalog.slice().sort((a, b) => (b.plays || 0) - (a.plays || 0));
  const weekTracks = popular.slice(0, 14);
  const monthTracks = popular.slice(14, 30);
  homeCache = { weekTracks, monthTracks };
  if (!weekTracks.length) {
    rail.innerHTML = errorPanel('Не удалось загрузить базу SoundCloud');
    list.innerHTML = '';
    return;
  }
  const railId = registerList(weekTracks);
  rail.innerHTML = weekTracks.map((t, i) => cardHTML(t, railId, i)).join('');
  rail.dataset.list = railId;
  list.innerHTML = monthTracks.length ? trackListHTML(monthTracks) : '';
  syncCurrentRows();
}

/* ---------- поиск ---------- */
let searchTimer = null;
let searchSeq = 0;

function renderSearch() {
  lists.clear();
  const q = state.query.trim();

  if (!q) {
    dom.view.innerHTML = `
      <section class="searchhead">
        <div class="searchhead__kicker">SoundCloud · каталог</div>
        <h1 class="searchhead__title">Найди свою волну</h1>
        <p class="hint" style="margin-top:8px">Ищи по базе оригинальных релизов или подключи живой поиск SoundCloud.</p>
      </section>
      <section class="section">
        <div class="section__head"><h2>Русские артисты</h2><span class="section__hint">${state.catalog.length} треков в базе</span></div>
        <div class="hero__chips" style="margin-top:0">
          ${RUSSIAN_ARTISTS.map((a) => `<button class="chip" data-action="artist-search" data-artist="${esc(a.name)}">${esc(a.name)}</button>`).join('')}
        </div>
        <div class="section__head" style="margin-top:28px"><h2>Настроения</h2><span class="section__hint">По SoundCloud</span></div>
        <div class="hero__chips" style="margin-top:0">
          ${GENRES.map((g) => `<button class="chip" data-action="genre" data-genre="${esc(g)}">${esc(g)}</button>`).join('')}
        </div>
        <div style="margin-top:26px">
          <div class="notice notice--sc">${icon('info')} Воспроизведение идёт официальным SoundCloud-плеером. База работает без ключей; живой поиск требует Worker и client_id (можно задать его в настройках или как секрет Worker).</div>
          <div class="sc-search-settings"><button class="btn btn--ghost btn--sm" data-action="sc-settings">${icon('settings')} Настроить поиск SoundCloud</button></div>
        </div>
      </section>`;
    return;
  }

  const list = state.results.soundcloud || [];

  let body = '';
  if (state.searchLoading) {
    body = listSkeleton(6);
  } else if (!list.length) {
    body = emptyState(
      'search',
      'Ничего не нашлось',
      state.soundcloudError
        ? 'Живой поиск не ответил. Проверь client_id и Worker; встроенная база всё ещё доступна по артистам на странице поиска.'
        : 'В этой версии базы такого трека нет. Подключи живой поиск или добавь ссылку на SoundCloud.'
    );
  } else {
    body = trackListHTML(list);
  }

  dom.view.innerHTML = `
    <section class="searchhead">
      <div class="searchhead__kicker">SoundCloud · поиск</div>
      <h1 class="searchhead__title">«${esc(q)}»</h1>
      <div class="seg-wrap">
        <div class="seg">
          <button class="seg__btn is-active">SoundCloud <span>${list.length}</span></button>
        </div>
      </div>
      <div class="tab-tools" style="margin-top:14px">
        ${list.length ? `<button class="btn btn--ghost btn--sm" data-action="save-sc-all">${icon('plus')} Сохранить всё</button>` : ''}
        <button class="btn btn--ghost btn--sm" data-action="sc-settings">${icon('settings')} Поиск и API</button>
        <a class="btn btn--ghost btn--sm" href="https://soundcloud.com/search?q=${encodeURIComponent(q)}" target="_blank" rel="noopener">${icon('external')} Искать на SoundCloud</a>
      </div>
      <div class="notice notice--sc">${icon('info')} Воспроизведение — официальный SoundCloud embed. ${state.soundcloudProxyUrl ? 'Живой поиск подключён; в выдаче могут быть пользовательские загрузки.' : 'Сейчас показана встроенная подборка VOLNA.'}${state.soundcloudError ? ' Worker временно недоступен — показана база.' : ''}</div>
    </section>
    <section class="section">${body}</section>`;

  syncCurrentRows();
}

async function runSearch(query) {
  const q = query.trim();
  if (!q) return;
  const seq = ++searchSeq;
  state.searchLoading = true;
  state.searchError = null;
  state.youtubeError = false;
  state.soundcloudError = false;
  renderSearch();

  const [sc] = await Promise.allSettled([soundcloudSearch(q)]);
  if (seq !== searchSeq) return;

  state.results = {
    soundcloud: sc.status === 'fulfilled' ? sc.value : searchSoundCloudCatalog(q),
    youtube: [],
    audius: [],
    itunes: [],
  };
  state.soundcloudError = sc.status === 'rejected';
  state.searchError = null;
  state.youtubeError = false;
  state.searchLoading = false;

  if (state.view === 'search') renderSearch();
}

function openSoundCloudSettings() {
  openModal(`
    <div class="modal__head">
      <div>
        <div class="modal__kicker">Каталог</div>
        <h3>Поиск SoundCloud</h3>
      </div>
      <button class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button>
    </div>
    <p class="hint sc-settings__intro">База VOLNA и добавление ссылок работают без подписки и API. Для создания нового SoundCloud API-приложения нужна активная подписка Artist Pro. Не покупай её ради VOLNA: если у тебя нет собственного client_id, оставь поля пустыми.</p>
    <form id="scSettingsForm" class="form">
      <div class="field">
        <label for="scClientId">SoundCloud client_id</label>
        <input id="scClientId" name="clientId" autocomplete="off" spellcheck="false" maxlength="160" value="${esc(state.soundcloudClientId)}" placeholder="Например, из своего SoundCloud API app">
      </div>
      <div class="field">
        <label for="scWorkerUrl">URL поиска Worker (необязательно)</label>
        <input id="scWorkerUrl" name="workerUrl" type="url" inputmode="url" autocomplete="url" spellcheck="false" maxlength="500" value="${esc(state.soundcloudProxyUrl)}" placeholder="https://volna-sc-search.example.workers.dev">
      </div>
      <p class="hint">SoundCloud не разрешает прямой запрос к search API из браузера (CORS). Worker проксирует только поиск; client_id можно ввести здесь или сохранить секретом Worker. Если для API-приложения требуется Artist Pro, оставь эти поля пустыми: встроенная база и ручное добавление ссылок продолжат работать.</p>
      <div class="modal__actions">
        <button type="button" class="btn btn--ghost" data-close>Отмена</button>
        <button type="submit" class="btn btn--grad">${icon('check')} Сохранить</button>
      </div>
    </form>
    <p class="sc-settings__docs"><a href="https://developers.soundcloud.com/" target="_blank" rel="noopener">Документация SoundCloud API ${icon('external')}</a></p>
  `);
  const form = $('#scSettingsForm');
  if (!form) return;
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    state.soundcloudClientId = String(fd.get('clientId') || '').trim();
    state.soundcloudProxyUrl = String(fd.get('workerUrl') || '').trim().replace(/\/+$/, '');
    persist();
    closeModal();
    toast(state.soundcloudProxyUrl ? 'Живой поиск SoundCloud подключён' : 'Сохранена локальная база SoundCloud');
    if (state.view === 'search' && state.query.trim()) runSearch(state.query);
  });
}

/* ---------- библиотека ---------- */
function renderLibrary() {
  lists.clear();
  const tabs = [
    ['likes', 'Избранное', state.likes.length],
    ['playlists', 'Плейлисты', state.playlists.length],
    ['files', 'Файлы', state.local.length],
    ['links', 'Ссылки', state.links.length],
  ];
  let body = '';

  if (state.libTab === 'likes') {
    body = state.likes.length
      ? `<div class="tab-tools"><button class="btn btn--grad btn--sm" data-action="play-likes">${icon('play')} Играть всё</button><span class="muted-note">${state.likes.length} ${plural(state.likes.length, 'трек', 'трека', 'треков')}</span></div>` + trackListHTML(state.likes)
      : emptyState('heart', 'Пока пусто', 'Нажимай на сердечко у любого трека — он появится здесь и сохранится в браузере.');
  } else if (state.libTab === 'playlists') {
    body = `<div class="pl-grid">
      ${state.playlists.map((p) => `
        <button class="pl-card" data-action="open-playlist" data-id="${p.id}">
          <span class="pl-card__cover" style="${plCoverStyle(p)}">${esc(initials(p.name))}</span>
          <span class="pl-card__name">${esc(p.name)}</span>
          <span class="pl-card__sub">${p.tracks.length} ${plural(p.tracks.length, 'трек', 'трека', 'треков')}</span>
        </button>`).join('')}
      <button class="pl-card pl-card--new" data-action="new-playlist">${icon('plus')}<span>Новый плейлист</span></button>
    </div>`;
  } else if (state.libTab === 'files') {
    body = `<div class="tab-tools">
        <button class="btn btn--grad btn--sm" data-action="upload">${icon('upload')} Загрузить файлы</button>
        <span class="muted-note">Файлы не загружаются в сеть — играют прямо с устройства. Список живёт до перезагрузки страницы.</span>
      </div>` +
      (state.local.length
        ? `<div class="tab-tools" style="margin-top:0"><button class="btn btn--ghost btn--sm" data-action="play-local">${icon('play')} Играть всё</button></div>` + trackListHTML(state.local)
        : emptyState('folder', 'Своя музыка', 'Перетащи аудиофайлы в окно или нажми «Загрузить файлы». Название вида «Артист - Трек.mp3» разберётся автоматически.'));
  } else {
    body = `<div class="tab-tools">
        <button class="btn btn--grad btn--sm" data-action="add-link">${icon('link')} Добавить по ссылке</button>
        <span class="muted-note">Прямые ссылки на аудио и видео YouTube.</span>
      </div>` +
      (state.links.length
        ? `<div class="tab-tools" style="margin-top:0"><button class="btn btn--ghost btn--sm" data-action="play-links">${icon('play')} Играть всё</button></div>` + trackListHTML(state.links)
        : emptyState('link', 'Только твои ссылки', 'Вставь прямую ссылку на mp3 или видео YouTube — трек появится здесь и сохранится в браузере.'));
  }

  dom.view.innerHTML = `
    <header class="pagehead">
      <div class="pagehead__kicker">Твоё</div>
      <h1>Библиотека</h1>
    </header>
    <div class="seg-wrap">
      <div class="seg">
        ${tabs.map(([id, label, count]) => `<button class="seg__btn ${state.libTab === id ? 'is-active' : ''}" data-action="lib-tab" data-tab="${id}">${label} <span>${count}</span></button>`).join('')}
      </div>
    </div>
    <section class="section">${body}</section>`;

  syncCurrentRows();
}

/* ---------- плейлист ---------- */
function renderPlaylist() {
  lists.clear();
  const pl = currentPlaylist();
  if (!pl) { navigate('library'); return; }
  const total = pl.tracks.reduce((sum, t) => sum + (Number(t.duration) || 0), 0);

  dom.view.innerHTML = `
    <header class="pl-head">
      <div class="pl-head__cover" style="${plCoverStyle(pl)}">${esc(initials(pl.name))}</div>
      <div class="pl-head__meta">
        <div class="kicker">Плейлист</div>
        <h1>${esc(pl.name)}</h1>
        <div class="pl-head__sub">${pl.tracks.length} ${plural(pl.tracks.length, 'трек', 'трека', 'треков')}${total ? ' · ' + fmt(total) : ''}</div>
        <div class="pl-head__actions">
          <button class="btn btn--grad" data-action="play-playlist">${icon('play')} Играть</button>
          <button class="icon-btn" data-action="delete-playlist" title="Удалить плейлист" aria-label="Удалить плейлист">${icon('trash')}</button>
        </div>
      </div>
    </header>
    <section class="section">
      ${pl.tracks.length
        ? trackListHTML(pl.tracks)
        : emptyState('music', 'Плейлист пуст', 'Открой меню «⋯» у любого трека и добавь его сюда.')}
    </section>`;

  syncCurrentRows();
}

/* ---------- плеер ---------- */
let scrubbing = false;
let playToken = 0;

function setPlaying(value) {
  state.playing = !!value;
  dom.player.classList.toggle('is-playing', state.playing);
  document.body.classList.toggle('is-playing', state.playing);
  document.body.classList.toggle('is-paused', !state.playing);
  dom.playBtn.innerHTML = icon(state.playing ? 'pause' : 'play');
  dom.playBtn.setAttribute('aria-label', state.playing ? 'Пауза' : 'Воспроизвести');
  try {
    if ('mediaSession' in navigator) navigator.mediaSession.playbackState = state.playing ? 'playing' : 'paused';
  } catch (e) { /* Media Session is best effort */ }
}

function updateMediaSession(track) {
  if (!('mediaSession' in navigator)) return;
  const session = navigator.mediaSession;
  if (!track) {
    try { session.metadata = null; session.playbackState = 'none'; } catch (e) { /* noop */ }
    return;
  }
  try {
    if ('MediaMetadata' in window) {
      session.metadata = new MediaMetadata({
        title: track.title,
        artist: track.artist,
        album: track.source === 'soundcloud' ? 'SoundCloud · VOLNA' : 'VOLNA',
        artwork: track.artwork ? [
          { src: track.artwork, sizes: '512x512', type: 'image/jpeg' },
        ] : [],
      });
    }
    const handlers = {
      play: () => togglePlay(),
      pause: () => togglePlay(),
      previoustrack: () => prev(),
      nexttrack: () => next(false),
      seekbackward: (event) => seekBy(-(event.seekOffset || 10)),
      seekforward: (event) => seekBy(event.seekOffset || 10),
      seekto: (event) => {
        if (event.seekTime != null && state.dur) commitScrub(clamp(event.seekTime / state.dur, 0, 1));
      },
    };
    Object.entries(handlers).forEach(([action, handler]) => {
      try { session.setActionHandler(action, handler); } catch (e) { /* optional action */ }
    });
  } catch (e) { /* unsupported individual action */ }
}

function updatePlayer() {
  const t = current();
  if (!t) {
    dom.pTitle.textContent = 'Ничего не играет';
    dom.pArtist.textContent = 'Выбери трек — и погнали';
    dom.pArtImg.hidden = true;
    dom.pArtImg.removeAttribute('src');
    dom.pLike.classList.remove('is-active');
    dom.pLike.innerHTML = icon('heart');
    dom.player.classList.remove('is-playing');
    dom.playBtn.innerHTML = icon('play');
    setProgress(0, 0);
    document.title = 'VOLNA — музыка без границ';
    updateMediaSession(null);
    state._uiKey = null;
    return;
  }
  dom.pTitle.textContent = t.title;
  dom.pArtist.textContent = t.artist +
    (t.source === 'itunes' ? ' · 30 сек превью' : t.source === 'local' ? ' · локальный файл' : '');
  if (t.artwork) {
    if (dom.pArtImg.getAttribute('src') !== t.artwork) {
      const alts = (t.artworkAlts || []).filter((u) => u && u !== t.artwork);
      if (alts.length) dom.pArtImg.dataset.alts = JSON.stringify(alts);
      else delete dom.pArtImg.dataset.alts;
      dom.pArtImg.src = t.artwork;
    }
    dom.pArtImg.hidden = false;
    dom.pArtImg.classList.remove('is-broken');
  } else {
    dom.pArtImg.hidden = true;
    dom.pArtImg.removeAttribute('src');
  }
  const liked = isLiked(t.key);
  dom.pLike.classList.toggle('is-active', liked);
  dom.pLike.innerHTML = icon(liked ? 'heartFill' : 'heart');
  dom.pLike.setAttribute('aria-pressed', String(liked));
  dom.playBtn.innerHTML = icon(state.playing ? 'pause' : 'play');
  dom.player.classList.toggle('is-playing', state.playing);
  document.title = `${t.title} — ${t.artist} · VOLNA`;
  updateMediaSession(t);
  if (t.key !== state._uiKey) {
    state._uiKey = t.key;
    setProgress(0, t.duration || 0);
  }
}

function updateModes() {
  dom.shuffleBtn.classList.toggle('is-on', state.shuffle);
  dom.shuffleBtn.title = state.shuffle ? 'Перемешивание включено' : 'Перемешать';
  dom.repeatBtn.classList.toggle('is-on', state.repeat !== 'off');
  dom.repeatBtn.classList.toggle('is-one', state.repeat === 'one');
  dom.repeatBtn.title = state.repeat === 'off' ? 'Повтор выключен' : state.repeat === 'all' ? 'Повтор очереди' : 'Повтор трека';
}

function updateVolumeUI() {
  const level = state.muted ? 0 : state.volume;
  dom.volume.value = String(state.volume);
  dom.volume.style.setProperty('--v', Math.round(level * 100) + '%');
  dom.muteBtn.innerHTML = icon(level === 0 ? 'volumeOff' : 'volume');
  dom.muteBtn.classList.toggle('is-on', state.muted);
  dom.muteBtn.title = state.muted ? 'Включить звук' : 'Выключить звук';
}

function setProgress(cur, dur) {
  state.cur = Number(cur) || 0;
  state.dur = Number(dur) || 0;
  if (!scrubbing) {
    const pct = state.dur ? clamp(state.cur / state.dur, 0, 1) * 100 : 0;
    dom.pFill.style.width = pct + '%';
    dom.pKnob.style.left = pct + '%';
    dom.curTime.textContent = fmt(state.cur);
    dom.progress.setAttribute('aria-valuenow', String(Math.round(pct)));
  }
  dom.durTime.textContent = fmt(state.dur || (current() ? current().duration : 0));
  try {
    if ('mediaSession' in navigator && state.dur > 0) {
      navigator.mediaSession.setPositionState({
        duration: state.dur,
        playbackRate: 1,
        position: clamp(state.cur, 0, state.dur),
      });
    }
  } catch (e) { /* position state is optional */ }
}

function updateBuffered() {
  const a = dom.audio;
  try {
    if (!a.duration || !a.buffered.length) { dom.pBuffer.style.width = '0%'; return; }
    const end = a.buffered.end(a.buffered.length - 1);
    dom.pBuffer.style.width = clamp((end / a.duration) * 100, 0, 100) + '%';
  } catch (e) {
    dom.pBuffer.style.width = '0%';
  }
}

function fracFromX(clientX) {
  const rect = dom.progress.getBoundingClientRect();
  return clamp((clientX - rect.left) / rect.width, 0, 1);
}

function previewScrub(frac) {
  dom.pFill.style.width = frac * 100 + '%';
  dom.pKnob.style.left = frac * 100 + '%';
  const d = state.dur || (current() ? current().duration : 0) || 0;
  dom.curTime.textContent = fmt(d * frac);
}

function commitScrub(frac) {
  const t = current();
  if (!t) return;
  if (t.source === 'youtube') {
    if (yt.player) {
      try {
        const d = yt.player.getDuration() || 0;
        yt.player.seekTo(d * frac, true);
      } catch (e) { /* noop */ }
    }
    return;
  }
  if (t.source === 'soundcloud') {
    try { if (sc.widget) sc.widget.seekTo((t.duration || state.dur || 0) * frac * 1000); } catch (e) { /* noop */ }
    return;
  }
  if (dom.audio.duration) {
    dom.audio.currentTime = dom.audio.duration * frac;
    setProgress(dom.audio.currentTime, dom.audio.duration);
  } else if (Number(t.duration)) {
    dom.audio.currentTime = Number(t.duration) * frac;
  }
}

async function streamUrlFor(track) {
  if (track.source === 'audius' && !track._fresh) {
    await refreshAudiusTrack(track);
    track._fresh = true;
  }
  return track.streamUrl || track.fileUrl || '';
}

async function playFromList(list, index) {
  if (!list || !list[index]) return;
  state.queue = list.slice();
  state.index = index;
  renderQueue();
  await startPlayback(state.queue[index]);
}

async function startPlayback(track) {
  if (!track) return;
  const found = state.queue.findIndex((t) => t.key === track.key);
  if (found >= 0) state.index = found;
  const token = ++playToken;

  updatePlayer();
  syncCurrentRows();
  renderQueue();
  updateModes();

  if (track.source === 'youtube') {
    closeSoundCloud();
    delete track._ytBroken;
    dom.audio.pause();
    dom.audio.removeAttribute('src');
    try { dom.audio.load(); } catch (e) { /* noop */ }
    await playYouTubeTrack(track);
    return;
  }

  if (track.source === 'soundcloud') {
    dom.audio.pause();
    dom.audio.removeAttribute('src');
    try { dom.audio.load(); } catch (e) { /* noop */ }
    closeYt();
    closeSoundCloud();
    await playSoundCloudTrack(track);
    return;
  }

  closeSoundCloud();
  clearInterval(yt.timer);
  if (yt.player) { try { yt.player.pauseVideo(); } catch (e) { /* noop */ } }
  dom.ytDock.classList.remove('is-open');

  dom.player.classList.add('is-loading');
  try {
    const src = await streamUrlFor(track);
    if (token !== playToken) return;
    if (!src) throw new Error('Нет источника');
    if (dom.audio.getAttribute('src') !== src) dom.audio.src = src;
    dom.audio.muted = state.muted;
    dom.audio.volume = state.volume;
    if (dom.audio.ended) dom.audio.currentTime = 0;
    await dom.audio.play();
    if (token !== playToken) return;
    setPlaying(true);
  } catch (err) {
    if (token !== playToken) return;
    if (track.source === 'audius' && !track._retried) {
      track._retried = true;
      delete track.streamUrl;
      dom.player.classList.remove('is-loading');
      return startPlayback(track);
    }
    console.warn('playback error', err);
    setPlaying(false);
    toast(
      track.source === 'itunes'
        ? 'Превью недоступно — возможно, трек нельзя слушать в этом регионе'
        : 'Не удалось воспроизвести трек',
      { error: true }
    );
  } finally {
    if (token === playToken) dom.player.classList.remove('is-loading');
  }
}

async function togglePlay() {
  const t = current();
  if (!t) {
    if (state.queue.length) {
      state.index = 0;
      return startPlayback(state.queue[0]);
    }
    toast('Сначала выбери трек');
    return;
  }
  if (t.source === 'youtube') {
    if (!dom.ytDock.classList.contains('is-open') || !yt.player) return startPlayback(t);
    try {
      const YTS = window.YT && window.YT.PlayerState;
      if (YTS && yt.player.getPlayerState() === YTS.PLAYING) yt.player.pauseVideo();
      else yt.player.playVideo();
    } catch (e) {
      startPlayback(t);
    }
    return;
  }
  if (t.source === 'soundcloud') {
    if (!sc.widget || sc.key !== t.key) return startPlayback(t);
    try {
      if (state.playing) sc.widget.pause();
      else sc.widget.play();
    } catch (e) {
      startPlayback(t);
    }
    return;
  }
  if (!dom.audio.getAttribute('src')) return startPlayback(t);
  if (dom.audio.paused) {
    if (dom.audio.ended) dom.audio.currentTime = 0;
    try { await dom.audio.play(); } catch (e) { startPlayback(t); }
  } else {
    dom.audio.pause();
  }
}

function replayCurrent() {
  const t = current();
  if (!t) return;
  if (t.source === 'youtube') {
    if (yt.player) { try { yt.player.seekTo(0, true); yt.player.playVideo(); } catch (e) { startPlayback(t); } }
    else startPlayback(t);
  } else if (t.source === 'soundcloud') {
    if (sc.widget) {
      try { sc.widget.seekTo(0); sc.widget.play(); } catch (e) { startPlayback(t); }
    } else startPlayback(t);
  } else {
    try { dom.audio.currentTime = 0; } catch (e) { /* noop */ }
    dom.audio.play().catch(() => startPlayback(t));
  }
}

function handleEnded() {
  if (!state.queue.length) return;
  if (state.repeat === 'one') { replayCurrent(); return; }
  next(true);
}

function next(auto = false) {
  if (!state.queue.length) return;
  const t = current();
  if (auto && state.repeat === 'one' && t) { replayCurrent(); return; }
  if (state.shuffle && state.queue.length > 1) {
    let i = state.index;
    while (i === state.index) i = Math.floor(Math.random() * state.queue.length);
    state.index = i;
  } else if (state.index < state.queue.length - 1) {
    state.index++;
  } else if (state.repeat === 'all') {
    state.index = 0;
  } else {
    if (auto) {
      setPlaying(false);
      if (t && t.source === 'youtube') { try { yt.player.pauseVideo(); } catch (e) { /* noop */ } }
      else if (t && t.source === 'soundcloud') { try { sc.widget && sc.widget.pause(); } catch (e) { /* noop */ } }
      else dom.audio.pause();
      updatePlayer();
    }
    return;
  }
  startPlayback(state.queue[state.index]);
}

function prev() {
  if (!state.queue.length) return;
  const t = current();
  if (t && t.source !== 'youtube' && t.source !== 'soundcloud' && dom.audio.currentTime > 4) {
    dom.audio.currentTime = 0;
    return;
  }
  if (t && t.source === 'soundcloud' && state.cur > 4) {
    try { if (sc.widget) sc.widget.seekTo(0); } catch (e) { /* noop */ }
    return;
  }
  state.index = state.index > 0 ? state.index - 1 : (state.repeat === 'all' ? state.queue.length - 1 : 0);
  startPlayback(state.queue[state.index]);
}

/* ---------- очередь ---------- */
function renderQueue() {
  const q = state.queue;
  dom.queueSub.textContent = q.length
    ? `${q.length} ${plural(q.length, 'трек', 'трека', 'треков')}`
    : 'Пусто';
  dom.clearQueue.disabled = !q.length;
  dom.queueList.innerHTML = q.length
    ? q.map((t, i) => `
      <div class="queue-item ${i === state.index ? 'is-current' : ''}" data-qindex="${i}">
        <div class="queue-item__art">
          ${t.artwork ? artImgHTML(t) : icon('music')}
        </div>
        <div class="queue-item__meta">
          <div class="queue-item__title">${esc(t.title)}</div>
          <div class="queue-item__sub">${esc(t.artist)}</div>
        </div>
        <button class="icon-btn queue-item__x" data-action="queue-remove" data-qindex="${i}" aria-label="Убрать из очереди">${icon('close')}</button>
      </div>`).join('')
    : `<div class="empty empty--sm">${icon('queue')}<p>Очередь пуста</p></div>`;
}

async function removeFromQueue(index) {
  if (index < 0 || index >= state.queue.length) return;
  const wasCurrent = index === state.index;
  state.queue.splice(index, 1);
  if (index < state.index) state.index--;
  if (wasCurrent) {
    if (state.queue.length) {
      state.index = Math.min(index, state.queue.length - 1);
      renderQueue();
      await startPlayback(state.queue[state.index]);
      } else {
        state.index = -1;
        dom.audio.pause();
        closeYt();
        closeSoundCloud();
        setPlaying(false);
      updatePlayer();
    }
  }
  renderQueue();
  syncCurrentRows();
}

function clearQueue() {
  state.queue = [];
  state.index = -1;
  dom.audio.pause();
  closeYt();
  closeSoundCloud();
  setPlaying(false);
  renderQueue();
  updatePlayer();
  syncCurrentRows();
}

function toggleQueuePanel(force) {
  const open = typeof force === 'boolean' ? force : !dom.queuePanel.classList.contains('is-open');
  dom.queuePanel.classList.toggle('is-open', open);
  dom.queueBtn.classList.toggle('is-on', open);
}

/* ---------- SoundCloud official widget ---------- */
const sc = { widget: null, iframe: null, apiPromise: null, key: null, timer: null };

function loadSoundCloudWidgetAPI() {
  if (window.SC && window.SC.Widget) return Promise.resolve();
  if (sc.apiPromise) return sc.apiPromise;
  sc.apiPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://w.soundcloud.com/player/api.js';
    script.onload = () => (window.SC && window.SC.Widget ? resolve() : reject(new Error('SoundCloud API не загрузился')));
    script.onerror = () => reject(new Error('SoundCloud API недоступен'));
    document.head.appendChild(script);
  }).catch((err) => {
    sc.apiPromise = null;
    throw err;
  });
  return sc.apiPromise;
}

function scWidgetURL(track) {
  const params = new URLSearchParams({
    url: track.permalink,
    color: 'ff5500',
    auto_play: 'true',
    hide_related: 'true',
    show_comments: 'false',
    show_user: 'true',
    show_reposts: 'false',
    show_teaser: 'false',
    visual: 'false',
    buying: 'false',
    sharing: 'false',
    download: 'false',
  });
  return 'https://w.soundcloud.com/player/?' + params.toString();
}

async function playSoundCloudTrack(track) {
  const key = track.key;
  const token = playToken;
  dom.scDock.classList.add('is-open');
  dom.scPh.hidden = false;
  dom.scPh.textContent = 'Подключаем официальный SoundCloud-плеер…';
  dom.player.classList.add('is-loading');
  sc.key = key;
  if (dom.scOpenTrack) dom.scOpenTrack.href = track.permalink;

  try {
    await loadSoundCloudWidgetAPI();
  } catch (err) {
    if (token !== playToken || !current() || current().key !== key) return;
    dom.player.classList.remove('is-loading');
    dom.scPh.textContent = 'SoundCloud сейчас недоступен. Попробуй открыть трек напрямую.';
    setPlaying(false);
    toast('Не удалось подключить SoundCloud', { error: true });
    return;
  }
  if (token !== playToken || !current() || current().key !== key) return;

  try {
    if (sc.widget) {
      try { sc.widget.pause(); } catch (e) { /* noop */ }
    }
    const frame = document.createElement('iframe');
    frame.id = 'scPlayerFrame';
    frame.title = `SoundCloud: ${track.title} — ${track.artist}`;
    frame.src = scWidgetURL(track);
    frame.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
    frame.loading = 'eager';
    frame.scrolling = 'no';
    frame.setAttribute('allowtransparency', 'true');
    frame.setAttribute('frameborder', '0');
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    dom.scHolder.appendChild(frame);
    sc.iframe = frame;
    const widget = window.SC.Widget(frame);
    sc.widget = widget;
    const events = window.SC.Widget.Events;
    const currentTrack = () => sc.widget === widget && sc.key === key && current() && current().key === key;

    widget.bind(events.READY, () => {
      if (!currentTrack()) return;
      try { widget.setVolume(state.muted ? 0 : Math.round(state.volume * 100)); } catch (e) { /* noop */ }
      try { widget.play(); } catch (e) { /* browser autoplay policy */ }
      dom.scPh.hidden = true;
      dom.player.classList.remove('is-loading');
      if (track.duration) setProgress(0, track.duration);
    });
    widget.bind(events.PLAY, () => {
      if (!currentTrack()) return;
      setPlaying(true);
      dom.scPh.hidden = true;
      dom.player.classList.remove('is-loading');
    });
    widget.bind(events.PAUSE, () => {
      if (currentTrack()) setPlaying(false);
    });
    widget.bind(events.FINISH, () => {
      if (!currentTrack()) return;
      setPlaying(false);
      handleEnded();
    });
    widget.bind(events.PLAY_PROGRESS, (event) => {
      if (!currentTrack()) return;
      const duration = Number(event && event.duration) / 1000 || track.duration || 0;
      const position = Number(event && event.currentPosition) / 1000 || 0;
      if (duration && !track.duration) {
        track.duration = Math.round(duration);
        refreshDurations();
      }
      setProgress(position, duration);
    });
    const errorEvent = events.ERROR;
    if (errorEvent) widget.bind(errorEvent, () => {
      if (!currentTrack()) return;
      dom.player.classList.remove('is-loading');
      dom.scPh.hidden = false;
      dom.scPh.textContent = 'SoundCloud не разрешил воспроизвести этот трек.';
      setPlaying(false);
      toast('Трек недоступен для встраивания в SoundCloud', { error: true });
    });
    // Send the play command synchronously from the user's track click as well;
    // some mobile browsers discard autoplay permission by the time READY fires.
    try { widget.play(); } catch (e) { /* READY handler retries */ }
  } catch (err) {
    console.warn('SoundCloud widget error', err);
    dom.player.classList.remove('is-loading');
    dom.scPh.hidden = false;
    dom.scPh.textContent = 'Не удалось создать плеер SoundCloud.';
    setPlaying(false);
  }
}

function closeSoundCloud() {
  clearInterval(sc.timer);
  try { if (sc.widget) sc.widget.pause(); } catch (e) { /* noop */ }
  if (sc.iframe) sc.iframe.remove();
  sc.widget = null;
  sc.iframe = null;
  sc.key = null;
  dom.scDock.classList.remove('is-open');
  if (current() && current().source === 'soundcloud') setPlaying(false);
  if (dom.scPh) {
    dom.scPh.hidden = false;
    dom.scPh.textContent = 'Выбери трек SoundCloud — его официальный плеер появится здесь.';
  }
}

/* ---------- YouTube ---------- */
const yt = { player: null, apiPromise: null, timer: null, videoId: null, key: null, altTried: new Map(), broken: new Set() };

function loadYTAPI() {
  if (window.YT && window.YT.Player) return Promise.resolve();
  if (yt.apiPromise) return yt.apiPromise;
  yt.apiPromise = new Promise((resolve, reject) => {
    let finished = false;
    const done = () => { if (finished) return; finished = true; resolve(); };
    const fail = () => { if (finished) return; finished = true; reject(new Error('YouTube API недоступен')); };
    window.onYouTubeIframeAPIReady = done;
    const script = document.createElement('script');
    script.src = 'https://www.youtube.com/iframe_api';
    script.onerror = fail;
    document.head.appendChild(script);
    setTimeout(() => { if (window.YT && window.YT.Player) done(); }, 8000);
    setTimeout(() => { if (!(window.YT && window.YT.Player)) fail(); }, 14000);
  }).catch((err) => {
    yt.apiPromise = null;
    throw err;
  });
  return yt.apiPromise;
}

async function playYouTubeTrack(track) {
  dom.ytDock.classList.add('is-open');
  dom.ytPh.hidden = false;
  dom.ytPh.textContent = 'Подключаем YouTube…';
  dom.player.classList.add('is-loading');
  yt.key = track.key;
  try {
    await loadYTAPI();
  } catch (err) {
    dom.player.classList.remove('is-loading');
    dom.ytPh.textContent = 'YouTube не отвечает';
    setPlaying(false);
    toast('YouTube не отвечает. Можно открыть видео напрямую.', { error: true });
    return;
  }
  if (!current() || current().key !== track.key) return;

  if (!yt.player) {
    const playerVars = { autoplay: 1, playsinline: 1, rel: 0, modestbranding: 1 };
    if (/^https?:$/.test(location.protocol)) playerVars.origin = location.origin;
    yt.player = new window.YT.Player('ytPlayer', {
      videoId: track.videoId,
      playerVars,
      events: {
        onReady: (e) => {
          try { e.target.setVolume(Math.round((state.muted ? 0 : state.volume) * 100)); } catch (err) { /* noop */ }
          try { e.target.playVideo(); } catch (err) { /* noop */ }
          dom.ytPh.hidden = true;
          dom.player.classList.remove('is-loading');
        },
        onStateChange: (e) => {
          const YTS = window.YT && window.YT.PlayerState;
          if (!YTS) return;
          if (e.data === YTS.PLAYING) {
            setPlaying(true);
            dom.ytPh.hidden = true;
            dom.player.classList.remove('is-loading');
          } else if (e.data === YTS.PAUSED) {
            setPlaying(false);
          } else if (e.data === YTS.ENDED) {
            setPlaying(false);
            handleEnded();
          } else if (e.data === YTS.BUFFERING) {
            dom.player.classList.add('is-loading');
          }
        },
        onError: (e) => {
          handleYouTubeBlocked(current(), e && e.data);
        },
      },
    });
  } else {
    try {
      yt.player.loadVideoById(track.videoId);
      yt.player.playVideo();
    } catch (e) {
      console.warn(e);
    }
    dom.ytPh.hidden = true;
    dom.player.classList.remove('is-loading');
  }
  yt.videoId = track.videoId;
  startYtPoll();
}

function startYtPoll() {
  clearInterval(yt.timer);
  yt.timer = setInterval(() => {
    if (!yt.player || typeof yt.player.getCurrentTime !== 'function') return;
    const t = current();
    if (!t || t.source !== 'youtube') return;
    let dur = 0, cur = 0;
    try {
      dur = yt.player.getDuration() || 0;
      cur = yt.player.getCurrentTime() || 0;
    } catch (e) { return; }
    if (dur) {
      t.duration = Math.round(dur);
      setProgress(cur, dur);
    }
  }, 500);
}

function playNextPlayable() {
  const q = state.queue;
  if (!q.length) return;
  for (let step = 1; step <= q.length; step++) {
    const i = (state.index + step) % q.length;
    const t = q[i];
    if (t && !t._ytBroken) {
      state.index = i;
      startPlayback(t);
      return;
    }
  }
  setPlaying(false);
  toast('В очереди не осталось видео, доступных для встраивания', { error: true });
}

function closeYt() {
  clearInterval(yt.timer);
  try { if (yt.player) yt.player.pauseVideo(); } catch (e) { /* noop */ }
  dom.ytDock.classList.remove('is-open');
  setPlaying(false);
}

/* ---------- избранное ---------- */
function toggleLike(track) {
  if (!track) return;
  const idx = state.likes.findIndex((t) => t.key === track.key);
  if (idx >= 0) {
    state.likes.splice(idx, 1);
    toast('Убрано из избранного');
  } else {
    state.likes.unshift(track);
    toast('Добавлено в избранное');
  }
  persist();
  syncLikesUI();
  updatePlayer();
  if (state.view === 'library' && state.libTab === 'likes') renderLibrary();
}

function syncLikesUI() {
  $$('[data-like-key]').forEach((btn) => {
    const on = isLiked(btn.dataset.likeKey);
    btn.classList.toggle('is-active', on);
    btn.innerHTML = icon(on ? 'heartFill' : 'heart');
    btn.setAttribute('aria-pressed', String(on));
  });
  const t = current();
  const liked = !!t && isLiked(t.key);
  dom.pLike.classList.toggle('is-active', liked);
  dom.pLike.innerHTML = icon(liked ? 'heartFill' : 'heart');
  dom.pLike.setAttribute('aria-pressed', String(liked));
}

function findTrackByKey(key) {
  return state.queue.find((t) => t.key === key) ||
    state.likes.find((t) => t.key === key) ||
    state.local.find((t) => t.key === key) ||
    state.links.find((t) => t.key === key) ||
    null;
}

function refreshDurations() {
  $$('[data-dur-key]').forEach((el) => {
    const t = findTrackByKey(el.dataset.durKey);
    if (t) el.textContent = durLabel(t);
  });
  const c = current();
  if (c) dom.durTime.textContent = fmt(c.duration || state.dur || 0);
}

/* ---------- локальные файлы ---------- */
function addLocalFiles(fileList) {
  const files = Array.from(fileList || []);
  const added = [];
  files.forEach((file) => {
    if (!/^audio\//.test(file.type) && !/\.(mp3|wav|ogg|oga|flac|m4a|aac|opus|weba)$/i.test(file.name)) return;
    const url = URL.createObjectURL(file);
    const base = file.name.replace(/\.[^.]+$/, '').trim() || 'Без названия';
    let artist = 'Неизвестный артист';
    let title = base;
    const parts = base.split(/\s+-\s+/);
    if (parts.length >= 2) {
      artist = parts[0].trim();
      title = parts.slice(1).join(' - ').trim();
    }
    const track = {
      key: 'l:' + uid(), source: 'local', id: uid(),
      title, artist, artwork: '', duration: 0, fileUrl: url, fileName: file.name,
    };
    added.push(track);
    const probe = new Audio();
    probe.preload = 'metadata';
    probe.src = url;
    probe.addEventListener('loadedmetadata', () => {
      if (isFinite(probe.duration) && probe.duration > 0) {
        track.duration = Math.round(probe.duration);
        refreshDurations();
      }
    });
  });

  if (!added.length) {
    toast('Не нашёл аудиофайлов в этом наборе', { error: true });
    return;
  }
  state.local.push(...added);
  state.libTab = 'files';
  toast(added.length === 1 ? 'Файл добавлен в библиотеку' : `Добавлено файлов: ${added.length}`);
  if (state.view === 'library') renderLibrary();
}

/* ---------- модалка «по ссылке» ---------- */
function openLinkModal() {
  openModal(`
    <div class="modal__head">
      <div>
        <div class="modal__kicker">Своя музыка</div>
        <h3>Добавить по ссылке</h3>
      </div>
      <button class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button>
    </div>
    <form id="linkForm" class="form">
      <div class="field">
        <label for="linkUrl">Ссылка SoundCloud, YouTube или аудио</label>
        <input id="linkUrl" name="url" type="text" inputmode="url" placeholder="https://soundcloud.com/artist/track" required autofocus>
      </div>
      <div class="field-row">
        <div class="field"><label for="linkTitle">Название</label><input id="linkTitle" name="title" placeholder="Необязательно"></div>
        <div class="field"><label for="linkArtist">Артист</label><input id="linkArtist" name="artist" placeholder="Необязательно"></div>
      </div>
      <p class="hint">SoundCloud и YouTube откроются в официальном встроенном плеере. Также можно добавить прямую ссылку на аудио mp3 / m4a / ogg / wav.</p>
      <div class="modal__actions">
        <button type="button" class="btn btn--ghost" data-close>Отмена</button>
        <button type="submit" class="btn btn--grad">Добавить и играть</button>
      </div>
    </form>
  `);
  $('#linkForm').addEventListener('submit', onLinkSubmit);
}

async function onLinkSubmit(event) {
  event.preventDefault();
  const fd = new FormData(event.target);
  const raw = String(fd.get('url') || '').trim();
  let title = String(fd.get('title') || '').trim();
  let artist = String(fd.get('artist') || '').trim();

  let url;
  try {
    url = new URL(raw);
  } catch (err) {
    toast('Это не похоже на ссылку', { error: true });
    return;
  }
  if (!/^https?:$/.test(url.protocol)) {
    toast('Нужна обычная http(s)-ссылка', { error: true });
    return;
  }

  const ytId = parseYouTube(raw);
  const scUrl = parseSoundCloudUrl(raw);
  let track;

  if (scUrl) {
    let info = null;
    try {
      info = await fetchJSON(
        'https://soundcloud.com/oembed?format=json&url=' + encodeURIComponent(scUrl),
        10000
      );
    } catch (err) { /* oEmbed metadata is optional */ }
    const rawSlug = new URL(scUrl).pathname.split('/').pop() || '';
    let slug = rawSlug;
    try { slug = decodeURIComponent(rawSlug); } catch (err) { /* keep encoded slug */ }
    slug = slug.replace(/[-_]+/g, ' ');
    track = normalizeSoundCloud({
      id: scUrl,
      url: scUrl,
      title: title || (info && info.title) || slug || 'SoundCloud трек',
      artist: artist || (info && info.author_name) || 'SoundCloud',
      artwork: info && info.thumbnail_url,
      duration: 0,
    });
  } else if (ytId) {
    if (!title) {
      try {
        const info = await fetch(
          'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(raw)
        ).then((r) => (r.ok ? r.json() : null));
        if (info) {
          title = title || info.title || '';
          artist = artist || info.author_name || '';
        }
      } catch (err) { /* oEmbed не критичен */ }
    }
    track = {
      key: 'y:' + ytId, source: 'youtube', id: ytId, videoId: ytId,
      title: title || 'YouTube видео',
      artist: artist || 'YouTube',
      artwork: 'https://i.ytimg.com/vi/' + ytId + '/hqdefault.jpg',
      artworkAlts: ['https://i.ytimg.com/vi/' + ytId + '/mqdefault.jpg', 'https://i.ytimg.com/vi/' + ytId + '/default.jpg'],
      duration: 0,
    };
  } else {
    const guess = decodeURIComponent(url.pathname.split('/').filter(Boolean).pop() || '')
      .replace(/\.[a-z0-9]+$/i, '').replace(/[_-]+/g, ' ');
    track = {
      key: 'u:' + uid(), source: 'link', id: uid(),
      title: title || guess || 'Без названия',
      artist: artist || 'Своя ссылка',
      artwork: '', duration: 0, fileUrl: raw,
    };
  }

  const existing = state.links.find((t) => t.key === track.key);
  if (!existing) {
    state.links.push(track);
    persist();
  }
  const item = existing || track;
  closeModal();
  toast(existing ? 'Уже в библиотеке — включаю' : 'Добавлено в библиотеку');
  const idx = state.links.findIndex((t) => t.key === item.key);
  await playFromList(state.links, Math.max(0, idx));
}

/* ---------- плейлисты ---------- */
function openCreatePlaylist() {
  openModal(`
    <div class="modal__head">
      <div><div class="modal__kicker">Коллекция</div><h3>Новый плейлист</h3></div>
      <button class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button>
    </div>
    <form id="createPlForm" class="form">
      <div class="field">
        <label for="plName">Название</label>
        <input id="plName" name="name" maxlength="60" required autofocus placeholder="Например, ночная волна">
      </div>
      <div class="modal__actions">
        <button type="button" class="btn btn--ghost" data-close>Отмена</button>
        <button type="submit" class="btn btn--grad">Создать</button>
      </div>
    </form>
  `);
  $('#createPlForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = String(new FormData(event.target).get('name') || '').trim();
    if (!name) return;
    const playlist = { id: uid(), name, tracks: [] };
    state.playlists.push(playlist);
    persist();
    renderSidebar();
    closeModal();
    toast(`Плейлист «${name}» создан`);
    navigate('playlist', { id: playlist.id });
  });
}

function openPlaylistPicker(track) {
  const items = state.playlists.length
    ? state.playlists.map((p) => `
      <button type="button" class="pick" data-pick="${p.id}">
        <span class="pick__cover" style="${plCoverStyle(p)}">${esc(initials(p.name))}</span>
        <span class="pick__name">${esc(p.name)}</span>
        <span class="pick__count">${p.tracks.length}</span>
      </button>`).join('')
    : '<div class="empty empty--sm"><p>Плейлистов пока нет — создай первый ниже.</p></div>';

  openModal(`
    <div class="modal__head">
      <div>
        <div class="modal__kicker">${esc(track.title)}</div>
        <h3>В какой плейлист?</h3>
      </div>
      <button class="icon-btn" data-close aria-label="Закрыть">${icon('close')}</button>
    </div>
    <div class="pick-list">${items}</div>
    <form id="quickPlForm" class="quick-pl">
      <input name="name" maxlength="60" placeholder="Новый плейлист…" required>
      <button class="btn btn--grad" type="submit">${icon('plus')} Создать</button>
    </form>
  `);

  dom.modalPanel.querySelectorAll('[data-pick]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const pl = state.playlists.find((p) => p.id === btn.dataset.pick);
      if (!pl) return;
      if (pl.tracks.some((t) => t.key === track.key)) {
        toast('Этот трек уже в плейлисте');
        closeModal();
        return;
      }
      pl.tracks.push(track);
      persist();
      renderSidebar();
      toast(`Добавлено в «${pl.name}»`);
      closeModal();
      if (state.view === 'playlist' && state.playlistId === pl.id) renderPlaylist();
    });
  });

  $('#quickPlForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = String(new FormData(event.target).get('name') || '').trim();
    if (!name) return;
    const playlist = { id: uid(), name, tracks: [track] };
    state.playlists.push(playlist);
    persist();
    renderSidebar();
    closeModal();
    toast(`Плейлист «${name}» создан`);
    if (state.view === 'library' && state.libTab === 'playlists') renderLibrary();
  });
}

async function deleteCurrentPlaylist() {
  const pl = currentPlaylist();
  if (!pl) return;
  const ok = await confirmDialog({
    title: `Удалить «${pl.name}»?`,
    text: 'Плейлист исчезнет, а сами треки останутся в поиске и избранном.',
    ok: 'Удалить',
  });
  if (!ok) return;
  state.playlists = state.playlists.filter((p) => p.id !== pl.id);
  persist();
  renderSidebar();
  state.libTab = 'playlists';
  navigate('library');
  toast('Плейлист удалён');
}

/* ---------- меню трека ---------- */
function closeMenu() {
  const menu = $('#trackMenu');
  if (menu) menu.remove();
}

function openTrackMenu(anchor, track, playlistId) {
  closeMenu();
  const liked = isLiked(track.key);
  const saved = state.links.some((t) => t.key === track.key);
  const fromLibrary = track.source === 'link' || track.source === 'local' || saved;
  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.id = 'trackMenu';
  menu.innerHTML = `
    <button class="menu__item" data-menu="play-next">${icon('next')} Играть следующим</button>
    <button class="menu__item" data-menu="queue">${icon('queue')} В очередь</button>
    <button class="menu__item" data-menu="like">${icon(liked ? 'heartFill' : 'heart')} ${liked ? 'Убрать из избранного' : 'В избранное'}</button>
    <div class="menu__sep"></div>
    <button class="menu__item" data-menu="playlist">${icon('plus')} Добавить в плейлист</button>
    ${['youtube', 'soundcloud'].includes(track.source) && !saved ? `<button class="menu__item" data-menu="save">${icon('plus')} Сохранить в библиотеку</button>` : ''}
    ${playlistId ? `<button class="menu__item" data-menu="remove">${icon('trash')} Убрать из плейлиста</button>` : ''}
    ${fromLibrary ? `<button class="menu__item menu__item--danger" data-menu="delete">${icon('trash')} Удалить из библиотеки</button>` : ''}
    ${track.permalink ? `<div class="menu__sep"></div><a class="menu__item" href="${esc(track.permalink)}" target="_blank" rel="noopener">${icon('external')} Открыть в источнике</a>` : ''}
  `;
  document.body.appendChild(menu);

  const rect = anchor.getBoundingClientRect();
  const width = 246;
  const height = menu.offsetHeight || 280;
  menu.style.left = Math.max(10, Math.min(rect.left, window.innerWidth - width - 12)) + 'px';
  const top = rect.bottom + 8 + height > window.innerHeight - 10
    ? Math.max(10, rect.top - height - 8)
    : rect.bottom + 8;
  menu.style.top = top + 'px';

  menu.addEventListener('click', (event) => {
    const item = event.target.closest('[data-menu]');
    if (!item) return;
    const action = item.dataset.menu;
    closeMenu();

    if (action === 'play-next') {
      if (!state.queue.length) state.queue.push(track);
      else state.queue.splice(Math.max(0, state.index) + 1, 0, track);
      renderQueue();
      toast('Будет играть следующим');
    } else if (action === 'queue') {
      state.queue.push(track);
      renderQueue();
      toast('Добавлено в очередь');
    } else if (action === 'like') {
      toggleLike(track);
    } else if (action === 'save') {
      if (!state.links.some((t) => t.key === track.key)) {
        delete track._ytBroken;
        state.links.unshift(track);
        persist();
        toast('Трек сохранён в библиотеке');
        if (state.view === 'library' && state.libTab === 'links') renderLibrary();
      }
    } else if (action === 'playlist') {
      openPlaylistPicker(track);
    } else if (action === 'remove' && playlistId) {
      const pl = state.playlists.find((p) => p.id === playlistId);
      if (pl) {
        const idx = pl.tracks.findIndex((t) => t.key === track.key);
        if (idx >= 0) pl.tracks.splice(idx, 1);
        persist();
        renderSidebar();
        if (state.view === 'playlist') renderPlaylist();
        toast('Убрано из плейлиста');
      }
    } else if (action === 'delete') {
      if (track.source === 'local') state.local = state.local.filter((t) => t.key !== track.key);
      if (track.source === 'link' || track.source === 'youtube' || track.source === 'soundcloud') state.links = state.links.filter((t) => t.key !== track.key);
      persist();
      if (state.view === 'library') renderLibrary();
      toast('Удалено из библиотеки');
    }
  });
}

/* ---------- действия ---------- */
function findTrackFromAction(el) {
  const row = el.closest('.track');
  if (row) {
    const holder = row.closest('[data-list]');
    const arr = holder ? lists.get(holder.dataset.list) : null;
    const i = Number(row.dataset.index);
    if (arr && arr[i]) return arr[i];
    if (state.queue[i] && state.queue[i].key === row.dataset.key) return state.queue[i];
  }
  const key = el.dataset.likeKey || el.dataset.key;
  if (key) return findTrackByKey(key);
  return null;
}

function setSearchQuery(query, tab) {
  if (tab) state.searchTab = tab;
  state.query = query;
  dom.searchInput.value = query;
  dom.clearSearch.hidden = !query;
  if (state.view !== 'search') navigate('search');
  else renderSearch();
  if (query.trim()) runSearch(query);
}

async function handleAction(el) {
  const action = el.dataset.action;

  switch (action) {
    case 'play-row': {
      const row = el.closest('.track');
      const holder = row && row.closest('[data-list]');
      const arr = holder ? lists.get(holder.dataset.list) : null;
      const idx = row ? Number(row.dataset.index) : -1;
      if (arr && arr[idx]) await playFromList(arr, idx);
      break;
    }
    case 'play-card': {
      const arr = lists.get(el.dataset.list);
      const idx = Number(el.dataset.index);
      if (arr && arr[idx]) await playFromList(arr, idx);
      break;
    }
    case 'play-rail':
      if (homeCache && homeCache.weekTracks.length) await playFromList(homeCache.weekTracks, 0);
      break;
    case 'play-likes':
      if (state.likes.length) await playFromList(state.likes, 0);
      else toast('В избранном пока пусто');
      break;
    case 'play-local':
      if (state.local.length) await playFromList(state.local, 0);
      break;
    case 'play-links':
      if (state.links.length) await playFromList(state.links, 0);
      break;
    case 'play-playlist': {
      const pl = currentPlaylist();
      if (pl && pl.tracks.length) await playFromList(pl.tracks, 0);
      break;
    }
    case 'genre':
      setSearchQuery(el.dataset.genre || '');
      break;
    case 'artist-search':
      setSearchQuery(el.dataset.artist || state.homeArtist, 'soundcloud');
      break;
    case 'rus-artist': {
      state.homeArtist = el.dataset.artist || 'Kizaru';
      $$('#rusChips .chip').forEach((b) => b.classList.toggle('is-on', b.dataset.artist === state.homeArtist));
      const all = $('#rusSearchAll');
      if (all) all.dataset.artist = state.homeArtist;
      loadRussianRail(state.homeArtist);
      break;
    }
    case 'rus-retry':
      loadRussianRail(state.homeArtist);
      break;
    case 'toggle-originals':
      state.originalsOnly = !state.originalsOnly;
      renderSearch();
      break;
    case 'save-yt-all': {
      const tracks = visibleYouTube();
      let added = 0;
      tracks.forEach((t) => {
        if (!state.links.some((x) => x.key === t.key)) {
          delete t._ytBroken;
          state.links.push(t);
          added++;
        }
      });
      if (added) {
        persist();
        toast(`Сохранено в библиотеку: ${added} ${plural(added, 'трек', 'трека', 'треков')}`);
      } else {
        toast('Эти треки уже в библиотеке');
      }
      break;
    }
    case 'save-sc-all': {
      const tracks = state.results.soundcloud || [];
      let added = 0;
      tracks.forEach((t) => {
        if (!state.links.some((x) => x.key === t.key)) {
          state.links.push(t);
          added++;
        }
      });
      if (added) {
        persist();
        toast(`Сохранено в библиотеку: ${added} ${plural(added, 'трек', 'трека', 'треков')}`);
      } else {
        toast('Эти треки уже в библиотеке');
      }
      break;
    }
    case 'retry':
      if (state.view === 'search') runSearch(state.query);
      else loadHomeData();
      break;
    case 'like':
      toggleLike(findTrackFromAction(el));
      break;
    case 'add-queue': {
      const t = findTrackFromAction(el);
      if (t) {
        state.queue.push(t);
        renderQueue();
        toast('Добавлено в очередь');
      }
      break;
    }
    case 'menu': {
      const t = findTrackFromAction(el);
      if (t) openTrackMenu(el, t, state.view === 'playlist' ? state.playlistId : null);
      break;
    }
    case 'search-tab':
      state.searchTab = el.dataset.tab;
      renderSearch();
      break;
    case 'lib-tab':
      state.libTab = el.dataset.tab;
      renderLibrary();
      break;
    case 'open-playlist':
      navigate('playlist', { id: el.dataset.id });
      break;
    case 'new-playlist':
      openCreatePlaylist();
      break;
    case 'delete-playlist':
      deleteCurrentPlaylist();
      break;
    case 'upload':
      dom.fileInput.click();
      break;
    case 'add-link':
      openLinkModal();
      break;
    case 'account-open':
      openAccountModal();
      break;
    case 'sc-settings':
      openSoundCloudSettings();
      break;
    case 'queue-remove':
      await removeFromQueue(Number(el.dataset.qindex));
      break;
    default:
      break;
  }
}

/* ---------- поиск: ввод ---------- */
function onSearchInput() {
  state.query = dom.searchInput.value;
  dom.clearSearch.hidden = !state.query;
  if (state.view !== 'search') navigate('search');
  clearTimeout(searchTimer);
  const q = state.query.trim();

  if (!q) {
    searchSeq++;
    state.results = { soundcloud: [], youtube: [], audius: [], itunes: [] };
    state.searchLoading = false;
    state.searchError = null;
    state.youtubeError = false;
    state.soundcloudError = false;
    renderSearch();
    return;
  }
  state.searchLoading = true;
  state.searchError = null;
  renderSearch();
  searchTimer = setTimeout(() => runSearch(q), 400);
}

/* ---------- клавиатура ---------- */
function seekBy(delta) {
  const t = current();
  if (!t) return;
  if (t.source === 'youtube') {
    if (yt.player) {
      try { yt.player.seekTo(Math.max(0, (yt.player.getCurrentTime() || 0) + delta), true); } catch (e) { /* noop */ }
    }
    return;
  }
  if (!isFinite(dom.audio.duration)) return;
  dom.audio.currentTime = clamp(dom.audio.currentTime + delta, 0, dom.audio.duration);
}

function onKeyDown(event) {
  const tag = (event.target && event.target.tagName) || '';
  const typing = /INPUT|TEXTAREA|SELECT/.test(tag) || (event.target && event.target.isContentEditable);

  if (event.key === '/' && !typing) {
    event.preventDefault();
    dom.searchInput.focus();
    dom.searchInput.select();
    return;
  }
  if (event.key === 'Escape') {
    closeMenu();
    closeModal();
    if (dom.queuePanel.classList.contains('is-open')) toggleQueuePanel(false);
    document.body.classList.remove('sidebar-open');
    return;
  }
  if (typing) return;

  if (event.code === 'Space') { event.preventDefault(); togglePlay(); }
  else if (event.key === 'ArrowRight') { event.preventDefault(); seekBy(5); }
  else if (event.key === 'ArrowLeft') { event.preventDefault(); seekBy(-5); }
  else if (event.key.toLowerCase() === 'n') next(false);
  else if (event.key.toLowerCase() === 'p') prev();
  else if (event.key.toLowerCase() === 'm') dom.muteBtn.click();
}

/* ---------- события ---------- */
function bindEvents() {
  $$('.nav__item').forEach((btn) => btn.addEventListener('click', () => navigate(btn.dataset.nav)));
  dom.brand.addEventListener('click', () => navigate('home'));

  dom.menuBtn.addEventListener('click', () => document.body.classList.toggle('sidebar-open'));
  dom.scrim.addEventListener('click', () => document.body.classList.remove('sidebar-open'));

  dom.openLinkModal.addEventListener('click', openLinkModal);
  dom.addBtn.addEventListener('click', openLinkModal);
  if (dom.accountBtn) dom.accountBtn.addEventListener('click', openAccountModal);
  if (dom.installBtn) {
    dom.installBtn.addEventListener('click', async () => {
      if (!deferredInstallPrompt) {
        toast('В браузере нажми «Добавить на главный экран»');
        return;
      }
      try {
        await deferredInstallPrompt.prompt();
        await deferredInstallPrompt.userChoice;
      } catch (e) { /* user dismissed or browser declined */ }
      deferredInstallPrompt = null;
      dom.installBtn.hidden = true;
    });
  }
  dom.createPlaylist.addEventListener('click', openCreatePlaylist);
  dom.playlistList.addEventListener('click', (event) => {
    const btn = event.target.closest('[data-playlist]');
    if (btn) navigate('playlist', { id: btn.dataset.playlist });
  });

  dom.searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const q = dom.searchInput.value.trim();
    if (!q) return;
    state.query = q;
    if (state.view !== 'search') navigate('search');
    runSearch(q);
  });
  dom.searchInput.addEventListener('input', onSearchInput);
  dom.clearSearch.addEventListener('click', () => {
    state.query = '';
    dom.searchInput.value = '';
    dom.clearSearch.hidden = true;
    searchSeq++;
    state.results = { soundcloud: [], youtube: [], audius: [], itunes: [] };
    state.searchLoading = false;
    state.searchError = null;
    state.youtubeError = false;
    state.soundcloudError = false;
    if (state.view === 'search') renderSearch();
    dom.searchInput.focus();
  });

  dom.playBtn.addEventListener('click', togglePlay);
  dom.prevBtn.addEventListener('click', prev);
  dom.nextBtn.addEventListener('click', () => next(false));
  dom.shuffleBtn.addEventListener('click', () => {
    state.shuffle = !state.shuffle;
    updateModes();
    persist();
    toast(state.shuffle ? 'Перемешивание включено' : 'Перемешивание выключено');
  });
  dom.repeatBtn.addEventListener('click', () => {
    state.repeat = state.repeat === 'off' ? 'all' : state.repeat === 'all' ? 'one' : 'off';
    updateModes();
    persist();
    toast(state.repeat === 'off' ? 'Повтор выключен' : state.repeat === 'all' ? 'Повтор очереди' : 'Повтор одного трека');
  });
  dom.pLike.addEventListener('click', () => {
    const t = current();
    if (t) toggleLike(t);
  });

  dom.muteBtn.addEventListener('click', () => {
    state.muted = !state.muted;
    dom.audio.muted = state.muted;
    try {
      if (yt.player) { if (state.muted) yt.player.mute(); else yt.player.unMute(); }
    } catch (e) { /* noop */ }
    try { if (sc.widget) sc.widget.setVolume(state.muted ? 0 : Math.round(state.volume * 100)); } catch (e) { /* noop */ }
    updateVolumeUI();
    persist();
  });

  dom.volume.addEventListener('input', () => {
    state.volume = clamp(Number(dom.volume.value), 0, 1);
    state.muted = state.volume === 0;
    dom.audio.volume = state.volume;
    dom.audio.muted = state.muted;
    try {
      if (yt.player) {
        yt.player.setVolume(Math.round(state.volume * 100));
        if (state.volume > 0) yt.player.unMute();
      }
    } catch (e) { /* noop */ }
    try { if (sc.widget) sc.widget.setVolume(state.muted ? 0 : Math.round(state.volume * 100)); } catch (e) { /* noop */ }
    updateVolumeUI();
    persist();
  });

  dom.queueBtn.addEventListener('click', () => toggleQueuePanel());
  dom.closeQueue.addEventListener('click', () => toggleQueuePanel(false));
  dom.clearQueue.addEventListener('click', clearQueue);
  dom.closeYt.addEventListener('click', closeYt);
  dom.closeSc.addEventListener('click', closeSoundCloud);

  dom.fileInput.addEventListener('change', (event) => {
    addLocalFiles(event.target.files);
    event.target.value = '';
  });

  dom.modal.addEventListener('click', (event) => {
    if (event.target === dom.modal) closeModal();
  });

  /* перемотка */
  dom.progress.addEventListener('pointerdown', (event) => {
    if (!current()) return;
    scrubbing = true;
    dom.progress.classList.add('is-scrubbing');
    previewScrub(fracFromX(event.clientX));
  });
  window.addEventListener('pointermove', (event) => {
    if (!scrubbing) return;
    previewScrub(fracFromX(event.clientX));
  });
  window.addEventListener('pointerup', (event) => {
    if (!scrubbing) return;
    const frac = fracFromX(event.clientX);
    scrubbing = false;
    dom.progress.classList.remove('is-scrubbing');
    commitScrub(frac);
  });

  /* drag & drop файлов */
  let dragDepth = 0;
  const hasFiles = (event) => {
    const types = event.dataTransfer && event.dataTransfer.types;
    return types ? Array.from(types).includes('Files') : false;
  };
  window.addEventListener('dragenter', (event) => {
    if (!hasFiles(event)) return;
    dragDepth++;
    dom.drop.classList.add('is-active');
  });
  window.addEventListener('dragover', (event) => {
    if (hasFiles(event)) event.preventDefault();
  });
  window.addEventListener('dragleave', () => {
    dragDepth = Math.max(0, dragDepth - 1);
    if (!dragDepth) dom.drop.classList.remove('is-active');
  });
  window.addEventListener('drop', (event) => {
    if (!event.dataTransfer || !event.dataTransfer.files || !event.dataTransfer.files.length) return;
    event.preventDefault();
    dragDepth = 0;
    dom.drop.classList.remove('is-active');
    addLocalFiles(event.dataTransfer.files);
  });

  window.addEventListener('scroll', closeMenu, { passive: true });
  document.addEventListener('keydown', onKeyDown);

  /* аудио */
  dom.audio.addEventListener('timeupdate', () => {
    const t = current();
    if (!t || t.source === 'youtube' || t.source === 'soundcloud') return;
    setProgress(dom.audio.currentTime, dom.audio.duration || t.duration || 0);
    updateBuffered();
  });
  dom.audio.addEventListener('play', () => setPlaying(true));
  dom.audio.addEventListener('pause', () => {
    const t = current();
    if (!t || (t.source !== 'youtube' && t.source !== 'soundcloud')) setPlaying(false);
  });
  dom.audio.addEventListener('ended', handleEnded);
  dom.audio.addEventListener('loadedmetadata', () => {
    const t = current();
    if (t && t.source !== 'youtube' && t.source !== 'soundcloud' && isFinite(dom.audio.duration) && dom.audio.duration > 0) {
      t.duration = Math.round(dom.audio.duration);
      refreshDurations();
    }
  });
  dom.audio.addEventListener('error', () => {
    const t = current();
    if (!t || t.source === 'youtube' || t.source === 'soundcloud') return;
    if (t.source === 'audius' && !t._retried) {
      t._retried = true;
      delete t.streamUrl;
      startPlayback(t);
    }
  });

  /* делегирование кликов */
  document.addEventListener('click', (event) => {
    const closeBtn = event.target.closest('[data-close]');
    if (closeBtn) { closeModal(); return; }

    const actionEl = event.target.closest('[data-action]');
    if (actionEl) {
      if (actionEl.dataset.action !== 'menu') closeMenu();
      handleAction(actionEl, event);
      return;
    }

    const plBtn = event.target.closest('[data-playlist]');
    if (plBtn) { navigate('playlist', { id: plBtn.dataset.playlist }); return; }

    const trackRow = event.target.closest('.track');
    if (trackRow && !event.target.closest('button')) {
      const holder = trackRow.closest('[data-list]');
      const arr = holder ? lists.get(holder.dataset.list) : null;
      const idx = Number(trackRow.dataset.index);
      if (arr && arr[idx]) { playFromList(arr, idx); return; }
    }

    const qItem = event.target.closest('.queue-item[data-qindex]');
    if (qItem && !event.target.closest('button')) {
      const i = Number(qItem.dataset.qindex);
      if (state.queue[i]) {
        state.index = i;
        startPlayback(state.queue[i]);
      }
      return;
    }

    if (!event.target.closest('.menu')) closeMenu();
  });
}

/* ---------- старт ---------- */
let deferredInstallPrompt = null;

function registerPWA() {
  if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
  navigator.serviceWorker.register('./sw.js', { scope: './' })
    .catch((err) => console.warn('Не удалось зарегистрировать PWA service worker', err));
}

function init() {
  loadState();
  restoreSession();
  paintStaticIcons();
  bindEvents();
  renderAccount();
  dom.audio.volume = state.volume;
  dom.audio.muted = state.muted;
  registerPWA();
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    if (dom.installBtn) dom.installBtn.hidden = false;
  });
  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (dom.installBtn) dom.installBtn.hidden = true;
    toast('VOLNA установлена');
  });
  updateVolumeUI();
  updateModes();
  renderSidebar();
  renderQueue();
  updatePlayer();
  navigate('home');
  loadSoundCloudCatalog();
}

init();
