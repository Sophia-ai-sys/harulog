(function () {
  window.HaruLog = window.HaruLog || {};

  const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function formatDateKey(date) {
    const d = date instanceof Date ? date : new Date(date);
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  }

  function getTodayKey() {
    return formatDateKey(new Date());
  }

  function parseDateKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  }

  function addDays(dateKey, delta) {
    const d = parseDateKey(dateKey);
    d.setDate(d.getDate() + delta);
    return formatDateKey(d);
  }

  function diffDays(fromDateKey, toDateKey) {
    const a = parseDateKey(fromDateKey);
    const b = parseDateKey(toDateKey);
    return Math.round((b.getTime() - a.getTime()) / 86400000);
  }

  function getFlowLabel(val) {
    const map = { light: '적음', medium: '보통', heavy: '많음' };
    return map[val] || '보통';
  }

  function formatKoreanDate(dateKey) {
    const d = parseDateKey(dateKey);
    const dayName = WEEKDAYS_KO[d.getDay()];
    return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${dayName})`;
  }

  function formatShortDate(dateKey) {
    const d = parseDateKey(dateKey);
    const dayName = WEEKDAYS_KO[d.getDay()];
    return `${d.getMonth() + 1}월 ${d.getDate()}일 (${dayName})`;
  }

  function formatMonthTitle(year, month) {
    return `${year}년 ${month + 1}월`;
  }

  function getWeekDateKeys(centerDateKey) {
    const d = parseDateKey(centerDateKey);
    const day = d.getDay(); // 0=Sun..6=Sat
    const diffToMon = day === 0 ? -6 : 1 - day;
    const monday = new Date(d);
    monday.setDate(d.getDate() + diffToMon);
    const keys = [];
    for (let i = 0; i < 7; i++) {
      const cur = new Date(monday);
      cur.setDate(monday.getDate() + i);
      keys.push({
        dateKey: formatDateKey(cur),
        dayNum: cur.getDate(),
        weekday: WEEKDAYS_KO[cur.getDay()],
        isSunday: cur.getDay() === 0,
        isSaturday: cur.getDay() === 6,
      });
    }
    return keys;
  }

  function getMonthGrid(year, month) {
    const first = new Date(year, month, 1);
    const startWeekday = first.getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < startWeekday; i++) {
      const prev = new Date(year, month, 1 - (startWeekday - i));
      cells.push({ dateKey: formatDateKey(prev), dayNum: prev.getDate(), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const cur = new Date(year, month, d);
      cells.push({ dateKey: formatDateKey(cur), dayNum: d, inMonth: true });
    }
    const rem = cells.length % 7;
    if (rem !== 0) {
      const fill = 7 - rem;
      for (let i = 1; i <= fill; i++) {
        const next = new Date(year, month + 1, i);
        cells.push({ dateKey: formatDateKey(next), dayNum: next.getDate(), inMonth: false });
      }
    }
    return cells;
  }

  function getCurrentTimeHM() {
    const now = new Date();
    return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
  }

  function timeToMinutes(hm) {
    if (!hm || typeof hm !== 'string' || !hm.includes(':')) return 0;
    const [h, m] = hm.split(':').map(Number);
    return (h || 0) * 60 + (m || 0);
  }

  function minutesToHM(totalMin) {
    const normalized = ((Math.round(totalMin) % 1440) + 1440) % 1440;
    const h = Math.floor(normalized / 60);
    const m = normalized % 60;
    return `${pad2(h)}:${pad2(m)}`;
  }

  function calcSleepDurationMin(bedTime, wakeTime) {
    const bed = timeToMinutes(bedTime);
    const wake = timeToMinutes(wakeTime);
    let diff = wake - bed;
    if (diff <= 0) diff += 1440;
    return diff;
  }

  function formatDuration(minutes) {
    if (!minutes || minutes <= 0) return '0분';
    const h = Math.floor(minutes / 60);
    const m = Math.round(minutes % 60);
    if (h === 0) return `${m}분`;
    if (m === 0) return `${h}시간`;
    return `${h}시간 ${m}분`;
  }

  function formatTimeKorean(hm) {
    if (!hm || !hm.includes(':')) return '';
    const [hRaw, mRaw] = hm.split(':').map(Number);
    const period = hRaw < 12 ? '오전' : '오후';
    const h12 = hRaw % 12 === 0 ? 12 : hRaw % 12;
    return `${period} ${h12}:${pad2(mRaw)}`;
  }

  function inferMealType(hm) {
    const mins = timeToMinutes(hm || getCurrentTimeHM());
    if (mins >= 300 && mins < 630) return '아침'; // 05:00 ~ 10:29
    if (mins >= 630 && mins < 930) return '점심'; // 10:30 ~ 15:29
    if (mins >= 930 && mins < 1260) return '저녁'; // 15:30 ~ 20:59
    return '간식';
  }

  function generateId(prefix) {
    const rand = Math.random().toString(36).slice(2, 8);
    return `${prefix || 'id'}_${Date.now().toString(36)}_${rand}`;
  }

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getSleepQualityLabel(score) {
    const map = {
      1: '매우 피곤',
      2: '피곤함',
      3: '보통',
      4: '개운함',
      5: '꿀잠',
    };
    return map[score] || '보통';
  }

  function getIntensityLabel(val) {
    const map = { low: '가볍게', medium: '보통', high: '힘들게' };
    return map[val] || val || '보통';
  }

  function generateMedIcs(schedules) {
    const active = (schedules || []).filter((s) => s.enabled);
    const now = new Date();
    const ymd = `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}`;
    const stamp = `${ymd}T${pad2(now.getHours())}${pad2(now.getMinutes())}00`;

    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//HaruLog//Medication Reminder//KO',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
    ];

    active.forEach((sched) => {
      const [hh, mm] = (sched.targetTime || '08:00').split(':').map(Number);
      const startTime = `${ymd}T${pad2(hh)}${pad2(mm)}00`;
      const endMin = hh * 60 + mm + 5;
      const endH = Math.floor(endMin / 60) % 24;
      const endM = endMin % 60;
      const endTime = `${ymd}T${pad2(endH)}${pad2(endM)}00`;
      const title = `[하루로그] ${sched.label} 복용 시간`;

      lines.push(
        'BEGIN:VEVENT',
        `UID:${sched.id}@harulog.local`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${startTime}`,
        `DTEND:${endTime}`,
        'RRULE:FREQ=DAILY',
        `SUMMARY:${title}`,
        `DESCRIPTION:${sched.label} 복용 후 하루로그 웹앱에서 체크해 주세요.`,
        'BEGIN:VALARM',
        'TRIGGER:PT0M',
        'ACTION:DISPLAY',
        `DESCRIPTION:${title}`,
        'END:VALARM',
        'END:VEVENT'
      );
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType || 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 100);
  }

  window.HaruLog.utils = {
    WEEKDAYS_KO,
    pad2,
    formatDateKey,
    getTodayKey,
    parseDateKey,
    addDays,
    diffDays,
    getFlowLabel,
    formatKoreanDate,
    formatShortDate,
    formatMonthTitle,
    getWeekDateKeys,
    getMonthGrid,
    getCurrentTimeHM,
    timeToMinutes,
    minutesToHM,
    calcSleepDurationMin,
    formatDuration,
    formatTimeKorean,
    inferMealType,
    generateId,
    escapeHtml,
    getSleepQualityLabel,
    getIntensityLabel,
    generateMedIcs,
    downloadFile,
  };
})();
