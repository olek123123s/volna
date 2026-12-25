(() => {
  'use strict';

  const API_BASE = 'https://api.soundcloud.com/';
  const AUTH_BASE = 'https://secure.soundcloud.com/authorize';
  const CONFIG_KEY = 'volna.sc.account.config.v1';
  const SESSION_KEY = 'volna.sc.account.session.v1';
  const STATE_KEY = 'volna.sc.account.oauth.state';
  const VERIFIER_KEY = 'volna.sc.account.oauth.verifier';
  const MAX_PAGES = 20;

  const form = document.getElementById('configForm');
  const clientIdInput = document.getElementById('clientId');
  const workerUrlInput = document.getElementById('workerUrl');
  const redirectUriNode = document.getElementById('redirectUri');
  const connectButton = document.getElementById('connectButton');
  const refreshButton = document.getElementById('refreshButton');
  const disconnectButton = document.getElementById('disconnectButton');
  const statusNode = document.getElementById('status');
  const resultsNode = document.getElementById('results');
  const profileNode = document.getElementById('profile');
  const tracksNode = document.getElementById('tracks');
  const playlistsNode = document.getElementById('playlists');
  const trackFilter = document.getElementById('trackFilter');

  const redirectUri = new URL(window.location.pathname, window.location.origin).href;
  let config = loadConfig();
  let accountData = null;
  let busy = false;
  let refreshPromise = null;

  redirectUriNode.textContent = redirectUri;
  clientIdInput.value = config.clientId;
  workerUrlInput.value = config.workerUrl;
  updateButtons();

  function loadConfig() {
    try {
      const value = JSON.parse(localStorage.getItem(CONFIG_KEY) || '{}');
      return {
        clientId: typeof value.clientId === 'string' ? value.clientId : '',
        workerUrl: typeof value.workerUrl === 'string' ? value.workerUrl : '',
      };
    } catch {
      return { clientId: '', workerUrl: '' };
    }
  }

  function readSession() {
    try {
      const value = JSON.parse(sessionStorage.getItem(SESSION_KEY) || 'null');
      return value && typeof value.access_token === 'string' ? value : null;
    } catch {
      return null;
    }
  }

  function saveSession(tokenResponse, previous = null) {
    const expiresIn = Math.max(60, Number(tokenResponse.expires_in) || 3600);
    const session = {
      access_token: String(tokenResponse.access_token || ''),
      refresh_token: String(tokenResponse.refresh_token || previous?.refresh_token || ''),
      expires_at: Date.now() + expiresIn * 1000,
    };
    if (!session.access_token) throw new Error('SoundCloud не вернул токен доступа.');
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    return session;
  }

  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
    sessionStorage.removeItem(STATE_KEY);
    sessionStorage.removeItem(VERIFIER_KEY);
    accountData = null;
    resultsNode.hidden = true;
    tracksNode.replaceChildren();
    playlistsNode.replaceChildren();
    profileNode.textContent = '';
  }

  function setStatus(message, kind = 'info') {
    statusNode.textContent = message;
    statusNode.dataset.kind = kind;
  }

  function configured() {
    return !!(config.clientId && config.workerUrl);
  }

  function updateButtons() {
    connectButton.disabled = busy || !configured();
    refreshButton.disabled = busy;
    disconnectButton.disabled = busy;
  }

  function tokenWorkerUrl() {
    const worker = new URL(config.workerUrl);
    if (worker.protocol !== 'https:' && worker.hostname !== 'localhost' && worker.hostname !== '127.0.0.1') {
      throw new Error('Worker должен открываться по HTTPS.');
    }
    worker.pathname = '/oauth/token';
    worker.search = '';
    worker.hash = '';
    return worker.toString();
  }

  async function exchangeToken(payload) {
    const response = await fetch(tokenWorkerUrl(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(payload),
      cache: 'no-store',
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.access_token) {
      throw new Error('OAuth-обмен не удался. Проверь Client ID, redirect URI и настройки Worker.');
    }
    return data;
  }

  async function accessToken(forceRefresh = false) {
    const current = readSession();
    if (!current) throw new Error('Подключи аккаунт SoundCloud заново.');
    if (!forceRefresh && current.expires_at > Date.now() + 60_000) return current.access_token;
    if (refreshPromise) return refreshPromise;

    refreshPromise = (async () => {
      const latest = readSession();
      if (!latest) throw new Error('Подключи аккаунт SoundCloud заново.');
      if (!forceRefresh && latest.expires_at > Date.now() + 60_000) return latest.access_token;
      if (!latest.refresh_token) throw new Error('Сессия истекла. Подключи аккаунт SoundCloud заново.');
      const next = await exchangeToken({
        grant_type: 'refresh_token',
        refresh_token: latest.refresh_token,
      });
      return saveSession(next, latest).access_token;
    })();
    try {
      return await refreshPromise;
    } finally {
      refreshPromise = null;
    }
  }

  async function apiGet(input, canRetry = true) {
    const url = new URL(input, API_BASE);
    if (url.protocol !== 'https:' || url.hostname !== 'api.soundcloud.com') {
      throw new Error('Отказ: неожиданный адрес SoundCloud API.');
    }

    const token = await accessToken();
    const response = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json; charset=utf-8',
        Authorization: `OAuth ${token}`,
      },
      cache: 'no-store',
    });
    if (response.status === 401 && canRetry) {
      const latest = readSession();
      if (!latest || latest.access_token === token) await accessToken(true);
      return apiGet(url.toString(), false);
    }
    if (response.status === 429) throw new Error('SoundCloud временно ограничил запросы. Подожди и попробуй снова.');
    if (!response.ok) throw new Error(`SoundCloud API ответил ${response.status}.`);
    return response.json();
  }

  async function fetchCollection(path) {
    let url = new URL(path, API_BASE);
    url.searchParams.set('linked_partitioning', 'true');
    url.searchParams.set('limit', '200');
    const items = [];

    for (let page = 0; url && page < MAX_PAGES; page += 1) {
      const response = await apiGet(url.toString());
      const collection = Array.isArray(response) ? response : response.collection;
      if (Array.isArray(collection)) items.push(...collection.filter((item) => item && typeof item === 'object'));

      if (!response || !response.next_href) break;
      const next = new URL(response.next_href);
      if (next.protocol !== 'https:' || next.hostname !== 'api.soundcloud.com') {
        throw new Error('SoundCloud вернул неожиданный адрес следующей страницы.');
      }
      url = next;
    }
    return items;
  }

  function formatDuration(value) {
    const seconds = Math.round((Number(value) || 0) / 1000);
    if (!seconds) return '';
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  }

  function safeSoundCloudUrl(raw) {
    try {
      const url = new URL(raw);
      return url.protocol === 'https:' && ['soundcloud.com', 'm.soundcloud.com'].includes(url.hostname)
        ? url.toString()
        : '';
    } catch {
      return '';
    }
  }

  function makeItem(title, meta, url) {
    const item = document.createElement('li');
    item.className = 'sc-account-item';
    const main = document.createElement('div');
    main.className = 'sc-account-item-main';
    const titleNode = document.createElement('span');
    titleNode.className = 'sc-account-item-title';
    titleNode.textContent = title || 'Без названия';
    const metaNode = document.createElement('span');
    metaNode.className = 'sc-account-item-meta';
    metaNode.textContent = meta;
    main.append(titleNode, metaNode);
    item.append(main);

    const safeUrl = safeSoundCloudUrl(url);
    if (safeUrl) {
      const link = document.createElement('a');
      link.className = 'sc-account-open';
      link.href = safeUrl;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = 'SoundCloud ↗';
      item.append(link);
    }
    return item;
  }

  function renderTracks() {
    if (!accountData) return;
    const query = trackFilter.value.trim().toLocaleLowerCase();
    const list = accountData.tracks.filter((track) => {
      const text = `${track.title || ''} ${track.description || ''}`.toLocaleLowerCase();
      return !query || text.includes(query);
    });
    tracksNode.replaceChildren();
    if (!list.length) {
      const empty = document.createElement('li');
      empty.className = 'sc-account-empty';
      empty.textContent = query ? 'В своих треках совпадений нет.' : 'У аккаунта пока нет доступных треков.';
      tracksNode.append(empty);
      return;
    }
    list.forEach((track) => {
      const details = [formatDuration(track.duration), Number.isFinite(Number(track.playback_count)) ? `${Number(track.playback_count).toLocaleString('ru-RU')} прослушиваний` : '']
        .filter(Boolean)
        .join(' · ');
      tracksNode.append(makeItem(track.title, details, track.permalink_url));
    });
  }

  function renderPlaylists() {
    playlistsNode.replaceChildren();
    if (!accountData || !accountData.playlists.length) {
      const empty = document.createElement('li');
      empty.className = 'sc-account-empty';
      empty.textContent = 'У аккаунта пока нет доступных плейлистов.';
      playlistsNode.append(empty);
      return;
    }
    accountData.playlists.forEach((playlist) => {
      const count = Number(playlist.track_count) || (Array.isArray(playlist.tracks) ? playlist.tracks.length : 0);
      playlistsNode.append(makeItem(playlist.title, `${count} треков`, playlist.permalink_url));
    });
  }

  async function loadOwnAccount() {
    if (busy) return;
    busy = true;
    updateButtons();
    setStatus('Загружаю только данные подключённого аккаунта…');
    try {
      const [profile, tracks, playlists] = await Promise.all([
        apiGet('/me'),
        fetchCollection('/me/tracks'),
        fetchCollection('/me/playlists?show_tracks=false'),
      ]);
      accountData = {
        profile,
        // These are user-scoped endpoints, not global search results.
        tracks: tracks.filter((item) => item.permalink_url),
        playlists: playlists.filter((item) => item.permalink_url),
      };
      profileNode.textContent = `Подключён: ${profile.username || 'твой аккаунт'} · ${accountData.tracks.length} треков · ${accountData.playlists.length} плейлистов`;
      resultsNode.hidden = false;
      renderTracks();
      renderPlaylists();
      setStatus('Данные показаны только в этой вкладке и не сохраняются в каталог VOLNA.', 'success');
    } catch (error) {
      accountData = null;
      resultsNode.hidden = true;
      setStatus(error instanceof Error ? error.message : 'Не удалось загрузить аккаунт.', 'error');
    } finally {
      busy = false;
      updateButtons();
      refreshButton.hidden = !readSession();
      disconnectButton.hidden = !readSession();
    }
  }

  function base64Url(bytes) {
    let binary = '';
    bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
    return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
  }

  function randomUrlSafe(length) {
    const bytes = new Uint8Array(length);
    crypto.getRandomValues(bytes);
    return base64Url(bytes);
  }

  async function beginOAuth() {
    if (!configured()) {
      setStatus('Сначала сохрани Client ID и URL Worker.', 'error');
      return;
    }
    try {
      tokenWorkerUrl();
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Проверь URL Worker.', 'error');
      return;
    }
    if (!crypto.subtle) {
      setStatus('Для безопасного OAuth нужен HTTPS и поддержка Web Crypto.', 'error');
      return;
    }
    const verifier = randomUrlSafe(48);
    const state = randomUrlSafe(32);
    const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
    const challenge = base64Url(new Uint8Array(digest));
    sessionStorage.setItem(STATE_KEY, state);
    sessionStorage.setItem(VERIFIER_KEY, verifier);

    const authorize = new URL(AUTH_BASE);
    authorize.searchParams.set('client_id', config.clientId);
    authorize.searchParams.set('redirect_uri', redirectUri);
    authorize.searchParams.set('response_type', 'code');
    authorize.searchParams.set('code_challenge', challenge);
    authorize.searchParams.set('code_challenge_method', 'S256');
    authorize.searchParams.set('state', state);
    window.location.assign(authorize.toString());
  }

  function cleanCallbackUrl() {
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  async function handleOAuthCallback() {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    const error = params.get('error');
    if (!code && !error) return false;

    const expectedState = sessionStorage.getItem(STATE_KEY);
    const receivedState = params.get('state');
    const verifier = sessionStorage.getItem(VERIFIER_KEY);
    cleanCallbackUrl();

    if (error) {
      sessionStorage.removeItem(STATE_KEY);
      sessionStorage.removeItem(VERIFIER_KEY);
      setStatus('SoundCloud не завершил подключение. Попробуй подключиться снова.', 'error');
      return true;
    }
    if (!expectedState || !receivedState || expectedState !== receivedState || !verifier || !code) {
      sessionStorage.removeItem(STATE_KEY);
      sessionStorage.removeItem(VERIFIER_KEY);
      setStatus('Не прошла проверка OAuth state. Запусти подключение ещё раз.', 'error');
      return true;
    }

    let connected = false;
    busy = true;
    updateButtons();
    setStatus('Завершаю безопасное подключение…');
    try {
      const token = await exchangeToken({
        grant_type: 'authorization_code',
        code,
        code_verifier: verifier,
        redirect_uri: redirectUri,
      });
      saveSession(token);
      sessionStorage.removeItem(STATE_KEY);
      sessionStorage.removeItem(VERIFIER_KEY);
      connected = true;
    } catch (callbackError) {
      sessionStorage.removeItem(STATE_KEY);
      sessionStorage.removeItem(VERIFIER_KEY);
      setStatus(callbackError instanceof Error ? callbackError.message : 'Не удалось завершить OAuth.', 'error');
    } finally {
      busy = false;
      updateButtons();
      refreshButton.hidden = !readSession();
      disconnectButton.hidden = !readSession();
    }
    if (connected) await loadOwnAccount();
    return true;
  }

  async function disconnect() {
    const session = readSession();
    if (!session) {
      clearSession();
      updateButtons();
      return;
    }
    busy = true;
    updateButtons();
    setStatus('Отзываю токен приложения…');
    let revoked = false;
    try {
      const token = await accessToken();
      const response = await fetch(new URL('disconnect', API_BASE).toString(), {
        method: 'POST',
        headers: {
          Accept: 'application/json; charset=utf-8',
          Authorization: `OAuth ${token}`,
        },
        cache: 'no-store',
      });
      revoked = response.ok || response.status === 204;
    } catch {
      revoked = false;
    } finally {
      clearSession();
      busy = false;
      updateButtons();
      refreshButton.hidden = true;
      disconnectButton.hidden = true;
      setStatus(
        revoked
          ? 'Аккаунт отключён, токены приложения отозваны.'
          : 'Токены удалены из этой вкладки. Если отзыв не прошёл, отключи приложение в настройках SoundCloud.',
        revoked ? 'success' : 'info'
      );
    }
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const next = {
      clientId: clientIdInput.value.trim(),
      workerUrl: workerUrlInput.value.trim().replace(/\/+$/, ''),
    };
    try {
      const worker = new URL(next.workerUrl);
      if (worker.protocol !== 'https:' && worker.hostname !== 'localhost' && worker.hostname !== '127.0.0.1') {
        throw new Error('URL Worker должен использовать HTTPS.');
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Проверь URL Worker.', 'error');
      return;
    }
    if (next.clientId !== config.clientId || next.workerUrl !== config.workerUrl) clearSession();
    config = next;
    localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
    updateButtons();
    setStatus('Настройки сохранены в этом браузере.', 'success');
  });

  connectButton.addEventListener('click', () => {
    beginOAuth().catch(() => setStatus('Не удалось начать OAuth. Проверь HTTPS и настройки приложения.', 'error'));
  });
  refreshButton.addEventListener('click', () => { loadOwnAccount(); });
  disconnectButton.addEventListener('click', () => { disconnect(); });
  trackFilter.addEventListener('input', renderTracks);

  handleOAuthCallback().then((handled) => {
    if (handled) return;
    if (readSession()) {
      refreshButton.hidden = false;
      disconnectButton.hidden = false;
      loadOwnAccount();
    } else {
      setStatus(configured()
        ? 'Настройки готовы. Подключи свой аккаунт SoundCloud.'
        : 'Добавь Client ID и URL Worker, затем сохрани настройки.');
    }
  }).catch(() => setStatus('Не удалось обработать возврат от SoundCloud.', 'error'));
})();
