(function () {
  window.HaruLog = window.HaruLog || {};
  const U = () => window.HaruLog.utils;
  const DB = () => window.HaruLog.db;

  const SNOOZE_KEY = 'harulog_med_snooze_v1';
  const NOTIFIED_KEY = 'harulog_med_notified_v1';

  let intervalId = null;
  let onDueChangeCb = null;
  let activeDueItems = [];

  function loadJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveJson(key, obj) {
    try {
      localStorage.setItem(key, JSON.stringify(obj));
    } catch (_) {}
  }

  function getPermissionStatus() {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission; // 'default' | 'granted' | 'denied'
  }

  async function requestPermission() {
    if (!('Notification' in window)) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    try {
      const res = await Notification.requestPermission();
      return res;
    } catch (_) {
      return Notification.permission;
    }
  }

  function fireBrowserNotification(title, body, tag) {
    if (getPermissionStatus() !== 'granted') return false;
    try {
      const notif = new Notification(title, {
        body,
        tag: tag || 'harulog-med',
        icon: './icons/icon-192.png',
        badge: './icons/icon-192.png',
        requireInteraction: false,
      });
      notif.onclick = () => {
        window.focus();
        notif.close();
      };
      return true;
    } catch (err) {
      // Fallback via Service Worker if available
      if (navigator.serviceWorker && navigator.serviceWorker.controller) {
        navigator.serviceWorker.ready
          .then((reg) =>
            reg.showNotification(title, {
              body,
              tag: tag || 'harulog-med',
              icon: './icons/icon-192.png',
            })
          )
          .catch(() => {});
        return true;
      }
      return false;
    }
  }

  function sendTestNotification() {
    const ok = fireBrowserNotification(
      '하루로그 약복용 알림 테스트',
      '매일 오전 8:00, 저녁 8:00에 이렇게 알림을 보내드려요.',
      'harulog-test-' + Date.now()
    );
    return ok;
  }

  function snoozeSchedule(scheduleId, minutes) {
    const snoozes = loadJson(SNOOZE_KEY);
    const until = Date.now() + (minutes || 10) * 60 * 1000;
    snoozes[`${U().getTodayKey()}_${scheduleId}`] = until;
    saveJson(SNOOZE_KEY, snoozes);
    checkNow();
  }

  async function checkNow() {
    const settings = await DB().getSettings();
    const todayKey = U().getTodayKey();
    const dayData = await DB().getDayData(todayKey);
    const nowMin = U().timeToMinutes(U().getCurrentTimeHM());
    const nowMs = Date.now();

    const snoozes = loadJson(SNOOZE_KEY);
    const notified = loadJson(NOTIFIED_KEY);
    let notifiedDirty = false;

    const due = [];

    for (const item of dayData.medItems) {
      if (item.type !== 'scheduled' || !item.enabled || !item.notifyEnabled || item.taken) {
        continue;
      }
      const targetMin = U().timeToMinutes(item.targetTime);
      if (nowMin >= targetMin) {
        const key = `${todayKey}_${item.scheduleId}`;
        const snoozeUntil = snoozes[key] || 0;
        if (nowMs < snoozeUntil) continue;

        due.push(item);

        // Fire browser notification once per schedule per day (or again after snooze expired)
        if (settings.notificationsEnabled) {
          const lastFired = notified[key] || 0;
          const shouldFire = lastFired === 0 || (snoozeUntil > 0 && lastFired < snoozeUntil);
          if (shouldFire) {
            fireBrowserNotification(
              `약 복용 시간입니다 (${U().formatTimeKorean(item.targetTime)})`,
              `${item.label} 복용 후 하루로그에서 체크해 주세요.`,
              `harulog-${key}`
            );
            notified[key] = nowMs;
            notifiedDirty = true;
          }
        }
      }
    }

    if (notifiedDirty) {
      // Prune old date keys
      Object.keys(notified).forEach((k) => {
        if (!k.startsWith(todayKey)) delete notified[k];
      });
      saveJson(NOTIFIED_KEY, notified);
    }

    activeDueItems = due;
    if (typeof onDueChangeCb === 'function') {
      onDueChangeCb(due);
    }
    return due;
  }

  function start(onDueChange) {
    onDueChangeCb = onDueChange;
    stop();
    checkNow();
    intervalId = setInterval(checkNow, 15000);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkNow();
    });
  }

  function stop() {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  }

  function getActiveDue() {
    return activeDueItems;
  }

  window.HaruLog.notifications = {
    getPermissionStatus,
    requestPermission,
    sendTestNotification,
    snoozeSchedule,
    checkNow,
    start,
    stop,
    getActiveDue,
  };
})();
