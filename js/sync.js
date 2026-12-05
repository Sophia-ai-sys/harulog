(function () {
  window.HaruLog = window.HaruLog || {};
  const DB = () => window.HaruLog.db;

  const STORAGE_KEY = 'harulog_gist_sync_v1';
  const GIST_FILENAME = 'harulog-sync-data.json';
  const GIST_DESCRIPTION = 'HaruLog Private Sync Data (Do not delete)';
  const API_BASE = 'https://api.github.com';

  let status = {
    state: 'disconnected', // 'disconnected' | 'syncing' | 'synced' | 'offline' | 'error'
    message: '',
    username: '',
    gistId: '',
    lastSyncedAt: null,
  };

  let isSyncing = false;
  let queuedSync = false;
  let debounceTimer = null;
  let lastPullMs = 0;
  let statusListeners = new Set();
  let onRemoteAppliedCb = null;

  function loadConfig() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.token) return parsed;
    } catch (_) {}
    return null;
  }

  function saveConfig(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (err) {
      console.error('Sync config save error:', err);
    }
  }

  function clearConfig() {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  }

  function emitStatus(partial) {
    status = { ...status, ...partial };
    statusListeners.forEach((fn) => {
      try {
        fn({ ...status });
      } catch (_) {}
    });
  }

  function onStatusChange(fn) {
    if (typeof fn === 'function') statusListeners.add(fn);
    return () => statusListeners.delete(fn);
  }

  function getStatus() {
    return { ...status };
  }

  function isConnected() {
    const cfg = loadConfig();
    return Boolean(cfg && cfg.token && cfg.gistId);
  }

  async function ghFetch(path, token, options) {
    const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
    const res = await fetch(url, {
      cache: 'no-store',
      ...(options || {}),
      headers: {
        Accept: 'application/vnd.github+json',
        Authorization: `Bearer ${token}`,
        ...((options && options.headers) || {}),
      },
    });

    if (!res.ok) {
      let detail = '';
      try {
        const errJson = await res.json();
        detail = errJson.message || '';
      } catch (_) {}
      if (res.status === 401) {
        throw new Error('GitHub 토큰이 유효하지 않거나 만료되었습니다.');
      }
      if (res.status === 403) {
        throw new Error('토큰에 gist 권한이 없거나 요청 한도를 초과했습니다.');
      }
      if (res.status === 404) {
        const err = new Error('동기화 Gist를 찾을 수 없습니다.');
        err.code = 404;
        throw err;
      }
      throw new Error(detail || `GitHub API 오류 (${res.status})`);
    }
    return res.json();
  }

  async function findExistingGist(token) {
    const list = await ghFetch('/gists?per_page=100', token);
    if (!Array.isArray(list)) return null;
    // Prefer secret gist containing our exact sync filename
    const matches = list.filter((g) => g.files && g.files[GIST_FILENAME]);
    if (matches.length === 0) return null;
    const secret = matches.find((g) => g.public === false);
    return secret || matches[0];
  }

  async function readGistPayload(gistObj, token) {
    const file = gistObj && gistObj.files && gistObj.files[GIST_FILENAME];
    if (!file) return null;
    let content = file.content;
    if (file.truncated && file.raw_url) {
      const rawRes = await fetch(file.raw_url, {
        cache: 'no-store',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (rawRes.ok) content = await rawRes.text();
    }
    if (!content) return null;
    try {
      const parsed = JSON.parse(content);
      if (parsed && parsed.app === 'HaruLog' && parsed.data) return parsed;
    } catch (_) {}
    return null;
  }

  async function createSecretGist(token, payload) {
    return ghFetch('/gists', token, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        description: GIST_DESCRIPTION,
        public: false,
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(payload, null, 2),
          },
        },
      }),
    });
  }

  async function patchSecretGist(token, gistId, payload) {
    return ghFetch(`/gists/${gistId}`, token, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        description: GIST_DESCRIPTION,
        files: {
          [GIST_FILENAME]: {
            content: JSON.stringify(payload, null, 2),
          },
        },
      }),
    });
  }

  async function connect(rawToken) {
    const token = (rawToken || '').trim();
    if (!token) {
      throw new Error('GitHub 토큰을 입력해 주세요.');
    }

    emitStatus({ state: 'syncing', message: 'GitHub 계정 확인 중...' });
    try {
      const user = await ghFetch('/user', token);
      const username = user.login || 'GitHub';

      emitStatus({ state: 'syncing', message: '비공개 Gist 찾는 중...' });
      const existing = await findExistingGist(token);
      let gistId = '';
      let changedLocally = false;

      if (existing) {
        gistId = existing.id;
        const fullGist = await ghFetch(`/gists/${gistId}`, token);
        const remotePayload = await readGistPayload(fullGist, token);
        if (remotePayload) {
          const merged = await DB().mergeSyncPayload(remotePayload);
          changedLocally = merged.changedLocally;
          if (merged.changedRemotely) {
            await patchSecretGist(token, gistId, merged.mergedPayload);
          }
        } else {
          const localPayload = await DB().exportAllData();
          await patchSecretGist(token, gistId, localPayload);
        }
      } else {
        const localPayload = await DB().exportAllData();
        const created = await createSecretGist(token, localPayload);
        gistId = created.id;
      }

      const nowIso = new Date().toISOString();
      saveConfig({ token, gistId, username, lastSyncedAt: nowIso });
      lastPullMs = Date.now();
      emitStatus({
        state: 'synced',
        message: '동기화 완료',
        username,
        gistId,
        lastSyncedAt: nowIso,
      });

      if (changedLocally && typeof onRemoteAppliedCb === 'function') {
        onRemoteAppliedCb();
      }

      return { username, gistId, foundExisting: Boolean(existing), changedLocally };
    } catch (err) {
      const cfg = loadConfig();
      emitStatus({
        state: cfg ? 'error' : 'disconnected',
        message: err.message || '연결에 실패했습니다.',
      });
      throw err;
    }
  }

  function disconnect() {
    clearTimeout(debounceTimer);
    clearConfig();
    emitStatus({
      state: 'disconnected',
      message: '',
      username: '',
      gistId: '',
      lastSyncedAt: null,
    });
  }

  async function syncNow(opts) {
    const cfg = loadConfig();
    if (!cfg || !cfg.token || !cfg.gistId) return { skipped: true };

    if (!navigator.onLine) {
      emitStatus({
        state: 'offline',
        message: '오프라인 상태 (연결 시 자동 동기화)',
        username: cfg.username || '',
        gistId: cfg.gistId,
        lastSyncedAt: cfg.lastSyncedAt || null,
      });
      return { offline: true };
    }

    if (isSyncing) {
      queuedSync = true;
      return { queued: true };
    }

    isSyncing = true;
    emitStatus({
      state: 'syncing',
      message: '동기화 중...',
      username: cfg.username || '',
      gistId: cfg.gistId,
      lastSyncedAt: cfg.lastSyncedAt || null,
    });

    try {
      let fullGist = null;
      try {
        fullGist = await ghFetch(`/gists/${cfg.gistId}`, cfg.token);
      } catch (err) {
        // If Gist was deleted externally, recreate secret gist cleanly
        if (err.code === 404) {
          const localPayload = await DB().exportAllData();
          const recreated = await createSecretGist(cfg.token, localPayload);
          cfg.gistId = recreated.id;
          cfg.lastSyncedAt = new Date().toISOString();
          saveConfig(cfg);
          emitStatus({
            state: 'synced',
            message: '동기화 완료',
            username: cfg.username || '',
            gistId: cfg.gistId,
            lastSyncedAt: cfg.lastSyncedAt,
          });
          return { recreated: true };
        }
        throw err;
      }

      const remotePayload = await readGistPayload(fullGist, cfg.token);
      let changedLocally = false;

      if (remotePayload) {
        const merged = await DB().mergeSyncPayload(remotePayload);
        changedLocally = merged.changedLocally;
        if (merged.changedRemotely || (opts && opts.forcePush)) {
          await patchSecretGist(cfg.token, cfg.gistId, merged.mergedPayload);
        }
      } else {
        const localPayload = await DB().exportAllData();
        await patchSecretGist(cfg.token, cfg.gistId, localPayload);
      }

      const nowIso = new Date().toISOString();
      cfg.lastSyncedAt = nowIso;
      saveConfig(cfg);
      lastPullMs = Date.now();

      emitStatus({
        state: 'synced',
        message: '동기화 완료',
        username: cfg.username || '',
        gistId: cfg.gistId,
        lastSyncedAt: nowIso,
      });

      if (changedLocally && typeof onRemoteAppliedCb === 'function') {
        onRemoteAppliedCb();
      }
      return { synced: true, changedLocally };
    } catch (err) {
      emitStatus({
        state: navigator.onLine ? 'error' : 'offline',
        message: err.message || '동기화 오류',
        username: cfg.username || '',
        gistId: cfg.gistId,
        lastSyncedAt: cfg.lastSyncedAt || null,
      });
      return { error: err.message };
    } finally {
      isSyncing = false;
      if (queuedSync) {
        queuedSync = false;
        setTimeout(() => syncNow({ reason: 'queued' }), 400);
      }
    }
  }

  function scheduleAutoPush() {
    if (!isConnected()) return;
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      syncNow({ reason: 'auto-push' });
    }, 1100);
  }

  function init(onRemoteApplied) {
    onRemoteAppliedCb = onRemoteApplied;

    const cfg = loadConfig();
    if (cfg && cfg.token && cfg.gistId) {
      emitStatus({
        state: navigator.onLine ? 'synced' : 'offline',
        message: '',
        username: cfg.username || '',
        gistId: cfg.gistId,
        lastSyncedAt: cfg.lastSyncedAt || null,
      });
      // Initial pull on app open
      setTimeout(() => syncNow({ reason: 'boot' }), 250);
    } else {
      emitStatus({ state: 'disconnected', message: '', username: '', gistId: '', lastSyncedAt: null });
    }

    // Push automatically whenever local data changes
    DB().onDataChange(() => {
      scheduleAutoPush();
    });

    // Pull when returning to the app on phone/PC
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && isConnected() && Date.now() - lastPullMs > 8000) {
        syncNow({ reason: 'focus' });
      }
    });

    window.addEventListener('online', () => {
      if (isConnected()) {
        syncNow({ reason: 'online' });
      }
    });
  }

  window.HaruLog.sync = {
    init,
    connect,
    disconnect,
    syncNow,
    getStatus,
    isConnected,
    onStatusChange,
  };
})();
