(function () {
  window.HaruLog = window.HaruLog || {};
  const U = () => window.HaruLog.utils;

  const DB_NAME = 'HaruLogDB';
  const DB_VERSION = 3;
  const FALLBACK_KEY = 'harulog_fallback_v1';

  const DEFAULT_SCHEDULES = [
    { id: 'sched_am', label: '아침 약', targetTime: '08:00', enabled: true, notifyEnabled: true, order: 0 },
    { id: 'sched_pm', label: '저녁 약', targetTime: '20:00', enabled: true, notifyEnabled: true, order: 1 },
  ];

  const DEFAULT_SETTINGS = {
    targetSleepHours: 7.5,
    weeklyExerciseGoal: 4,
    notificationsEnabled: true,
    foodPresets: ['아메리카노', '그릭요거트', '닭가슴살 샐러드', '현미밥', '삶은 달걀', '사과', '견과류'],
    exercisePresets: ['걷기', '달리기', '근력 운동', '스트레칭', '요가/필라테스', '자전거'],
    seeded: true,
  };

  let idb = null;
  let useFallback = false;
  const changeListeners = new Set();

  function onDataChange(fn) {
    if (typeof fn === 'function') changeListeners.add(fn);
    return () => changeListeners.delete(fn);
  }

  function notifyDataChange(reason) {
    changeListeners.forEach((fn) => {
      try {
        fn(reason);
      } catch (err) {
        console.error('Data change listener error:', err);
      }
    });
  }

  async function getTombstones() {
    const row = await getByKey('meta', 'tombstones');
    return (row && row.value) || {};
  }

  async function recordTombstone(storeName, key) {
    const map = await getTombstones();
    map[`${storeName}:${key}`] = new Date().toISOString();
    await putItem('meta', { key: 'tombstones', value: pruneTombstones(map) }, 'key');
  }

  async function clearTombstone(storeName, key) {
    const map = await getTombstones();
    const k = `${storeName}:${key}`;
    if (map[k]) {
      delete map[k];
      await putItem('meta', { key: 'tombstones', value: map }, 'key');
    }
  }

  function pruneTombstones(map) {
    const cutoff = Date.now() - 45 * 86400000;
    const out = {};
    Object.keys(map || {}).forEach((k) => {
      const ts = Date.parse(map[k]);
      if (!Number.isNaN(ts) && ts >= cutoff) {
        out[k] = map[k];
      }
    });
    return out;
  }

  function loadFallbackStore() {
    try {
      const raw = localStorage.getItem(FALLBACK_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return {
      dailyLogs: {},
      meals: {},
      exercises: {},
      sleeps: {},
      periods: {},
      readings: {},
      medSchedules: {},
      medLogs: {},
      meta: {},
    };
  }

  function saveFallbackStore(store) {
    try {
      localStorage.setItem(FALLBACK_KEY, JSON.stringify(store));
    } catch (err) {
      console.error('LocalStorage save error:', err);
    }
  }

  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) {
        return reject(new Error('IndexedDB unavailable'));
      }
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('dailyLogs')) {
          db.createObjectStore('dailyLogs', { keyPath: 'dateKey' });
        }
        if (!db.objectStoreNames.contains('meals')) {
          const s = db.createObjectStore('meals', { keyPath: 'id' });
          s.createIndex('byDate', 'dateKey', { unique: false });
        }
        if (!db.objectStoreNames.contains('exercises')) {
          const s = db.createObjectStore('exercises', { keyPath: 'id' });
          s.createIndex('byDate', 'dateKey', { unique: false });
        }
        if (!db.objectStoreNames.contains('sleeps')) {
          db.createObjectStore('sleeps', { keyPath: 'dateKey' });
        }
        if (!db.objectStoreNames.contains('periods')) {
          db.createObjectStore('periods', { keyPath: 'dateKey' });
        }
        if (!db.objectStoreNames.contains('readings')) {
          const s = db.createObjectStore('readings', { keyPath: 'id' });
          s.createIndex('byDate', 'dateKey', { unique: false });
        }
        if (!db.objectStoreNames.contains('medSchedules')) {
          db.createObjectStore('medSchedules', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('medLogs')) {
          const s = db.createObjectStore('medLogs', { keyPath: 'id' });
          s.createIndex('byDate', 'dateKey', { unique: false });
        }
        if (!db.objectStoreNames.contains('meta')) {
          db.createObjectStore('meta', { keyPath: 'key' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function txOp(storeName, mode, fn) {
    if (useFallback) {
      const store = loadFallbackStore();
      const bucket = store[storeName] || {};
      const res = fn(bucket, true);
      if (mode === 'readwrite') {
        store[storeName] = bucket;
        saveFallbackStore(store);
      }
      return Promise.resolve(res);
    }
    return new Promise((resolve, reject) => {
      const tx = idb.transaction(storeName, mode);
      const os = tx.objectStore(storeName);
      let result;
      try {
        const req = fn(os, false);
        if (req && typeof req.onsuccess !== 'undefined') {
          req.onsuccess = () => {
            result = req.result;
          };
          req.onerror = () => reject(req.error);
        }
      } catch (err) {
        reject(err);
      }
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => reject(tx.error);
    });
  }

  async function getByKey(storeName, key) {
    return txOp(storeName, 'readonly', (s, fb) => (fb ? s[key] || null : s.get(key)));
  }

  async function putItem(storeName, item, keyField) {
    return txOp(storeName, 'readwrite', (s, fb) => {
      if (fb) {
        s[item[keyField || 'id']] = item;
        return item;
      }
      return s.put(item);
    });
  }

  async function deleteByKey(storeName, key) {
    return txOp(storeName, 'readwrite', (s, fb) => {
      if (fb) {
        delete s[key];
        return true;
      }
      return s.delete(key);
    });
  }

  async function getAll(storeName) {
    return txOp(storeName, 'readonly', (s, fb) => (fb ? Object.values(s) : s.getAll()));
  }

  async function getAllByDate(storeName, dateKey) {
    return txOp(storeName, 'readonly', (s, fb) => {
      if (fb) {
        return Object.values(s).filter((item) => item.dateKey === dateKey);
      }
      return s.index('byDate').getAll(dateKey);
    });
  }

  async function clearStore(storeName) {
    return txOp(storeName, 'readwrite', (s, fb) => {
      if (fb) {
        Object.keys(s).forEach((k) => delete s[k]);
        return true;
      }
      return s.clear();
    });
  }

  async function seedDefaults() {
    const existingSettings = await getByKey('meta', 'settings');
    if (!existingSettings) {
      await putItem('meta', { key: 'settings', value: { ...DEFAULT_SETTINGS } }, 'key');
    }
    const schedules = await getAll('medSchedules');
    if (!schedules || schedules.length === 0) {
      for (const s of DEFAULT_SCHEDULES) {
        await putItem('medSchedules', { ...s }, 'id');
      }
    }
  }

  async function init() {
    try {
      idb = await openIDB();
      useFallback = false;
    } catch (err) {
      console.warn('Falling back to LocalStorage:', err);
      useFallback = true;
    }
    await seedDefaults();
    return { storageMode: useFallback ? 'localStorage' : 'indexedDB' };
  }

  async function getSettings() {
    const row = await getByKey('meta', 'settings');
    return { ...DEFAULT_SETTINGS, ...(row ? row.value : {}) };
  }

  async function saveSettings(partial, silent) {
    const current = await getSettings();
    const merged = { ...current, ...partial, updatedAt: new Date().toISOString() };
    await putItem('meta', { key: 'settings', value: merged }, 'key');
    if (!silent) notifyDataChange('settings');
    return merged;
  }

  async function getMedSchedules() {
    const all = (await getAll('medSchedules')) || [];
    return all.sort((a, b) => {
      const tDiff = U().timeToMinutes(a.targetTime) - U().timeToMinutes(b.targetTime);
      if (tDiff !== 0) return tDiff;
      return (a.order || 0) - (b.order || 0);
    });
  }

  async function saveMedSchedule(sched) {
    const item = {
      id: sched.id || U().generateId('sched'),
      label: (sched.label || '약').trim(),
      targetTime: sched.targetTime || '08:00',
      enabled: sched.enabled !== false,
      notifyEnabled: sched.notifyEnabled !== false,
      order: typeof sched.order === 'number' ? sched.order : 99,
      updatedAt: new Date().toISOString(),
    };
    await clearTombstone('medSchedules', item.id);
    await putItem('medSchedules', item, 'id');
    notifyDataChange('medSchedules');
    return item;
  }

  async function deleteMedSchedule(id) {
    await deleteByKey('medSchedules', id);
    await recordTombstone('medSchedules', id);
    notifyDataChange('medSchedules');
  }

  async function getDayData(dateKey) {
    const [dailyLog, meals, exercises, sleep, period, readings, medLogs, schedules] = await Promise.all([
      getByKey('dailyLogs', dateKey),
      getAllByDate('meals', dateKey),
      getAllByDate('exercises', dateKey),
      getByKey('sleeps', dateKey),
      getByKey('periods', dateKey),
      getAllByDate('readings', dateKey),
      getAllByDate('medLogs', dateKey),
      getMedSchedules(),
    ]);

    const sortedMeals = (meals || []).sort(
      (a, b) => U().timeToMinutes(a.eatenTime) - U().timeToMinutes(b.eatenTime)
    );

    const sortedExercises = (exercises || []).sort((a, b) =>
      (a.createdAt || '').localeCompare(b.createdAt || '')
    );

    const sortedReadings = (readings || []).sort((a, b) =>
      (a.createdAt || '').localeCompare(b.createdAt || '')
    );

    // Build combined med slots for this date: active schedules + any historical/PRN logs
    const logsBySchedule = new Map();
    const extraLogs = [];
    (medLogs || []).forEach((log) => {
      if (log.scheduleId) {
        logsBySchedule.set(log.scheduleId, log);
      } else {
        extraLogs.push(log);
      }
    });

    const medItems = [];
    const usedScheduleIds = new Set();

    schedules.forEach((sched) => {
      const existing = logsBySchedule.get(sched.id);
      if (sched.enabled || existing) {
        usedScheduleIds.add(sched.id);
        medItems.push({
          type: 'scheduled',
          scheduleId: sched.id,
          logId: existing ? existing.id : null,
          label: existing ? existing.labelSnapshot || sched.label : sched.label,
          targetTime: existing ? existing.targetTime || sched.targetTime : sched.targetTime,
          notifyEnabled: sched.notifyEnabled,
          enabled: sched.enabled,
          taken: existing ? Boolean(existing.taken) : false,
          takenAt: existing ? existing.takenAt || null : null,
        });
      }
    });

    // Include logs from deleted schedules so history is preserved
    logsBySchedule.forEach((log, schedId) => {
      if (!usedScheduleIds.has(schedId) && log.taken) {
        medItems.push({
          type: 'archived',
          scheduleId: schedId,
          logId: log.id,
          label: log.labelSnapshot || '약',
          targetTime: log.targetTime || '08:00',
          notifyEnabled: false,
          enabled: false,
          taken: Boolean(log.taken),
          takenAt: log.takenAt || null,
        });
      }
    });

    extraLogs.forEach((log) => {
      medItems.push({
        type: 'prn',
        scheduleId: null,
        logId: log.id,
        label: log.labelSnapshot || '수시 약',
        targetTime: log.targetTime || log.takenAt || '',
        notifyEnabled: false,
        enabled: true,
        taken: Boolean(log.taken),
        takenAt: log.takenAt || null,
      });
    });

    medItems.sort((a, b) => U().timeToMinutes(a.targetTime) - U().timeToMinutes(b.targetTime));

    return {
      dateKey,
      dailyLog: dailyLog || { dateKey, memo: '', updatedAt: null },
      meals: sortedMeals,
      exercises: sortedExercises,
      sleep: sleep || null,
      period: period || null,
      readings: sortedReadings,
      medItems,
      schedules,
    };
  }

  async function saveDailyMemo(dateKey, memo) {
    const item = {
      dateKey,
      memo: (memo || '').trim(),
      updatedAt: new Date().toISOString(),
    };
    await putItem('dailyLogs', item, 'dateKey');
    notifyDataChange('dailyLogs');
    return item;
  }

  async function saveMeal(entry) {
    const now = new Date().toISOString();
    const item = {
      id: entry.id || U().generateId('meal'),
      dateKey: entry.dateKey,
      foodName: (entry.foodName || '').trim(),
      eatenTime: entry.eatenTime || U().getCurrentTimeHM(),
      mealType: entry.mealType || U().inferMealType(entry.eatenTime),
      createdAt: entry.createdAt || now,
      updatedAt: now,
    };
    await clearTombstone('meals', item.id);
    await putItem('meals', item, 'id');
    notifyDataChange('meals');
    return item;
  }

  async function deleteMeal(id) {
    await deleteByKey('meals', id);
    await recordTombstone('meals', id);
    notifyDataChange('meals');
  }

  async function saveExercise(entry) {
    const now = new Date().toISOString();
    const rawDist = entry.distanceKm;
    const parsedDist = rawDist !== '' && rawDist != null ? Number(rawDist) : null;
    const distanceKm =
      Number.isFinite(parsedDist) && parsedDist > 0
        ? Math.round(parsedDist * 100) / 100
        : null;
    const item = {
      id: entry.id || U().generateId('ex'),
      dateKey: entry.dateKey,
      name: (entry.name || '').trim(),
      durationMin: Math.max(1, Number(entry.durationMin) || 30),
      distanceKm,
      intensity: entry.intensity || 'medium',
      memo: (entry.memo || '').trim(),
      createdAt: entry.createdAt || now,
      updatedAt: now,
    };
    await clearTombstone('exercises', item.id);
    await putItem('exercises', item, 'id');
    notifyDataChange('exercises');
    return item;
  }

  async function deleteExercise(id) {
    await deleteByKey('exercises', id);
    await recordTombstone('exercises', id);
    notifyDataChange('exercises');
  }

  async function saveSleep(entry) {
    const durationMin = U().calcSleepDurationMin(entry.bedTime, entry.wakeTime);
    const item = {
      dateKey: entry.dateKey,
      bedTime: entry.bedTime || '23:30',
      wakeTime: entry.wakeTime || '07:00',
      durationMin,
      quality: Number(entry.quality) || 3,
      memo: (entry.memo || '').trim(),
      updatedAt: new Date().toISOString(),
    };
    await clearTombstone('sleeps', item.dateKey);
    await putItem('sleeps', item, 'dateKey');
    notifyDataChange('sleeps');
    return item;
  }

  async function deleteSleep(dateKey) {
    await deleteByKey('sleeps', dateKey);
    await recordTombstone('sleeps', dateKey);
    notifyDataChange('sleeps');
  }

  async function toggleScheduledMed(dateKey, medItem) {
    const nextTaken = !medItem.taken;
    const logId = medItem.logId || `med_${dateKey}_${medItem.scheduleId}`;
    const item = {
      id: logId,
      dateKey,
      scheduleId: medItem.scheduleId,
      labelSnapshot: medItem.label,
      targetTime: medItem.targetTime,
      taken: nextTaken,
      takenAt: nextTaken ? U().getCurrentTimeHM() : null,
      updatedAt: new Date().toISOString(),
    };
    await clearTombstone('medLogs', item.id);
    await putItem('medLogs', item, 'id');
    notifyDataChange('medLogs');
    return item;
  }

  async function markScheduledMedTaken(dateKey, schedule) {
    const logId = `med_${dateKey}_${schedule.id}`;
    const item = {
      id: logId,
      dateKey,
      scheduleId: schedule.id,
      labelSnapshot: schedule.label,
      targetTime: schedule.targetTime,
      taken: true,
      takenAt: U().getCurrentTimeHM(),
      updatedAt: new Date().toISOString(),
    };
    await clearTombstone('medLogs', item.id);
    await putItem('medLogs', item, 'id');
    notifyDataChange('medLogs');
    return item;
  }

  async function savePrnMed(entry) {
    const time = entry.takenAt || U().getCurrentTimeHM();
    const item = {
      id: entry.id || U().generateId('prn'),
      dateKey: entry.dateKey,
      scheduleId: null,
      labelSnapshot: (entry.label || '').trim(),
      targetTime: time,
      taken: true,
      takenAt: time,
      updatedAt: new Date().toISOString(),
    };
    await clearTombstone('medLogs', item.id);
    await putItem('medLogs', item, 'id');
    notifyDataChange('medLogs');
    return item;
  }

  async function deleteMedLog(id) {
    await deleteByKey('medLogs', id);
    await recordTombstone('medLogs', id);
    notifyDataChange('medLogs');
  }

  async function savePeriod(entry) {
    const dateKey = typeof entry === 'string' ? entry : entry.dateKey;
    const item = {
      dateKey,
      updatedAt: new Date().toISOString(),
    };
    await clearTombstone('periods', dateKey);
    await putItem('periods', item, 'dateKey');
    notifyDataChange('periods');
    return item;
  }

  async function deletePeriod(dateKey) {
    await deleteByKey('periods', dateKey);
    await recordTombstone('periods', dateKey);
    notifyDataChange('periods');
  }

  async function getAllPeriods() {
    const list = (await getAll('periods')) || [];
    return list.sort((a, b) => a.dateKey.localeCompare(b.dateKey));
  }

  function computeCycleStats(allPeriods) {
    const sorted = (allPeriods || [])
      .slice()
      .filter((p) => p && p.dateKey)
      .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

    if (sorted.length === 0) {
      return {
        cycles: [],
        avgCycleDays: null,
        avgDurationDays: null,
        latestCycle: null,
        nextPredictedStart: null,
        predictedDates: new Set(),
        isEstimatedDefault: true,
      };
    }

    // Group consecutive (or gap <= 2 days) period days into one cycle
    const cycles = [];
    let cur = {
      startDate: sorted[0].dateKey,
      endDate: sorted[0].dateKey,
      dates: [sorted[0].dateKey],
    };

    for (let i = 1; i < sorted.length; i++) {
      const dk = sorted[i].dateKey;
      const gap = U().diffDays(cur.endDate, dk);
      if (gap <= 2) {
        cur.endDate = dk;
        cur.dates.push(dk);
      } else {
        cycles.push(cur);
        cur = { startDate: dk, endDate: dk, dates: [dk] };
      }
    }
    cycles.push(cur);

    // Enrich duration and cycle length between consecutive starts
    const cycleLengths = [];
    for (let i = 0; i < cycles.length; i++) {
      cycles[i].durationDays = U().diffDays(cycles[i].startDate, cycles[i].endDate) + 1;
      if (i > 0) {
        const len = U().diffDays(cycles[i - 1].startDate, cycles[i].startDate);
        cycles[i - 1].cycleLength = len;
        if (len >= 18 && len <= 60) {
          cycleLengths.push(len);
        }
      }
    }

    const avgDurationDays = Math.round(
      cycles.reduce((a, c) => a + c.durationDays, 0) / cycles.length
    );
    const hasCalculatedCycle = cycleLengths.length > 0;
    const avgCycleDays = hasCalculatedCycle
      ? Math.round(cycleLengths.reduce((a, b) => a + b, 0) / cycleLengths.length)
      : 28;

    const latestCycle = cycles[cycles.length - 1];
    const nextPredictedStart = U().addDays(latestCycle.startDate, avgCycleDays);
    const predSpan = Math.max(3, Math.min(7, avgDurationDays || 5));
    const predictedDates = new Set();
    for (let i = 0; i < predSpan; i++) {
      predictedDates.add(U().addDays(nextPredictedStart, i));
    }

    return {
      cycles,
      avgCycleDays,
      avgDurationDays,
      latestCycle,
      nextPredictedStart,
      predictedDates,
      isEstimatedDefault: !hasCalculatedCycle,
    };
  }

  async function saveReading(entry) {
    const now = new Date().toISOString();
    const item = {
      id: entry.id || U().generateId('read'),
      dateKey: entry.dateKey,
      durationMin: Math.max(1, Number(entry.durationMin) || 30),
      bookTitle: (entry.bookTitle || '').trim(),
      createdAt: entry.createdAt || now,
      updatedAt: now,
    };
    await clearTombstone('readings', item.id);
    await putItem('readings', item, 'id');
    notifyDataChange('readings');
    return item;
  }

  async function deleteReading(id) {
    await deleteByKey('readings', id);
    await recordTombstone('readings', id);
    notifyDataChange('readings');
  }

  async function getRecentBookTitles(limit) {
    const all = (await getAll('readings')) || [];
    const seen = new Set();
    const list = [];
    const recent = all.slice().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    for (const r of recent) {
      const t = (r.bookTitle || '').trim();
      if (t && !seen.has(t)) {
        seen.add(t);
        list.push(t);
      }
      if (list.length >= (limit || 8)) break;
    }
    return list;
  }

  async function getAllRangeData(startDateKey, endDateKey) {
    const [meals, exercises, sleeps, periods, readings, medLogs, schedules] = await Promise.all([
      getAll('meals'),
      getAll('exercises'),
      getAll('sleeps'),
      getAll('periods'),
      getAll('readings'),
      getAll('medLogs'),
      getMedSchedules(),
    ]);

    const inRange = (dk) => dk >= startDateKey && dk <= endDateKey;

    return {
      meals: (meals || []).filter((x) => inRange(x.dateKey)),
      exercises: (exercises || []).filter((x) => inRange(x.dateKey)),
      sleeps: (sleeps || []).filter((x) => inRange(x.dateKey)),
      periods: (periods || []).filter((x) => inRange(x.dateKey)),
      readings: (readings || []).filter((x) => inRange(x.dateKey)),
      medLogs: (medLogs || []).filter((x) => inRange(x.dateKey)),
      schedules,
    };
  }

  async function getRecentFoodNames(limit) {
    const [meals, settings] = await Promise.all([getAll('meals'), getSettings()]);
    const seen = new Set();
    const list = [];

    const recent = (meals || [])
      .slice()
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    for (const m of recent) {
      const name = (m.foodName || '').trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        list.push(name);
      }
      if (list.length >= (limit || 12)) break;
    }

    for (const p of settings.foodPresets || []) {
      const name = p.trim();
      if (name && !seen.has(name)) {
        seen.add(name);
        list.push(name);
      }
    }
    return list.slice(0, limit || 14);
  }

  async function exportAllData() {
    const [dailyLogs, meals, exercises, sleeps, periods, readings, medSchedules, medLogs, settings, tombstones] =
      await Promise.all([
        getAll('dailyLogs'),
        getAll('meals'),
        getAll('exercises'),
        getAll('sleeps'),
        getAll('periods'),
        getAll('readings'),
        getAll('medSchedules'),
        getAll('medLogs'),
        getSettings(),
        getTombstones(),
      ]);

    return {
      app: 'HaruLog',
      version: 2,
      exportedAt: new Date().toISOString(),
      data: {
        dailyLogs: dailyLogs || [],
        meals: meals || [],
        exercises: exercises || [],
        sleeps: sleeps || [],
        periods: periods || [],
        readings: readings || [],
        medSchedules: medSchedules || [],
        medLogs: medLogs || [],
        settings,
        tombstones: pruneTombstones(tombstones),
      },
    };
  }

  async function applySnapshotSilent(dataObj) {
    const d = dataObj || {};
    await Promise.all([
      clearStore('dailyLogs'),
      clearStore('meals'),
      clearStore('exercises'),
      clearStore('sleeps'),
      clearStore('periods'),
      clearStore('readings'),
      clearStore('medSchedules'),
      clearStore('medLogs'),
    ]);

    for (const item of d.dailyLogs || []) {
      if (item.dateKey) await putItem('dailyLogs', item, 'dateKey');
    }
    for (const item of d.meals || []) {
      if (item.id && item.dateKey) await putItem('meals', item, 'id');
    }
    for (const item of d.exercises || []) {
      if (item.id && item.dateKey) await putItem('exercises', item, 'id');
    }
    for (const item of d.sleeps || []) {
      if (item.dateKey) await putItem('sleeps', item, 'dateKey');
    }
    for (const item of d.periods || []) {
      if (item.dateKey) await putItem('periods', item, 'dateKey');
    }
    for (const item of d.readings || []) {
      if (item.id && item.dateKey) await putItem('readings', item, 'id');
    }
    for (const item of d.medSchedules || []) {
      if (item.id) await putItem('medSchedules', item, 'id');
    }
    for (const item of d.medLogs || []) {
      if (item.id && item.dateKey) await putItem('medLogs', item, 'id');
    }
    if (d.settings) {
      await putItem('meta', { key: 'settings', value: { ...DEFAULT_SETTINGS, ...d.settings } }, 'key');
    }
    if (d.tombstones) {
      await putItem('meta', { key: 'tombstones', value: pruneTombstones(d.tombstones) }, 'key');
    }
    await seedDefaults();
  }

  function mergeCollection(storeName, localList, remoteList, keyField, tombstones) {
    const map = new Map();
    const getTs = (item) => (item && (item.updatedAt || item.createdAt)) || '';

    const consider = (item) => {
      if (!item || !item[keyField]) return;
      const k = String(item[keyField]);
      const tombTs = tombstones[`${storeName}:${k}`] || '';
      const itemTs = getTs(item);
      if (tombTs && tombTs >= itemTs) return;
      const prev = map.get(k);
      if (!prev || itemTs > getTs(prev)) {
        map.set(k, item);
      }
    };

    (localList || []).forEach(consider);
    (remoteList || []).forEach(consider);
    return Array.from(map.values());
  }

  async function mergeSyncPayload(remotePayload) {
    const localPayload = await exportAllData();
    const localD = localPayload.data;
    const remoteD = (remotePayload && remotePayload.data) || {};

    // Merge tombstones (keep latest deletion timestamp per key)
    const mergedTombstones = {};
    const mergeTomb = (src) => {
      Object.keys(src || {}).forEach((k) => {
        if (!mergedTombstones[k] || src[k] > mergedTombstones[k]) {
          mergedTombstones[k] = src[k];
        }
      });
    };
    mergeTomb(localD.tombstones);
    mergeTomb(remoteD.tombstones);
    const prunedTomb = pruneTombstones(mergedTombstones);

    const mergedData = {
      dailyLogs: mergeCollection('dailyLogs', localD.dailyLogs, remoteD.dailyLogs, 'dateKey', prunedTomb),
      meals: mergeCollection('meals', localD.meals, remoteD.meals, 'id', prunedTomb),
      exercises: mergeCollection('exercises', localD.exercises, remoteD.exercises, 'id', prunedTomb),
      sleeps: mergeCollection('sleeps', localD.sleeps, remoteD.sleeps, 'dateKey', prunedTomb),
      periods: mergeCollection('periods', localD.periods, remoteD.periods, 'dateKey', prunedTomb),
      readings: mergeCollection('readings', localD.readings, remoteD.readings, 'id', prunedTomb),
      medSchedules: mergeCollection('medSchedules', localD.medSchedules, remoteD.medSchedules, 'id', prunedTomb),
      medLogs: mergeCollection('medLogs', localD.medLogs, remoteD.medLogs, 'id', prunedTomb),
      settings:
        remoteD.settings &&
        (!localD.settings.updatedAt || (remoteD.settings.updatedAt || '') > (localD.settings.updatedAt || ''))
          ? { ...DEFAULT_SETTINGS, ...remoteD.settings }
          : { ...DEFAULT_SETTINGS, ...localD.settings },
      tombstones: prunedTomb,
    };

    const stableStr = (d) => {
      const sortBy = (arr, k) => (arr || []).slice().sort((a, b) => String(a[k]).localeCompare(String(b[k])));
      return JSON.stringify({
        dailyLogs: sortBy(d.dailyLogs, 'dateKey'),
        meals: sortBy(d.meals, 'id'),
        exercises: sortBy(d.exercises, 'id'),
        sleeps: sortBy(d.sleeps, 'dateKey'),
        periods: sortBy(d.periods, 'dateKey'),
        readings: sortBy(d.readings, 'id'),
        medSchedules: sortBy(d.medSchedules, 'id'),
        medLogs: sortBy(d.medLogs, 'id'),
        settings: d.settings || {},
        tombstones: d.tombstones || {},
      });
    };

    const mergedSig = stableStr(mergedData);
    const changedLocally = mergedSig !== stableStr(localD);
    const changedRemotely = mergedSig !== stableStr(remoteD);

    if (changedLocally) {
      await applySnapshotSilent(mergedData);
    }

    const mergedPayload = {
      app: 'HaruLog',
      version: 2,
      exportedAt: new Date().toISOString(),
      data: mergedData,
    };

    return { mergedPayload, changedLocally, changedRemotely };
  }

  async function importAllData(payload, mode) {
    if (!payload || !payload.data || payload.app !== 'HaruLog') {
      throw new Error('올바른 하루로그 백업 파일이 아닙니다.');
    }
    const d = payload.data;

    if (mode === 'replace') {
      await applySnapshotSilent(d);
      notifyDataChange('import');
      return;
    }

    for (const item of d.dailyLogs || []) {
      if (item.dateKey) await putItem('dailyLogs', item, 'dateKey');
    }
    for (const item of d.meals || []) {
      if (item.id && item.dateKey) await putItem('meals', item, 'id');
    }
    for (const item of d.exercises || []) {
      if (item.id && item.dateKey) await putItem('exercises', item, 'id');
    }
    for (const item of d.sleeps || []) {
      if (item.dateKey) await putItem('sleeps', item, 'dateKey');
    }
    for (const item of d.periods || []) {
      if (item.dateKey) await putItem('periods', item, 'dateKey');
    }
    for (const item of d.readings || []) {
      if (item.id && item.dateKey) await putItem('readings', item, 'id');
    }
    for (const item of d.medSchedules || []) {
      if (item.id) await putItem('medSchedules', item, 'id');
    }
    for (const item of d.medLogs || []) {
      if (item.id && item.dateKey) await putItem('medLogs', item, 'id');
    }
    if (d.settings) {
      await saveSettings(d.settings, true);
    }
    await seedDefaults();
    notifyDataChange('import');
  }

  async function clearAllData() {
    await Promise.all([
      clearStore('dailyLogs'),
      clearStore('meals'),
      clearStore('exercises'),
      clearStore('sleeps'),
      clearStore('periods'),
      clearStore('readings'),
      clearStore('medSchedules'),
      clearStore('medLogs'),
      clearStore('meta'),
    ]);
    await seedDefaults();
    notifyDataChange('clear');
  }

  window.HaruLog.db = {
    init,
    onDataChange,
    getSettings,
    saveSettings,
    getMedSchedules,
    saveMedSchedule,
    deleteMedSchedule,
    getDayData,
    saveDailyMemo,
    saveMeal,
    deleteMeal,
    saveExercise,
    deleteExercise,
    saveSleep,
    deleteSleep,
    savePeriod,
    deletePeriod,
    getAllPeriods,
    computeCycleStats,
    saveReading,
    deleteReading,
    getRecentBookTitles,
    toggleScheduledMed,
    markScheduledMedTaken,
    savePrnMed,
    deleteMedLog,
    getAllRangeData,
    getRecentFoodNames,
    exportAllData,
    mergeSyncPayload,
    importAllData,
    clearAllData,
    DEFAULT_SCHEDULES,
  };
})();
