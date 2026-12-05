(function () {
  const U = () => window.HaruLog.utils;
  const DB = () => window.HaruLog.db;
  const Sync = () => window.HaruLog.sync;
  const Notif = () => window.HaruLog.notifications;
  const Charts = () => window.HaruLog.charts;
  const Eval = () => window.HaruLog.evaluator;

  const ICONS = {
    pill: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`,
    diet: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2v0a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/></svg>`,
    ex: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>`,
    sleep: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`,
    period: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
    read: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>`,
    eval: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`,
    left: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>`,
    right: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>`,
    edit: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/></svg>`,
    trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>`,
    close: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18M6 6l12 12"/></svg>`,
    plus: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>`,
    bell: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>`,
    cloud: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/></svg>`,
  };

  const state = {
    activeTab: 'home', // 'home' | 'calendar' | 'settings'
    selectedDate: '',
    calSubTab: 'month', // 'month' | 'stats'
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(),
    calSelectedDate: '',
    statsRangeDays: 7, // 7 | 30
    evalFilter: 'all', // 'all' | 'lipid' | 'diabetes'
    dueReminders: [],
  };

  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
  }

  function formatSyncClock(iso) {
    if (!iso) return '';
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const hm = `${U().pad2(d.getHours())}:${U().pad2(d.getMinutes())}`;
    return U().formatTimeKorean(hm);
  }

  function updateSyncHeaderPill(st) {
    const pill = document.getElementById('btnSyncStatus');
    if (!pill) return;
    const statusObj = st || (Sync() && Sync().getStatus());
    if (!statusObj || statusObj.state === 'disconnected') {
      pill.hidden = true;
      return;
    }
    pill.hidden = false;
    pill.className = `sync-pill ${statusObj.state}`;
    const labelMap = {
      synced: '동기화됨',
      syncing: '동기화 중...',
      offline: '오프라인',
      error: '동기화 오류',
    };
    pill.innerHTML = `<span class="sync-dot"></span><span>${labelMap[statusObj.state] || '동기화'}</span>`;
  }

  function updateHeaderAndNav() {
    const todayBtn = document.getElementById('btnGoToday');
    const isTodayHome = state.activeTab === 'home' && state.selectedDate === U().getTodayKey();
    todayBtn.hidden = isTodayHome;
    updateSyncHeaderPill();

    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === state.activeTab);
    });
  }

  function renderReminderBanners(dueItems) {
    state.dueReminders = dueItems || [];
    const stack = document.getElementById('reminderStack');
    if (!stack) return;
    if (!state.dueReminders.length) {
      stack.innerHTML = '';
      return;
    }

    stack.innerHTML = state.dueReminders
      .map(
        (item) => `
      <div class="reminder-banner" data-due-id="${U().escapeHtml(item.scheduleId)}">
        <div class="reminder-info">
          <div class="reminder-title">${U().escapeHtml(item.label)} 복용 시간입니다</div>
          <div class="reminder-sub tabular">${U().formatTimeKorean(item.targetTime)} 예정 · 아직 체크되지 않았어요</div>
        </div>
        <div class="reminder-actions">
          <button type="button" class="btn-xs btn-xs-ghost" data-action="snooze-due" data-id="${U().escapeHtml(item.scheduleId)}">10분 뒤</button>
          <button type="button" class="btn-xs btn-xs-primary" data-action="take-due" data-id="${U().escapeHtml(item.scheduleId)}">복용 완료</button>
        </div>
      </div>
    `
      )
      .join('');
  }

  async function render() {
    updateHeaderAndNav();
    const main = document.getElementById('mainContent');
    if (state.activeTab === 'home') {
      await renderHome(main);
    } else if (state.activeTab === 'calendar') {
      await renderCalendarView(main);
    } else if (state.activeTab === 'settings') {
      await renderSettingsView(main);
    }
  }

  function buildEvalCardHtml(evaluation, filter) {
    const targetLabels = { both: '고지혈증·당뇨', lipid: '고지혈증', diabetes: '당뇨' };
    const matchFilter = (item) =>
      filter === 'all' || item.target === 'both' || item.target === filter;

    const goods = (evaluation.goods || []).filter(matchFilter);
    const bads = (evaluation.bads || []).filter(matchFilter);

    const pillText = evaluation.hasData
      ? `${evaluation.overallScore}점 · ${evaluation.grade.label}`
      : evaluation.grade.label;

    return `
      <section class="card" id="dailyEvalCard">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon eval">${ICONS.eval}</span>
            <div>
              <div class="card-title">하루 건강 평가</div>
              <div class="card-meta">고지혈증 · 당뇨 관리 기준</div>
            </div>
          </div>
          <span class="eval-grade-pill tabular ${evaluation.grade.level}">${U().escapeHtml(pillText)}</span>
        </div>

        ${
          !evaluation.hasData
            ? `<div class="empty-state">${U().escapeHtml(evaluation.nextTip)}</div>`
            : `
              <div class="eval-meters">
                <div class="eval-meter-box">
                  <div class="eval-meter-head">
                    <span class="eval-meter-name">고지혈증 관리</span>
                    <span class="eval-meter-score tabular">${evaluation.lipidScore}점</span>
                  </div>
                  <div class="eval-bar-track">
                    <div class="eval-bar-fill ${evaluation.lipidGrade.level}" style="width:${evaluation.lipidScore}%;"></div>
                  </div>
                </div>
                <div class="eval-meter-box">
                  <div class="eval-meter-head">
                    <span class="eval-meter-name">당뇨(혈당) 관리</span>
                    <span class="eval-meter-score tabular">${evaluation.diabetesScore}점</span>
                  </div>
                  <div class="eval-bar-track">
                    <div class="eval-bar-fill ${evaluation.diabetesGrade.level}" style="width:${evaluation.diabetesScore}%;"></div>
                  </div>
                </div>
              </div>

              <div class="seg-tabs cols-3 eval-filter-tabs">
                <button type="button" class="seg-btn ${filter === 'all' ? 'active' : ''}" data-action="set-eval-filter" data-filter="all">전체</button>
                <button type="button" class="seg-btn ${filter === 'lipid' ? 'active' : ''}" data-action="set-eval-filter" data-filter="lipid">고지혈증</button>
                <button type="button" class="seg-btn ${filter === 'diabetes' ? 'active' : ''}" data-action="set-eval-filter" data-filter="diabetes">당뇨</button>
              </div>

              <div class="eval-section">
                <div class="eval-section-title good">좋은 점 (${goods.length})</div>
                ${
                  goods.length === 0
                    ? `<div class="empty-state" style="padding:10px 4px;">해당 영역에서 아직 긍정 기록이 없어요</div>`
                    : `<div class="eval-item-list">
                        ${goods
                          .map(
                            (g) => `
                          <div class="eval-item is-good">
                            <div class="eval-item-top">
                              <span class="eval-target-tag ${g.target}">${targetLabels[g.target] || '공통'}</span>
                              <span class="eval-item-title">${U().escapeHtml(g.title)}</span>
                            </div>
                            <div class="eval-item-detail">${U().escapeHtml(g.detail)}</div>
                          </div>
                        `
                          )
                          .join('')}
                      </div>`
                }
              </div>

              <div class="eval-section">
                <div class="eval-section-title bad">아쉬운 점 · 주의 (${bads.length})</div>
                ${
                  bads.length === 0
                    ? `<div class="empty-state" style="padding:10px 4px;">주의가 필요한 항목이 발견되지 않았습니다</div>`
                    : `<div class="eval-item-list">
                        ${bads
                          .map(
                            (b) => `
                          <div class="eval-item is-bad">
                            <div class="eval-item-top">
                              <span class="eval-target-tag ${b.target}">${targetLabels[b.target] || '공통'}</span>
                              <span class="eval-item-title">${U().escapeHtml(b.title)}</span>
                            </div>
                            <div class="eval-item-detail">${U().escapeHtml(b.detail)}</div>
                          </div>
                        `
                          )
                          .join('')}
                      </div>`
                }
              </div>

              <div class="eval-tip-box">
                <span class="eval-tip-label">오늘의 맞춤 조언</span>
                ${U().escapeHtml(evaluation.nextTip)}
              </div>
              <div class="eval-disclaimer">기록된 생활 습관 기준의 참고 평가이며 의학적 진단을 대체하지 않습니다.</div>
            `
        }
      </section>
    `;
  }

  function isDistanceExercise(name) {
    return /(걷기|산책|달리기|러닝|조깅|마라톤|트레드밀|러닝머신|런닝)/i.test(name || '');
  }

  /* ==================== HOME VIEW ==================== */
  async function renderHome(container) {
    const dateKey = state.selectedDate;
    const todayKey = U().getTodayKey();
    const [dayData, settings, allPeriods] = await Promise.all([
      DB().getDayData(dateKey),
      DB().getSettings(),
      DB().getAllPeriods(),
    ]);
    const weekDays = U().getWeekDateKeys(dateKey);
    const evaluation = Eval().evaluateDay(dayData, settings);
    const cycleStats = DB().computeCycleStats(allPeriods);

    // Find cycle day number if this date is a recorded period day
    let periodDayNum = null;
    if (dayData.period) {
      const matchCycle = cycleStats.cycles.find(
        (c) => dateKey >= c.startDate && dateKey <= c.endDate
      );
      if (matchCycle) {
        periodDayNum = U().diffDays(matchCycle.startDate, dateKey) + 1;
      }
    }

    let periodNextHint = '';
    if (!dayData.period && cycleStats.nextPredictedStart) {
      const dDiff = U().diffDays(dateKey, cycleStats.nextPredictedStart);
      const nextShort = U().formatShortDate(cycleStats.nextPredictedStart);
      if (dDiff > 0) {
        periodNextHint = `다음 예정일 ${nextShort} (D-${dDiff})`;
      } else if (dDiff === 0) {
        periodNextHint = `오늘이 예상 시작일입니다 (${nextShort})`;
      } else {
        periodNextHint = `예상 시작일(${nextShort}) ${Math.abs(dDiff)}일 경과`;
      }
    }

    const medTotal = dayData.medItems.length;
    const medDone = dayData.medItems.filter((m) => m.taken).length;
    const totalExMin = dayData.exercises.reduce((sum, e) => sum + (Number(e.durationMin) || 0), 0);
    const totalExKm =
      Math.round(dayData.exercises.reduce((sum, e) => sum + (Number(e.distanceKm) || 0), 0) * 100) /
      100;
    const totalReadMin = (dayData.readings || []).reduce(
      (sum, r) => sum + (Number(r.durationMin) || 0),
      0
    );

    container.innerHTML = `
      <!-- Date Navigator -->
      <section class="date-section">
        <div class="date-nav-row">
          <button type="button" class="icon-btn" data-action="prev-day" aria-label="이전 날짜">${ICONS.left}</button>
          <button type="button" class="date-label-btn tabular" data-action="open-cal-from-date">
            <span>${U().formatKoreanDate(dateKey)}</span>
            ${dateKey === todayKey ? `<span class="date-badge-today">오늘</span>` : ''}
          </button>
          <button type="button" class="icon-btn" data-action="next-day" aria-label="다음 날짜">${ICONS.right}</button>
        </div>
        <div class="week-strip">
          ${weekDays
            .map(
              (wd) => `
            <button type="button" class="week-day ${wd.dateKey === dateKey ? 'is-selected' : ''} ${wd.dateKey === todayKey ? 'is-today' : ''}" data-action="select-day" data-date="${wd.dateKey}">
              <span class="week-day-name">${wd.weekday}</span>
              <span class="week-day-num tabular">${wd.dayNum}</span>
            </button>
          `
            )
            .join('')}
        </div>
      </section>

      <!-- 1. Medication Card -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon med">${ICONS.pill}</span>
            <div>
              <div class="card-title">약복용</div>
              <div class="card-meta tabular">${medDone} / ${medTotal} 완료</div>
            </div>
          </div>
        </div>
        ${
          dayData.medItems.length === 0
            ? `<div class="empty-state">등록된 약 스케줄이 없습니다. 설정에서 추가해 보세요.</div>`
            : `<div class="med-list">
                ${dayData.medItems
                  .map((m) => {
                    const keyAttr =
                      m.type === 'prn'
                        ? `data-prn-id="${U().escapeHtml(m.logId)}"`
                        : `data-sched-id="${U().escapeHtml(m.scheduleId)}"`;
                    const subText =
                      m.type === 'prn'
                        ? `${m.takenAt ? U().formatTimeKorean(m.takenAt) : ''} 복용`
                        : m.taken && m.takenAt
                        ? `${U().formatTimeKorean(m.targetTime)} 예정 · ${m.takenAt} 복용`
                        : `${U().formatTimeKorean(m.targetTime)} 예정`;
                    return `
                      <div class="med-row ${m.taken ? 'is-taken' : ''}">
                        <button type="button" class="med-check-btn" data-action="${m.type === 'prn' ? 'noop' : 'toggle-med'}" ${keyAttr}>
                          <span class="check-circle">${ICONS.check}</span>
                          <div class="med-info">
                            <div class="med-name">
                              <span>${U().escapeHtml(m.label)}</span>
                              ${m.type === 'prn' ? `<span class="prn-badge">수시</span>` : ''}
                            </div>
                            <div class="med-time-sub tabular">${U().escapeHtml(subText)}</div>
                          </div>
                        </button>
                        ${
                          m.type === 'prn'
                            ? `<button type="button" class="icon-btn" data-action="delete-prn" data-id="${U().escapeHtml(m.logId)}" aria-label="삭제">${ICONS.trash}</button>`
                            : `<span class="med-status-tag ${m.taken ? 'done' : 'pending'}">${m.taken ? '복용 완료' : '미복용'}</span>`
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>`
        }
      </section>

      <!-- 2. Diet Card (Food Name + Time Only) -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon diet">${ICONS.diet}</span>
            <div>
              <div class="card-title">식단</div>
              <div class="card-meta tabular">${dayData.meals.length > 0 ? `${dayData.meals.length}회 기록됨` : '먹은 음식과 시간을 기록해요'}</div>
            </div>
          </div>
          <button type="button" class="card-add-btn" data-action="open-add" data-tab="meal">${ICONS.plus} 기록</button>
        </div>
        ${
          dayData.meals.length === 0
            ? `<div class="empty-state">아직 기록된 식단이 없습니다</div>`
            : `<div class="meal-list">
                ${dayData.meals
                  .map(
                    (meal) => `
                  <div class="entry-row">
                    <div class="entry-main">
                      <span class="meal-time-pill tabular">${U().escapeHtml(meal.eatenTime)}</span>
                      <div class="entry-text-wrap">
                        <div class="entry-title">${U().escapeHtml(meal.foodName)}</div>
                        <div class="entry-sub">${U().escapeHtml(meal.mealType || U().inferMealType(meal.eatenTime))}</div>
                      </div>
                    </div>
                    <div class="entry-actions">
                      <button type="button" class="icon-btn" data-action="edit-meal" data-id="${U().escapeHtml(meal.id)}" aria-label="식단 수정">${ICONS.edit}</button>
                      <button type="button" class="icon-btn" data-action="delete-meal" data-id="${U().escapeHtml(meal.id)}" aria-label="식단 삭제">${ICONS.trash}</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>`
        }
      </section>

      <!-- 3. Exercise Card -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon ex">${ICONS.ex}</span>
            <div>
              <div class="card-title">운동</div>
              <div class="card-meta tabular">${totalExMin > 0 ? `총 ${U().formatDuration(totalExMin)}${totalExKm > 0 ? ` · ${totalExKm}km` : ''}` : '오늘의 움직임을 남겨보세요'}</div>
            </div>
          </div>
          <button type="button" class="card-add-btn" data-action="open-add" data-tab="exercise">${ICONS.plus} 기록</button>
        </div>
        ${
          dayData.exercises.length === 0
            ? `<div class="empty-state">아직 기록된 운동이 없습니다</div>`
            : `<div class="meal-list">
                ${dayData.exercises
                  .map(
                    (ex) => `
                  <div class="entry-row">
                    <div class="entry-main">
                      <span class="ex-duration-pill tabular">${ex.durationMin}분</span>
                      <div class="entry-text-wrap">
                        <div class="entry-title">${U().escapeHtml(ex.name)}</div>
                        <div class="entry-sub tabular">${ex.distanceKm ? `${ex.distanceKm}km · ` : ''}${U().getIntensityLabel(ex.intensity)}${ex.memo ? ` · ${U().escapeHtml(ex.memo)}` : ''}</div>
                      </div>
                    </div>
                    <div class="entry-actions">
                      <button type="button" class="icon-btn" data-action="edit-ex" data-id="${U().escapeHtml(ex.id)}" aria-label="운동 수정">${ICONS.edit}</button>
                      <button type="button" class="icon-btn" data-action="delete-ex" data-id="${U().escapeHtml(ex.id)}" aria-label="운동 삭제">${ICONS.trash}</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>`
        }
      </section>

      <!-- 4. Sleep Card -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon sleep">${ICONS.sleep}</span>
            <div>
              <div class="card-title">수면</div>
              <div class="card-meta">기상 날짜 기준 기록</div>
            </div>
          </div>
          <button type="button" class="card-add-btn" data-action="open-add" data-tab="sleep">${dayData.sleep ? '수정' : `${ICONS.plus} 기록`}</button>
        </div>
        ${
          !dayData.sleep
            ? `<div class="empty-state">어젯밤 수면 시간을 기록해 보세요</div>`
            : `
              <div class="sleep-display">
                <div>
                  <div class="sleep-duration-big tabular">${U().formatDuration(dayData.sleep.durationMin)}</div>
                  <div class="sleep-range tabular">${U().escapeHtml(dayData.sleep.bedTime)} 취침 → ${U().escapeHtml(dayData.sleep.wakeTime)} 기상</div>
                </div>
                <span class="sleep-quality-pill">${U().getSleepQualityLabel(dayData.sleep.quality)} · ${dayData.sleep.quality}/5</span>
              </div>
              ${dayData.sleep.memo ? `<div class="sleep-memo">${U().escapeHtml(dayData.sleep.memo)}</div>` : ''}
            `
        }
      </section>

      <!-- 4.5 Period Card (Simple 1-Tap Date Toggle) -->
      <section class="card">
        <div class="card-header" style="${!dayData.period && !periodNextHint ? 'margin-bottom:0;' : ''}">
          <div class="card-title-group">
            <span class="domain-icon period">${ICONS.period}</span>
            <div>
              <div class="card-title">생리</div>
              <div class="card-meta tabular">${
                dayData.period
                  ? `생리 중${periodDayNum ? ` · ${periodDayNum}일차` : ''}`
                  : cycleStats.avgCycleDays
                  ? `평균 주기 ${cycleStats.avgCycleDays}일${cycleStats.isEstimatedDefault ? ' (기본)' : ''}`
                  : '생리 날짜만 간편하게 체크해요'
              }</div>
            </div>
          </div>
          <button type="button" class="period-toggle-btn ${dayData.period ? 'active' : ''}" data-action="toggle-period" data-date="${dateKey}">
            ${dayData.period ? `${ICONS.check} 생리 중` : '생리 체크'}
          </button>
        </div>
        ${
          dayData.period
            ? `
              <div class="period-display">
                <div class="period-title-main tabular">생리 ${periodDayNum ? `${periodDayNum}일차` : '기록됨'}</div>
                <span class="period-sub-text" style="margin-top:0;">다시 누르면 해제됩니다</span>
              </div>
            `
            : periodNextHint
            ? `
              <div class="period-cycle-hint">
                <span class="tabular">${U().escapeHtml(periodNextHint)}</span>
              </div>
            `
            : ''
        }
      </section>

      <!-- 4.6 Reading Card -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon read">${ICONS.read}</span>
            <div>
              <div class="card-title">독서</div>
              <div class="card-meta tabular">${totalReadMin > 0 ? `총 ${U().formatDuration(totalReadMin)}` : '오늘 읽은 시간을 기록해요'}</div>
            </div>
          </div>
          <button type="button" class="card-add-btn" data-action="open-add" data-tab="reading">${ICONS.plus} 기록</button>
        </div>
        ${
          !dayData.readings || dayData.readings.length === 0
            ? `<div class="empty-state">아직 기록된 독서 시간이 없습니다</div>`
            : `<div class="meal-list">
                ${dayData.readings
                  .map(
                    (rd) => `
                  <div class="entry-row">
                    <div class="entry-main">
                      <span class="read-duration-pill tabular">${rd.durationMin}분</span>
                      <div class="entry-text-wrap">
                        <div class="entry-title">${U().escapeHtml(rd.bookTitle || '독서')}</div>
                      </div>
                    </div>
                    <div class="entry-actions">
                      <button type="button" class="icon-btn" data-action="edit-read" data-id="${U().escapeHtml(rd.id)}" aria-label="독서 수정">${ICONS.edit}</button>
                      <button type="button" class="icon-btn" data-action="delete-read" data-id="${U().escapeHtml(rd.id)}" aria-label="독서 삭제">${ICONS.trash}</button>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>`
        }
      </section>

      <!-- 5. Daily Health Evaluation (Hyperlipidemia & Diabetes) -->
      ${buildEvalCardHtml(evaluation, state.evalFilter)}

      <!-- Daily One-Line Memo -->
      <section class="card">
        <div class="card-header" style="margin-bottom: 10px;">
          <div class="card-title">하루 메모</div>
          <span class="card-meta" id="memoSavedHint">자동 저장</span>
        </div>
        <textarea id="dailyMemoInput" class="memo-input" rows="2" placeholder="오늘 컨디션이나 특이사항을 간단히 남겨보세요...">${U().escapeHtml(dayData.dailyLog.memo || '')}</textarea>
      </section>
    `;

    // Bind daily memo auto-save
    const memoEl = document.getElementById('dailyMemoInput');
    if (memoEl) {
      let saveTimer = null;
      const persistMemo = async () => {
        await DB().saveDailyMemo(dateKey, memoEl.value);
        const hint = document.getElementById('memoSavedHint');
        if (hint) hint.textContent = '저장됨';
      };
      memoEl.addEventListener('input', () => {
        const hint = document.getElementById('memoSavedHint');
        if (hint) hint.textContent = '입력 중...';
        clearTimeout(saveTimer);
        saveTimer = setTimeout(persistMemo, 600);
      });
      memoEl.addEventListener('blur', persistMemo);
    }
  }

  /* ==================== CALENDAR & STATS VIEW ==================== */
  async function renderCalendarView(container) {
    container.innerHTML = `
      <div class="seg-tabs cols-2" style="margin-bottom: 2px;">
        <button type="button" class="seg-btn ${state.calSubTab === 'month' ? 'active' : ''}" data-action="set-cal-sub" data-sub="month">월간 캘린더</button>
        <button type="button" class="seg-btn ${state.calSubTab === 'stats' ? 'active' : ''}" data-action="set-cal-sub" data-sub="stats">통계 리포트</button>
      </div>
      <div id="calSubContent" style="display:flex; flex-direction:column; gap:14px;"></div>
    `;

    const sub = document.getElementById('calSubContent');
    if (state.calSubTab === 'month') {
      await renderMonthlyCalendar(sub);
    } else {
      await renderStatsReport(sub);
    }
  }

  async function renderMonthlyCalendar(container) {
    const grid = U().getMonthGrid(state.calYear, state.calMonth);
    const startKey = grid[0].dateKey;
    const endKey = grid[grid.length - 1].dateKey;
    const [rangeData, allPeriods] = await Promise.all([
      DB().getAllRangeData(startKey, endKey),
      DB().getAllPeriods(),
    ]);
    const cycleStats = DB().computeCycleStats(allPeriods);

    const hasMed = new Set(rangeData.medLogs.filter((m) => m.taken).map((m) => m.dateKey));
    const hasDiet = new Set(rangeData.meals.map((m) => m.dateKey));
    const hasEx = new Set(rangeData.exercises.map((e) => e.dateKey));
    const hasSleep = new Set(rangeData.sleeps.map((s) => s.dateKey));
    const hasPeriod = new Set(rangeData.periods.map((p) => p.dateKey));
    const hasRead = new Set((rangeData.readings || []).map((r) => r.dateKey));
    const predictedSet = cycleStats.predictedDates || new Set();

    const todayKey = U().getTodayKey();
    const selKey = state.calSelectedDate || todayKey;
    const [selDay, settings] = await Promise.all([DB().getDayData(selKey), DB().getSettings()]);
    const selEval = Eval().evaluateDay(selDay, settings);

    const medDone = selDay.medItems.filter((m) => m.taken).length;
    const mealSummary =
      selDay.meals.length > 0
        ? selDay.meals.map((m) => `${m.eatenTime} ${m.foodName}`).join(', ')
        : '기록 없음';
    const exSummary =
      selDay.exercises.length > 0
        ? selDay.exercises
            .map((e) => `${e.name} ${e.durationMin}분${e.distanceKm ? ` (${e.distanceKm}km)` : ''}`)
            .join(', ')
        : '기록 없음';
    const sleepSummary = selDay.sleep
      ? `${U().formatDuration(selDay.sleep.durationMin)} (${selDay.sleep.bedTime}→${selDay.sleep.wakeTime} · ${U().getSleepQualityLabel(selDay.sleep.quality)})`
      : '기록 없음';
    const readSummary =
      selDay.readings && selDay.readings.length > 0
        ? selDay.readings
            .map((r) => (r.bookTitle ? `${r.bookTitle} ${r.durationMin}분` : `${r.durationMin}분`))
            .join(', ')
        : '';

    container.innerHTML = `
      <section class="card">
        <div class="cal-header">
          <button type="button" class="icon-btn" data-action="cal-prev-month" aria-label="이전 달">${ICONS.left}</button>
          <div class="cal-title tabular">${U().formatMonthTitle(state.calYear, state.calMonth)}</div>
          <button type="button" class="icon-btn" data-action="cal-next-month" aria-label="다음 달">${ICONS.right}</button>
        </div>

        <div class="cal-weekdays">
          <span>일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span>토</span>
        </div>

        <div class="cal-grid">
          ${grid
            .map((cell) => {
              const isPeriodDay = hasPeriod.has(cell.dateKey);
              const isPredictedDay = predictedSet.has(cell.dateKey);
              const dots = [
                hasMed.has(cell.dateKey) ? `<span class="cal-dot med"></span>` : '',
                hasDiet.has(cell.dateKey) ? `<span class="cal-dot diet"></span>` : '',
                hasEx.has(cell.dateKey) ? `<span class="cal-dot ex"></span>` : '',
                hasSleep.has(cell.dateKey) ? `<span class="cal-dot sleep"></span>` : '',
                hasRead.has(cell.dateKey) ? `<span class="cal-dot read"></span>` : '',
                isPeriodDay ? `<span class="cal-dot period"></span>` : '',
              ].join('');
              return `
                <button type="button" class="cal-cell ${cell.inMonth ? '' : 'out-month'} ${isPeriodDay ? 'is-period' : ''} ${isPredictedDay ? 'is-predicted' : ''} ${cell.dateKey === selKey ? 'is-selected' : ''} ${cell.dateKey === todayKey ? 'is-today' : ''}" data-action="cal-select-day" data-date="${cell.dateKey}">
                  <span class="cal-day-num tabular">${cell.dayNum}</span>
                  <span class="cal-dots">${dots}</span>
                </button>
              `;
            })
            .join('')}
        </div>

        <div class="cal-legend" style="flex-wrap:wrap; row-gap:6px;">
          <span class="legend-item"><span class="cal-dot med"></span>약복용</span>
          <span class="legend-item"><span class="cal-dot diet"></span>식단</span>
          <span class="legend-item"><span class="cal-dot ex"></span>운동</span>
          <span class="legend-item"><span class="cal-dot sleep"></span>수면</span>
          <span class="legend-item"><span class="cal-dot read"></span>독서</span>
          <span class="legend-item"><span class="cal-dot period"></span>생리</span>
          ${cycleStats.nextPredictedStart ? `<span class="legend-item"><span class="cal-dot-predicted"></span>예정</span>` : ''}
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-title tabular">${U().formatKoreanDate(selKey)}</div>
            <div class="card-meta">${selEval.hasData ? `하루 평가 ${selEval.overallScore}점 (고지혈증 ${selEval.lipidScore} · 당뇨 ${selEval.diabetesScore})` : '선택한 날짜 요약'}</div>
          </div>
          <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
            <button type="button" class="period-toggle-btn ${selDay.period ? 'active' : ''}" data-action="toggle-period" data-date="${selKey}">${selDay.period ? '생리 해제' : '생리 체크'}</button>
            <button type="button" class="card-add-btn" data-action="jump-to-day" data-date="${selKey}">상세·수정</button>
          </div>
        </div>
        <div class="day-preview-list">
          <div class="day-preview-row">
            <span class="day-preview-tag med">약복용</span>
            <span class="tabular">${medDone} / ${selDay.medItems.length} 완료</span>
          </div>
          <div class="day-preview-row">
            <span class="day-preview-tag diet">식단</span>
            <span>${U().escapeHtml(mealSummary)}</span>
          </div>
          <div class="day-preview-row">
            <span class="day-preview-tag ex">운동</span>
            <span>${U().escapeHtml(exSummary)}</span>
          </div>
          <div class="day-preview-row">
            <span class="day-preview-tag sleep">수면</span>
            <span class="tabular">${U().escapeHtml(sleepSummary)}</span>
          </div>
          ${
            readSummary
              ? `
            <div class="day-preview-row">
              <span class="day-preview-tag read">독서</span>
              <span>${U().escapeHtml(readSummary)}</span>
            </div>
          `
              : ''
          }
          ${
            selDay.period
              ? `
            <div class="day-preview-row">
              <span class="day-preview-tag period">생리</span>
              <span>생리 중</span>
            </div>
          `
              : ''
          }
        </div>
      </section>
    `;
  }

  async function renderStatsReport(container) {
    const N = state.statsRangeDays;
    const todayKey = U().getTodayKey();
    const startKey = U().addDays(todayKey, -(N - 1));
    const [rangeData, settings, allPeriods] = await Promise.all([
      DB().getAllRangeData(startKey, todayKey),
      DB().getSettings(),
      DB().getAllPeriods(),
    ]);
    const cycleStats = DB().computeCycleStats(allPeriods);

    const dateKeys = [];
    for (let i = 0; i < N; i++) {
      dateKeys.push(U().addDays(startKey, i));
    }

    // Sleep metrics
    const sleepByDate = new Map(rangeData.sleeps.map((s) => [s.dateKey, s]));
    const sleepDays = dateKeys.map((dk) => {
      const d = U().parseDateKey(dk);
      const s = sleepByDate.get(dk);
      return {
        dateKey: dk,
        label: N <= 7 ? `${d.getDate()}(${U().WEEKDAYS_KO[d.getDay()]})` : `${d.getMonth() + 1}/${d.getDate()}`,
        durationMin: s ? s.durationMin : null,
      };
    });
    const recordedSleeps = rangeData.sleeps.filter((s) => s.durationMin > 0);
    const avgSleepMin =
      recordedSleeps.length > 0
        ? Math.round(recordedSleeps.reduce((a, b) => a + b.durationMin, 0) / recordedSleeps.length)
        : 0;

    // Exercise metrics
    const exMinByDate = new Map();
    rangeData.exercises.forEach((e) => {
      exMinByDate.set(e.dateKey, (exMinByDate.get(e.dateKey) || 0) + (Number(e.durationMin) || 0));
    });
    const exDays = dateKeys.map((dk) => {
      const d = U().parseDateKey(dk);
      return {
        dateKey: dk,
        label: N <= 7 ? `${d.getDate()}(${U().WEEKDAYS_KO[d.getDay()]})` : `${d.getMonth() + 1}/${d.getDate()}`,
        totalMin: exMinByDate.get(dk) || 0,
      };
    });
    const totalExMin = rangeData.exercises.reduce((a, b) => a + (Number(b.durationMin) || 0), 0);
    const totalExKm =
      Math.round(rangeData.exercises.reduce((a, b) => a + (Number(b.distanceKm) || 0), 0) * 100) /
      100;
    const activeExDays = Array.from(exMinByDate.values()).filter((v) => v > 0).length;

    // Reading metrics
    const readMinByDate = new Map();
    (rangeData.readings || []).forEach((r) => {
      readMinByDate.set(
        r.dateKey,
        (readMinByDate.get(r.dateKey) || 0) + (Number(r.durationMin) || 0)
      );
    });
    const readDays = dateKeys.map((dk) => {
      const d = U().parseDateKey(dk);
      return {
        dateKey: dk,
        label: N <= 7 ? `${d.getDate()}(${U().WEEKDAYS_KO[d.getDay()]})` : `${d.getMonth() + 1}/${d.getDate()}`,
        totalMin: readMinByDate.get(dk) || 0,
      };
    });
    const totalReadMin = (rangeData.readings || []).reduce(
      (a, b) => a + (Number(b.durationMin) || 0),
      0
    );
    const activeReadDays = Array.from(readMinByDate.values()).filter((v) => v > 0).length;

    // Medication compliance per active schedule
    const activeSchedules = rangeData.schedules.filter((s) => s.enabled);
    const totalPossibleMeds = activeSchedules.length * N;
    const schedCompliance = activeSchedules.map((sched) => {
      const takenDays = new Set(
        rangeData.medLogs
          .filter((l) => l.scheduleId === sched.id && l.taken)
          .map((l) => l.dateKey)
      ).size;
      const pct = N > 0 ? Math.round((takenDays / N) * 100) : 0;
      return { sched, takenDays, pct };
    });
    const totalTakenScheduled = schedCompliance.reduce((a, b) => a + b.takenDays, 0);
    const overallMedPct =
      totalPossibleMeds > 0 ? Math.round((totalTakenScheduled / totalPossibleMeds) * 100) : 0;

    // Meal timing window
    const mealsByDate = new Map();
    rangeData.meals.forEach((m) => {
      if (!mealsByDate.has(m.dateKey)) mealsByDate.set(m.dateKey, []);
      mealsByDate.get(m.dateKey).push(U().timeToMinutes(m.eatenTime));
    });
    const firstMeals = [];
    const lastMeals = [];
    mealsByDate.forEach((times) => {
      if (times.length > 0) {
        firstMeals.push(Math.min(...times));
        lastMeals.push(Math.max(...times));
      }
    });
    const avgFirstMin =
      firstMeals.length > 0 ? firstMeals.reduce((a, b) => a + b, 0) / firstMeals.length : null;
    const avgLastMin =
      lastMeals.length > 0 ? lastMeals.reduce((a, b) => a + b, 0) / lastMeals.length : null;
    const avgMealsPerDay =
      mealsByDate.size > 0 ? rangeData.meals.length / mealsByDate.size : 0;

    container.innerHTML = `
      <div class="seg-tabs cols-2" style="margin-bottom: 0;">
        <button type="button" class="seg-btn ${N === 7 ? 'active' : ''}" data-action="set-stats-range" data-days="7">최근 7일</button>
        <button type="button" class="seg-btn ${N === 30 ? 'active' : ''}" data-action="set-stats-range" data-days="30">최근 30일</button>
      </div>

      <!-- KPI Summary -->
      <div class="stats-kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">평균 수면</div>
          <div class="kpi-value tabular">${avgSleepMin > 0 ? U().formatDuration(avgSleepMin) : '-'}</div>
          <div class="kpi-sub tabular">${recordedSleeps.length}일 기록 · 목표 ${settings.targetSleepHours}h</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">약 복용률</div>
          <div class="kpi-value tabular">${overallMedPct}%</div>
          <div class="kpi-sub tabular">${totalTakenScheduled} / ${totalPossibleMeds}회 완료</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">총 운동</div>
          <div class="kpi-value tabular">${activeExDays}일 · ${totalExMin}분</div>
          <div class="kpi-sub tabular">${totalExKm > 0 ? `누적 ${totalExKm}km · ` : ''}주간 목표 ${settings.weeklyExerciseGoal}일</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">식단 기록</div>
          <div class="kpi-value tabular">${rangeData.meals.length}회</div>
          <div class="kpi-sub tabular">${mealsByDate.size}일간 일평균 ${avgMealsPerDay.toFixed(1)}회</div>
        </div>
      </div>

      <!-- Sleep Chart -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon sleep">${ICONS.sleep}</span>
            <div class="card-title">수면 시간 추이</div>
          </div>
          <span class="card-meta tabular">최근 ${N}일</span>
        </div>
        ${Charts().buildSleepChartSvg(sleepDays, settings.targetSleepHours)}
      </section>

      <!-- Exercise Chart -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon ex">${ICONS.ex}</span>
            <div class="card-title">일별 운동 시간</div>
          </div>
          <span class="card-meta tabular">총 ${totalExMin}분</span>
        </div>
        ${Charts().buildExerciseChartSvg(exDays)}
      </section>

      <!-- Reading Chart -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon read">${ICONS.read}</span>
            <div class="card-title">일별 독서 시간</div>
          </div>
          <span class="card-meta tabular">${activeReadDays}일 · 총 ${U().formatDuration(totalReadMin)}</span>
        </div>
        ${Charts().buildReadingChartSvg(readDays)}
      </section>

      <!-- Med Compliance -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon med">${ICONS.pill}</span>
            <div class="card-title">약복용 달성률</div>
          </div>
          <span class="card-meta tabular">최근 ${N}일</span>
        </div>
        ${
          schedCompliance.length === 0
            ? `<div class="chart-empty-inline">활성화된 약 스케줄이 없습니다</div>`
            : `<div class="compliance-list">
                ${schedCompliance
                  .map(
                    ({ sched, takenDays, pct }) => `
                  <div>
                    <div class="compliance-head">
                      <span><strong>${U().escapeHtml(sched.label)}</strong> <span style="color:var(--text-secondary)">(${U().formatTimeKorean(sched.targetTime)})</span></span>
                      <span class="tabular" style="font-weight:600; color:var(--color-med);">${pct}% (${takenDays}/${N}일)</span>
                    </div>
                    <div class="compliance-bar-bg">
                      <div class="compliance-bar-fill" style="width:${pct}%;"></div>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>`
        }
      </section>

      <!-- Meal Window -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon diet">${ICONS.diet}</span>
            <div class="card-title">식사 시간대 패턴</div>
          </div>
          <span class="card-meta">음식 섭취 시각 기준</span>
        </div>
        ${Charts().buildMealWindowHtml(avgFirstMin, avgLastMin, avgMealsPerDay)}
      </section>

      <!-- Period Cycle Summary -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon period">${ICONS.period}</span>
            <div class="card-title">생리 주기 요약</div>
          </div>
          <span class="card-meta tabular">${cycleStats.cycles.length > 0 ? `총 ${cycleStats.cycles.length}회 기록` : '전체 기간 기준'}</span>
        </div>
        ${
          cycleStats.cycles.length === 0
            ? `<div class="chart-empty-inline">기록된 생리 날짜가 아직 없습니다</div>`
            : `
              <div class="cycle-stats-grid">
                <div class="cycle-stat-box">
                  <div class="cycle-stat-label">평균 주기</div>
                  <div class="cycle-stat-val tabular">${cycleStats.avgCycleDays}일</div>
                </div>
                <div class="cycle-stat-box">
                  <div class="cycle-stat-label">평균 기간</div>
                  <div class="cycle-stat-val tabular">${cycleStats.avgDurationDays}일</div>
                </div>
                <div class="cycle-stat-box">
                  <div class="cycle-stat-label">다음 예정일</div>
                  <div class="cycle-stat-val tabular" style="color:var(--color-period);">${U().formatShortDate(cycleStats.nextPredictedStart).replace(/\s*\(.+\)/, '')}</div>
                </div>
              </div>
              <div class="cycle-history-list">
                ${cycleStats.cycles
                  .slice()
                  .reverse()
                  .slice(0, 5)
                  .map(
                    (c) => `
                  <div class="cycle-history-row tabular">
                    <span><strong>${c.startDate}</strong> ~ ${c.endDate}</span>
                    <span style="color:var(--text-secondary);">${c.durationDays}일간${c.cycleLength ? ` · 주기 ${c.cycleLength}일` : ''}</span>
                  </div>
                `
                  )
                  .join('')}
              </div>
            `
        }
      </section>
    `;
  }

  /* ==================== SETTINGS VIEW ==================== */
  async function renderSettingsView(container) {
    const [settings, schedules] = await Promise.all([DB().getSettings(), DB().getMedSchedules()]);
    const perm = Notif().getPermissionStatus();
    const permLabel =
      perm === 'granted'
        ? '허용됨'
        : perm === 'denied'
        ? '차단됨 (브라우저 설정에서 변경 필요)'
        : perm === 'unsupported'
        ? '이 브라우저는 미지원'
        : '권한 요청 필요';

    const syncSt = Sync().getStatus();
    const syncConnected = Sync().isConnected();
    const lastSyncLabel = syncSt.lastSyncedAt ? formatSyncClock(syncSt.lastSyncedAt) : '';

    container.innerHTML = `
      <!-- GitHub Private Gist Sync -->
      <section class="card">
        <div class="card-header" style="margin-bottom:12px;">
          <div class="card-title-group">
            <span class="domain-icon eval">${ICONS.cloud}</span>
            <div>
              <div class="card-title">GitHub 비공개 Gist 동기화</div>
              <div class="card-meta">핸드폰 ↔ PC 자동 연동</div>
            </div>
          </div>
          <span class="eval-grade-pill ${syncConnected ? (syncSt.state === 'error' ? 'caution' : 'great') : 'empty'}">
            ${syncConnected ? (syncSt.state === 'syncing' ? '동기화 중' : syncSt.state === 'error' ? '오류' : '연결됨') : '미연결'}
          </span>
        </div>

        ${
          syncConnected
            ? `
              <div class="sync-connected-box">
                <div class="sync-connected-top">
                  <div class="sync-user-row">
                    <span class="sync-dot" style="background:${syncSt.state === 'error' ? '#DC2626' : '#16A34A'};"></span>
                    <span>@${U().escapeHtml(syncSt.username || 'GitHub')} (비공개 Gist)</span>
                  </div>
                </div>
                <div class="sync-meta-sub tabular">
                  ${lastSyncLabel ? `마지막 동기화: ${lastSyncLabel} · 기록할 때마다 자동 저장됩니다` : '기록할 때마다 자동으로 동기화됩니다'}
                </div>
                ${syncSt.state === 'error' && syncSt.message ? `<div class="sync-error-msg">${U().escapeHtml(syncSt.message)}</div>` : ''}
              </div>
              <div class="btn-group-row" style="margin-top:8px;">
                <button type="button" class="btn-secondary" data-action="sync-now">지금 동기화</button>
                <button type="button" class="btn-danger-outline" style="height:40px;" data-action="disconnect-sync">연결 해제</button>
              </div>
            `
            : `
              <a class="sync-token-link" href="https://github.com/settings/tokens/new?scopes=gist&description=HaruLog%20Sync" target="_blank" rel="noopener noreferrer">
                GitHub 토큰 바로 만들기 (gist 권한 자동 체크) ↗
              </a>
              <div class="inline-add-row" style="margin-top:0;">
                <input type="password" id="githubTokenInput" class="form-input" placeholder="ghp_... 토큰 붙여넣기" autocomplete="off" />
                <button type="button" class="btn-secondary" data-action="connect-sync" style="background:var(--text-primary); color:#FFFFFF;">연결</button>
              </div>
              <div class="info-note">
                <strong>설정 방법 (최초 1회)</strong>
                <ol class="sync-guide-steps">
                  <li>위 링크를 눌러 GitHub 하단의 <strong>Generate token</strong>을 누르고 생성된 토큰을 복사합니다.</li>
                  <li>PC와 핸드폰 하루로그 설정에 <strong>같은 토큰</strong>을 붙여넣고 <strong>연결</strong>을 누르면 자동 연동됩니다.</li>
                </ol>
                <div style="margin-top:6px;">토큰은 이 기기 브라우저에만 보관되며 외부 서버나 백업 파일에 저장되지 않습니다.</div>
              </div>
            `
        }
      </section>

      <!-- Medication Schedule & Reminders -->
      <section class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="domain-icon med">${ICONS.bell}</span>
            <div>
              <div class="card-title">약복용 스케줄 및 알림</div>
              <div class="card-meta">기본 오전 8:00 · 저녁 8:00</div>
            </div>
          </div>
          <button type="button" class="card-add-btn" data-action="open-sched-modal">${ICONS.plus} 추가</button>
        </div>

        <div class="settings-row" style="padding-top:0; margin-bottom:12px;">
          <div>
            <div class="settings-label">브라우저 정시 알림</div>
            <div class="settings-desc">권한 상태: ${permLabel}</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="toggleNotifEnabled" ${settings.notificationsEnabled ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>

        <div>
          ${schedules
            .map(
              (s) => `
            <div class="sched-item">
              <div>
                <div style="font-size:14px; font-weight:600;">${U().escapeHtml(s.label)}</div>
                <div class="tabular" style="font-size:12px; color:var(--text-secondary);">
                  매일 ${U().formatTimeKorean(s.targetTime)} · ${s.notifyEnabled ? '알림 켜짐' : '알림 꺼짐'}
                </div>
              </div>
              <div style="display:flex; align-items:center; gap:6px;">
                <button type="button" class="icon-btn" data-action="edit-sched" data-id="${U().escapeHtml(s.id)}" aria-label="스케줄 수정">${ICONS.edit}</button>
                <label class="switch" title="스케줄 활성화">
                  <input type="checkbox" data-action="toggle-sched-enabled" data-id="${U().escapeHtml(s.id)}" ${s.enabled ? 'checked' : ''} />
                  <span class="switch-slider"></span>
                </label>
              </div>
            </div>
          `
            )
            .join('')}
        </div>

        <div class="btn-group-row">
          <button type="button" class="btn-secondary" data-action="test-notif">${ICONS.bell} 알림 테스트</button>
          <button type="button" class="btn-secondary" data-action="download-ics">캘린더 알람(.ics) 저장</button>
        </div>

        <div class="info-note">
          로컬 웹앱은 브라우저가 열려 있는 동안 정시 알림과 상단 리마인드 배너를 띄워줍니다. 브라우저가 꺼져 있을 때도 휴대폰/PC 알람을 받으시려면 위 <strong>캘린더 알람(.ics)</strong> 파일을 저장해 기본 캘린더 앱에 추가해 주세요.
        </div>
      </section>

      <!-- Goals -->
      <section class="card">
        <div class="card-header" style="margin-bottom:10px;">
          <div class="card-title">나의 건강 목표</div>
        </div>
        <div class="form-row-2">
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="inputTargetSleep">목표 수면 시간 (시간)</label>
            <input type="number" id="inputTargetSleep" class="form-input tabular" min="4" max="12" step="0.5" value="${settings.targetSleepHours}" />
          </div>
          <div class="form-group" style="margin-bottom:0;">
            <label class="form-label" for="inputWeeklyEx">주간 운동 목표 (일)</label>
            <input type="number" id="inputWeeklyEx" class="form-input tabular" min="1" max="7" step="1" value="${settings.weeklyExerciseGoal}" />
          </div>
        </div>
      </section>

      <!-- Food & Exercise Presets -->
      <section class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div class="card-title">자주 쓰는 빠른 선택 항목</div>
        </div>
        <div class="form-group">
          <label class="form-label">자주 먹는 음식</label>
          <div class="preset-tags">
            ${(settings.foodPresets || [])
              .map(
                (p, idx) => `
              <span class="preset-tag">${U().escapeHtml(p)} <button type="button" data-action="del-food-preset" data-idx="${idx}" aria-label="삭제">&times;</button></span>
            `
              )
              .join('')}
          </div>
          <div class="inline-add-row">
            <input type="text" id="newFoodPreset" class="form-input" placeholder="예: 오트밀, 두유, 바나나" />
            <button type="button" class="btn-secondary" data-action="add-food-preset">추가</button>
          </div>
        </div>

        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">자주 하는 운동</label>
          <div class="preset-tags">
            ${(settings.exercisePresets || [])
              .map(
                (p, idx) => `
              <span class="preset-tag">${U().escapeHtml(p)} <button type="button" data-action="del-ex-preset" data-idx="${idx}" aria-label="삭제">&times;</button></span>
            `
              )
              .join('')}
          </div>
          <div class="inline-add-row">
            <input type="text" id="newExPreset" class="form-input" placeholder="예: 수영, 필라테스" />
            <button type="button" class="btn-secondary" data-action="add-ex-preset">추가</button>
          </div>
        </div>
      </section>

      <!-- Local Data Backup & Restore -->
      <section class="card">
        <div class="card-header" style="margin-bottom:8px;">
          <div>
            <div class="card-title">로컬 데이터 백업 및 복원</div>
            <div class="card-meta">모든 기록은 이 기기 브라우저에만 저장됩니다</div>
          </div>
        </div>
        <div class="btn-group-row">
          <button type="button" class="btn-secondary" data-action="copy-backup-text">백업 텍스트 복사</button>
          <button type="button" class="btn-secondary" data-action="open-text-restore">텍스트로 복원</button>
        </div>
        <div class="btn-group-row" style="margin-top:8px;">
          <button type="button" class="btn-secondary" data-action="export-json">JSON 파일 저장</button>
          <button type="button" class="btn-secondary" data-action="import-json">JSON 파일 복원</button>
          <button type="button" class="btn-danger-outline" data-action="clear-all">전체 초기화</button>
        </div>
        <div class="info-note">
          PC 기록을 핸드폰으로 옮길 때는 <strong>백업 텍스트 복사</strong> 후 카카오톡으로 보내고, 핸드폰에서 <strong>텍스트로 복원</strong>에 붙여넣는 방법이 가장 간편합니다.
        </div>
      </section>
    `;

    // Bind settings controls
    const toggleNotif = document.getElementById('toggleNotifEnabled');
    if (toggleNotif) {
      toggleNotif.addEventListener('change', async () => {
        if (toggleNotif.checked) {
          await Notif().requestPermission();
        }
        await DB().saveSettings({ notificationsEnabled: toggleNotif.checked });
        Notif().checkNow();
        showToast(toggleNotif.checked ? '약복용 알림을 켰습니다.' : '약복용 알림을 껐습니다.');
        render();
      });
    }

    const inputSleep = document.getElementById('inputTargetSleep');
    const inputEx = document.getElementById('inputWeeklyEx');
    if (inputSleep) {
      inputSleep.addEventListener('change', async () => {
        const val = Math.max(4, Math.min(12, parseFloat(inputSleep.value) || 7.5));
        await DB().saveSettings({ targetSleepHours: val });
        showToast('목표 수면 시간이 저장되었습니다.');
      });
    }
    if (inputEx) {
      inputEx.addEventListener('change', async () => {
        const val = Math.max(1, Math.min(7, parseInt(inputEx.value, 10) || 4));
        await DB().saveSettings({ weeklyExerciseGoal: val });
        showToast('주간 운동 목표가 저장되었습니다.');
      });
    }
  }

  /* ==================== REUSABLE 15-MIN TIME WHEEL PICKER ==================== */
  const WHEEL_HOURS_12 = Array.from({ length: 12 }, (_, i) => i + 1);
  const WHEEL_MINS_15 = [0, 15, 30, 45];

  function roundHMTo15(hm) {
    const [rawH24, rawMin] = (hm || U().getCurrentTimeHM()).split(':').map(Number);
    const roundedTotal =
      Math.round(((rawH24 || 0) * 60 + (Number.isFinite(rawMin) ? rawMin : 0)) / 15) * 15;
    const normTotal = ((roundedTotal % 1440) + 1440) % 1440;
    const h24 = Math.floor(normTotal / 60);
    const minute = normTotal % 60;
    return {
      hm: `${U().pad2(h24)}:${U().pad2(minute)}`,
      h24,
      h12: h24 % 12 === 0 ? 12 : h24 % 12,
      minute,
      period: h24 < 12 ? 'AM' : 'PM',
    };
  }

  function buildTimeWheelHtml({ inputId, label, hm, accentClass }) {
    const init = roundHMTo15(hm);
    const badgeCls = accentClass ? `time-wheel-preview tabular ${accentClass}` : 'time-wheel-preview tabular';
    return `
      <div class="form-group">
        <div class="time-label-row">
          <label class="form-label" style="margin-bottom:0;">${U().escapeHtml(label)}</label>
          <span id="${inputId}Preview" class="${badgeCls}">${U().formatTimeKorean(init.hm)}</span>
        </div>
        <div class="time-picker-box">
          <div class="seg-tabs cols-2 period-tabs" id="${inputId}Period" role="tablist" aria-label="${U().escapeHtml(label)} 오전 오후 선택">
            <button type="button" class="seg-btn ${init.period === 'AM' ? 'active' : ''}" data-period="AM">오전</button>
            <button type="button" class="seg-btn ${init.period === 'PM' ? 'active' : ''}" data-period="PM">오후</button>
          </div>
          <div class="wheel-picker">
            <div class="wheel-highlight"></div>
            <div class="wheel-fade-top"></div>
            <div class="wheel-fade-bottom"></div>
            <div class="wheel-col" id="${inputId}HourWheel" aria-label="${U().escapeHtml(label)} 시 선택">
              <div class="wheel-spacer"></div>
              ${WHEEL_HOURS_12.map(
                (h) =>
                  `<button type="button" class="wheel-item tabular ${h === init.h12 ? 'active' : ''}" data-val="${h}">${h}<span class="wheel-unit">시</span></button>`
              ).join('')}
              <div class="wheel-spacer"></div>
            </div>
            <div class="wheel-sep">:</div>
            <div class="wheel-col" id="${inputId}MinWheel" aria-label="${U().escapeHtml(label)} 분 선택 (15분 단위)">
              <div class="wheel-spacer"></div>
              ${WHEEL_MINS_15.map(
                (mm) =>
                  `<button type="button" class="wheel-item tabular ${mm === init.minute ? 'active' : ''}" data-val="${mm}">${U().pad2(mm)}<span class="wheel-unit">분</span></button>`
              ).join('')}
              <div class="wheel-spacer"></div>
            </div>
          </div>
        </div>
        <input type="hidden" id="${inputId}" value="${U().escapeHtml(init.hm)}" />
      </div>
    `;
  }

  function bindTimeWheel(panel, inputId, onChange) {
    const hiddenInput = panel.querySelector(`#${inputId}`);
    const hourWheel = panel.querySelector(`#${inputId}HourWheel`);
    const minWheel = panel.querySelector(`#${inputId}MinWheel`);
    const previewEl = panel.querySelector(`#${inputId}Preview`);
    const periodWrap = panel.querySelector(`#${inputId}Period`);
    if (!hiddenInput || !hourWheel || !minWheel || !periodWrap) return;

    const ITEM_H = 40;
    const init = roundHMTo15(hiddenInput.value);
    let curPeriod = init.period;
    let curH12 = init.h12;
    let curMin = init.minute;

    const sync = () => {
      let h24 = curH12 % 12;
      if (curPeriod === 'PM') h24 += 12;
      const hm = `${U().pad2(h24)}:${U().pad2(curMin)}`;
      hiddenInput.value = hm;
      if (previewEl) previewEl.textContent = U().formatTimeKorean(hm);
      if (typeof onChange === 'function') onChange(hm);
    };

    const bindCol = (col, initialIdx, onSelect) => {
      const items = Array.from(col.querySelectorAll('.wheel-item'));
      const maxIdx = items.length - 1;
      let activeIdx = Math.max(0, Math.min(maxIdx, initialIdx));

      const highlightIdx = (idx) => {
        if (idx === activeIdx && items[idx].classList.contains('active')) return;
        activeIdx = idx;
        items.forEach((el, i) => el.classList.toggle('active', i === idx));
        onSelect(Number(items[idx].dataset.val));
        sync();
      };

      requestAnimationFrame(() => {
        col.scrollTop = activeIdx * ITEM_H;
      });

      col.addEventListener(
        'scroll',
        () => {
          const idx = Math.max(0, Math.min(maxIdx, Math.round(col.scrollTop / ITEM_H)));
          highlightIdx(idx);
        },
        { passive: true }
      );

      items.forEach((btn, idx) => {
        btn.addEventListener('click', () => {
          col.scrollTo({ top: idx * ITEM_H, behavior: 'smooth' });
          highlightIdx(idx);
        });
      });

      col.addEventListener(
        'wheel',
        (e) => {
          if (e.deltaMode !== 0 || Math.abs(e.deltaY) >= 50) {
            e.preventDefault();
            const dir = e.deltaY > 0 ? 1 : -1;
            const nextIdx = Math.max(0, Math.min(maxIdx, activeIdx + dir));
            col.scrollTo({ top: nextIdx * ITEM_H, behavior: 'smooth' });
            highlightIdx(nextIdx);
          }
        },
        { passive: false }
      );
    };

    const initMinIdx = Math.max(0, WHEEL_MINS_15.indexOf(curMin));
    bindCol(hourWheel, curH12 - 1, (val) => {
      curH12 = val;
    });
    bindCol(minWheel, initMinIdx, (val) => {
      curMin = val;
    });

    const periodBtns = periodWrap.querySelectorAll('[data-period]');
    periodBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        curPeriod = btn.dataset.period;
        periodBtns.forEach((b) => b.classList.toggle('active', b === btn));
        sync();
      });
    });
  }

  /* ==================== BOTTOM SHEET MODALS ==================== */
  function closeSheet() {
    const backdrop = document.getElementById('sheetBackdrop');
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
  }

  function openSheetHtml(html) {
    const backdrop = document.getElementById('sheetBackdrop');
    const panel = document.getElementById('sheetPanel');
    panel.innerHTML = `<div class="sheet-handle"></div>${html}`;
    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
  }

  async function openRecordSheet(tab, editRecord) {
    const dateKey = state.selectedDate;
    const isEdit = Boolean(editRecord);
    const activeTab = tab || 'meal';

    const [settings, recentFoods, recentBooks, dayData] = await Promise.all([
      DB().getSettings(),
      DB().getRecentFoodNames(12),
      DB().getRecentBookTitles(8),
      DB().getDayData(dateKey),
    ]);

    const tabBar = isEdit
      ? ''
      : `
      <div class="seg-tabs">
        <button type="button" class="seg-btn ${activeTab === 'meal' ? 'active' : ''}" data-sheet-tab="meal">식단</button>
        <button type="button" class="seg-btn ${activeTab === 'exercise' ? 'active' : ''}" data-sheet-tab="exercise">운동</button>
        <button type="button" class="seg-btn ${activeTab === 'sleep' ? 'active' : ''}" data-sheet-tab="sleep">수면</button>
        <button type="button" class="seg-btn ${activeTab === 'reading' ? 'active' : ''}" data-sheet-tab="reading">독서</button>
      </div>
    `;

    let titleText = isEdit ? '기록 수정' : `${U().formatShortDate(dateKey)} 기록`;
    let formHtml = '';

    if (activeTab === 'meal') {
      const m = editRecord || {
        foodName: '',
        eatenTime: U().getCurrentTimeHM(),
        mealType: U().inferMealType(U().getCurrentTimeHM()),
      };
      const initTime = roundHMTo15(m.eatenTime);
      const mealTypes = ['아침', '점심', '저녁', '간식'];
      const initMealType = editRecord ? m.mealType : U().inferMealType(initTime.hm);

      formHtml = `
        <form id="recordForm" data-form-type="meal">
          <div class="form-group">
            <label class="form-label" for="mealFood">먹은 음식</label>
            <input type="text" id="mealFood" class="form-input" required placeholder="예: 그릭요거트, 바나나, 아메리카노" value="${U().escapeHtml(m.foodName)}" autocomplete="off" />
            <div class="chip-wrap">
              ${recentFoods
                .map((f) => `<button type="button" class="chip" data-pick-food="${U().escapeHtml(f)}">${U().escapeHtml(f)}</button>`)
                .join('')}
            </div>
          </div>

          ${buildTimeWheelHtml({ inputId: 'mealTime', label: '먹은 시간', hm: initTime.hm })}

          <div class="form-group">
            <label class="form-label">구분</label>
            <div class="chip-wrap" style="margin-top:2px;">
              ${mealTypes
                .map(
                  (mt) =>
                    `<button type="button" class="chip ${initMealType === mt ? 'active' : ''}" data-meal-type="${mt}">${mt}</button>`
                )
                .join('')}
            </div>
            <input type="hidden" id="mealTypeVal" value="${U().escapeHtml(initMealType)}" />
          </div>

          <div class="sheet-footer-row">
            ${isEdit ? `<button type="button" class="btn-danger-outline" id="btnSheetDelete">삭제</button>` : ''}
            <button type="submit" class="btn-primary">${isEdit ? '수정 완료' : '식단 저장'}</button>
          </div>
        </form>
      `;
    } else if (activeTab === 'exercise') {
      const ex = editRecord || { name: '', durationMin: 30, distanceKm: null, intensity: 'medium', memo: '' };
      const presets = settings.exercisePresets || [];
      const quickMins = [15, 30, 45, 60];
      const quickKms = [1, 2, 3, 5, 10];
      const showDist = isDistanceExercise(ex.name) || Boolean(ex.distanceKm);
      const intensities = [
        { k: 'low', l: '가볍게' },
        { k: 'medium', l: '보통' },
        { k: 'high', l: '힘들게' },
      ];
      formHtml = `
        <form id="recordForm" data-form-type="exercise">
          <div class="form-group">
            <label class="form-label" for="exName">운동 종류</label>
            <input type="text" id="exName" class="form-input" required placeholder="예: 걷기, 달리기, 근력 운동" value="${U().escapeHtml(ex.name)}" autocomplete="off" />
            <div class="chip-wrap">
              ${presets
                .map((p) => `<button type="button" class="chip ${ex.name === p ? 'active' : ''}" data-pick-ex="${U().escapeHtml(p)}">${U().escapeHtml(p)}</button>`)
                .join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="exMin">운동 시간 (분)</label>
            <input type="number" id="exMin" class="form-input tabular" min="1" max="600" required value="${ex.durationMin}" />
            <div class="chip-wrap">
              ${quickMins
                .map((q) => `<button type="button" class="chip tabular ${Number(ex.durationMin) === q ? 'active' : ''}" data-pick-min="${q}">${q}분</button>`)
                .join('')}
            </div>
          </div>
          <div class="form-group" id="exDistGroup" ${showDist ? '' : 'hidden'}>
            <label class="form-label" for="exDist">거리 (km · 선택)</label>
            <input type="number" id="exDist" class="form-input tabular" min="0.1" max="200" step="0.1" inputmode="decimal" placeholder="예: 3.5" value="${ex.distanceKm != null ? ex.distanceKm : ''}" />
            <div class="chip-wrap">
              ${quickKms
                .map((km) => `<button type="button" class="chip tabular ${Number(ex.distanceKm) === km ? 'active' : ''}" data-pick-km="${km}">${km}km</button>`)
                .join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">강도</label>
            <div class="chip-wrap" style="margin-top:2px;">
              ${intensities
                .map(
                  (it) =>
                    `<button type="button" class="chip ${ex.intensity === it.k ? 'active' : ''}" data-pick-intensity="${it.k}">${it.l}</button>`
                )
                .join('')}
            </div>
            <input type="hidden" id="exIntensityVal" value="${U().escapeHtml(ex.intensity)}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="exMemo">메모 (선택)</label>
            <input type="text" id="exMemo" class="form-input" placeholder="예: 공원 산책, 하체 루틴" value="${U().escapeHtml(ex.memo || '')}" />
          </div>
          <div class="sheet-footer-row">
            ${isEdit ? `<button type="button" class="btn-danger-outline" id="btnSheetDelete">삭제</button>` : ''}
            <button type="submit" class="btn-primary">${isEdit ? '수정 완료' : '운동 저장'}</button>
          </div>
        </form>
      `;
    } else if (activeTab === 'sleep') {
      const s = editRecord || dayData.sleep || { bedTime: '23:30', wakeTime: '07:00', quality: 4, memo: '' };
      const hasExistingSleep = Boolean(dayData.sleep);
      const initBed = roundHMTo15(s.bedTime);
      const initWake = roundHMTo15(s.wakeTime);
      const dur = U().calcSleepDurationMin(initBed.hm, initWake.hm);
      const qualities = [
        { v: 1, l: '매우 피곤' },
        { v: 2, l: '피곤' },
        { v: 3, l: '보통' },
        { v: 4, l: '개운함' },
        { v: 5, l: '꿀잠' },
      ];
      formHtml = `
        <form id="recordForm" data-form-type="sleep">
          <div class="sleep-preview-box">
            <span>계산된 총 수면 시간</span>
            <strong id="sleepCalcPreview" class="tabular">${U().formatDuration(dur)}</strong>
          </div>
          ${buildTimeWheelHtml({ inputId: 'sleepBed', label: '취침 시각', hm: initBed.hm, accentClass: 'sleep' })}
          ${buildTimeWheelHtml({ inputId: 'sleepWake', label: '기상 시각', hm: initWake.hm, accentClass: 'sleep' })}
          <div class="form-group">
            <label class="form-label">수면 컨디션</label>
            <div class="quality-grid">
              ${qualities
                .map(
                  (q) => `
                <button type="button" class="quality-btn ${Number(s.quality) === q.v ? 'active' : ''}" data-pick-quality="${q.v}">
                  <span class="q-num tabular">${q.v}</span>
                  <span>${q.l}</span>
                </button>
              `
                )
                .join('')}
            </div>
            <input type="hidden" id="sleepQualityVal" value="${s.quality}" />
          </div>
          <div class="form-group">
            <label class="form-label" for="sleepMemo">메모 (선택)</label>
            <input type="text" id="sleepMemo" class="form-input" placeholder="예: 중간에 한 번 깸, 푹 잠" value="${U().escapeHtml(s.memo || '')}" />
          </div>
          <div class="sheet-footer-row">
            ${hasExistingSleep ? `<button type="button" class="btn-danger-outline" id="btnSheetDelete">삭제</button>` : ''}
            <button type="submit" class="btn-primary">수면 저장</button>
          </div>
        </form>
      `;
    } else if (activeTab === 'reading') {
      const rd = editRecord || { durationMin: 30, bookTitle: '' };
      const quickReadMins = [10, 20, 30, 45, 60];
      formHtml = `
        <form id="recordForm" data-form-type="reading">
          <div class="form-group">
            <label class="form-label" for="readMin">독서 시간 (분)</label>
            <input type="number" id="readMin" class="form-input tabular" min="1" max="600" required value="${rd.durationMin}" />
            <div class="chip-wrap">
              ${quickReadMins
                .map(
                  (q) =>
                    `<button type="button" class="chip tabular ${Number(rd.durationMin) === q ? 'active' : ''}" data-pick-read-min="${q}">${q}분</button>`
                )
                .join('')}
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="readBook">책 제목 (선택)</label>
            <input type="text" id="readBook" class="form-input" placeholder="비워두고 시간만 기록해도 돼요" value="${U().escapeHtml(rd.bookTitle || '')}" autocomplete="off" />
            ${
              recentBooks.length > 0
                ? `<div class="chip-wrap">
                    ${recentBooks
                      .map(
                        (b) =>
                          `<button type="button" class="chip ${rd.bookTitle === b ? 'active' : ''}" data-pick-book="${U().escapeHtml(b)}">${U().escapeHtml(b)}</button>`
                      )
                      .join('')}
                  </div>`
                : ''
            }
          </div>
          <div class="sheet-footer-row">
            ${isEdit ? `<button type="button" class="btn-danger-outline" id="btnSheetDelete">삭제</button>` : ''}
            <button type="submit" class="btn-primary">${isEdit ? '수정 완료' : '독서 저장'}</button>
          </div>
        </form>
      `;
    }

    openSheetHtml(`
      <div class="sheet-header">
        <div class="sheet-title">${titleText}</div>
        <button type="button" class="icon-btn" id="btnCloseSheet" aria-label="닫기">${ICONS.close}</button>
      </div>
      ${tabBar}
      ${formHtml}
    `);

    const panel = document.getElementById('sheetPanel');
    panel.querySelector('#btnCloseSheet').addEventListener('click', closeSheet);

    panel.querySelectorAll('[data-sheet-tab]').forEach((btn) => {
      btn.addEventListener('click', () => openRecordSheet(btn.dataset.sheetTab, null));
    });

    // Meal helpers
    const mealFoodInput = panel.querySelector('#mealFood');
    const mealTimeInput = panel.querySelector('#mealTime');
    const mealTypeHidden = panel.querySelector('#mealTypeVal');
    if (mealFoodInput) {
      let mealTypeTouched = isEdit;
      setTimeout(() => mealFoodInput.focus(), 60);
      panel.querySelectorAll('[data-pick-food]').forEach((chip) => {
        chip.addEventListener('click', () => {
          const picked = chip.dataset.pickFood;
          const cur = mealFoodInput.value.trim();
          mealFoodInput.value = cur ? `${cur}, ${picked}` : picked;
          mealFoodInput.focus();
        });
      });
      panel.querySelectorAll('[data-meal-type]').forEach((chip) => {
        chip.addEventListener('click', () => {
          mealTypeTouched = true;
          mealTypeHidden.value = chip.dataset.mealType;
          panel.querySelectorAll('[data-meal-type]').forEach((c) => c.classList.toggle('active', c === chip));
        });
      });

      // AM/PM tab + 15-min Scroll-wheel time picker
      bindTimeWheel(panel, 'mealTime', (hm) => {
        if (!mealTypeTouched) {
          const inferred = U().inferMealType(hm);
          mealTypeHidden.value = inferred;
          panel
            .querySelectorAll('[data-meal-type]')
            .forEach((c) => c.classList.toggle('active', c.dataset.mealType === inferred));
        }
      });
    }

    // Exercise helpers
    const exNameInput = panel.querySelector('#exName');
    const exMinInput = panel.querySelector('#exMin');
    const exDistGroup = panel.querySelector('#exDistGroup');
    const exDistInput = panel.querySelector('#exDist');
    const exIntensityHidden = panel.querySelector('#exIntensityVal');
    if (exNameInput) {
      const updateDistVisibility = () => {
        if (!exDistGroup) return;
        const shouldShow = isDistanceExercise(exNameInput.value);
        exDistGroup.hidden = !shouldShow;
      };
      setTimeout(() => exNameInput.focus(), 60);
      exNameInput.addEventListener('input', updateDistVisibility);
      panel.querySelectorAll('[data-pick-ex]').forEach((chip) => {
        chip.addEventListener('click', () => {
          exNameInput.value = chip.dataset.pickEx;
          panel.querySelectorAll('[data-pick-ex]').forEach((c) => c.classList.toggle('active', c === chip));
          updateDistVisibility();
        });
      });
      panel.querySelectorAll('[data-pick-min]').forEach((chip) => {
        chip.addEventListener('click', () => {
          exMinInput.value = chip.dataset.pickMin;
          panel.querySelectorAll('[data-pick-min]').forEach((c) => c.classList.toggle('active', c === chip));
        });
      });
      if (exDistInput) {
        panel.querySelectorAll('[data-pick-km]').forEach((chip) => {
          chip.addEventListener('click', () => {
            exDistInput.value = chip.dataset.pickKm;
            panel.querySelectorAll('[data-pick-km]').forEach((c) => c.classList.toggle('active', c === chip));
          });
        });
      }
      panel.querySelectorAll('[data-pick-intensity]').forEach((chip) => {
        chip.addEventListener('click', () => {
          exIntensityHidden.value = chip.dataset.pickIntensity;
          panel.querySelectorAll('[data-pick-intensity]').forEach((c) => c.classList.toggle('active', c === chip));
        });
      });
    }

    // Sleep helpers
    const sleepBed = panel.querySelector('#sleepBed');
    const sleepWake = panel.querySelector('#sleepWake');
    const sleepPreview = panel.querySelector('#sleepCalcPreview');
    const sleepQualHidden = panel.querySelector('#sleepQualityVal');
    if (sleepBed && sleepWake) {
      const updateSleepCalc = () => {
        const mins = U().calcSleepDurationMin(sleepBed.value, sleepWake.value);
        sleepPreview.textContent = U().formatDuration(mins);
      };
      bindTimeWheel(panel, 'sleepBed', updateSleepCalc);
      bindTimeWheel(panel, 'sleepWake', updateSleepCalc);
      panel.querySelectorAll('[data-pick-quality]').forEach((btn) => {
        btn.addEventListener('click', () => {
          sleepQualHidden.value = btn.dataset.pickQuality;
          panel.querySelectorAll('[data-pick-quality]').forEach((b) => b.classList.toggle('active', b === btn));
        });
      });
    }

    // Reading helpers
    const readMinInput = panel.querySelector('#readMin');
    const readBookInput = panel.querySelector('#readBook');
    if (readMinInput) {
      panel.querySelectorAll('[data-pick-read-min]').forEach((chip) => {
        chip.addEventListener('click', () => {
          readMinInput.value = chip.dataset.pickReadMin;
          panel.querySelectorAll('[data-pick-read-min]').forEach((c) => c.classList.toggle('active', c === chip));
        });
      });
      if (readBookInput) {
        panel.querySelectorAll('[data-pick-book]').forEach((chip) => {
          chip.addEventListener('click', () => {
            readBookInput.value = chip.dataset.pickBook;
            panel.querySelectorAll('[data-pick-book]').forEach((c) => c.classList.toggle('active', c === chip));
          });
        });
      }
    }

    // Delete from edit sheet
    const delBtn = panel.querySelector('#btnSheetDelete');
    if (delBtn) {
      delBtn.addEventListener('click', async () => {
        if (activeTab === 'meal' && editRecord) {
          await DB().deleteMeal(editRecord.id);
          showToast('식단 기록을 삭제했습니다.');
        } else if (activeTab === 'exercise' && editRecord) {
          await DB().deleteExercise(editRecord.id);
          showToast('운동 기록을 삭제했습니다.');
        } else if (activeTab === 'sleep') {
          await DB().deleteSleep(dateKey);
          showToast('수면 기록을 삭제했습니다.');
        } else if (activeTab === 'reading' && editRecord) {
          await DB().deleteReading(editRecord.id);
          showToast('독서 기록을 삭제했습니다.');
        }
        closeSheet();
        render();
      });
    }

    // Submit form
    const form = panel.querySelector('#recordForm');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (activeTab === 'meal') {
        const foodName = mealFoodInput.value.trim();
        if (!foodName) return;
        await DB().saveMeal({
          id: editRecord ? editRecord.id : undefined,
          dateKey,
          foodName,
          eatenTime: mealTimeInput.value || U().getCurrentTimeHM(),
          mealType: mealTypeHidden.value || U().inferMealType(mealTimeInput.value),
          createdAt: editRecord ? editRecord.createdAt : undefined,
        });
        showToast(isEdit ? '식단을 수정했습니다.' : '식단을 기록했습니다.');
      } else if (activeTab === 'exercise') {
        const name = exNameInput.value.trim();
        if (!name) return;
        const distVal =
          exDistGroup && !exDistGroup.hidden && exDistInput ? exDistInput.value : '';
        await DB().saveExercise({
          id: editRecord ? editRecord.id : undefined,
          dateKey,
          name,
          durationMin: Number(exMinInput.value) || 30,
          distanceKm: distVal,
          intensity: exIntensityHidden.value || 'medium',
          memo: panel.querySelector('#exMemo').value.trim(),
          createdAt: editRecord ? editRecord.createdAt : undefined,
        });
        showToast(isEdit ? '운동 기록을 수정했습니다.' : '운동을 기록했습니다.');
      } else if (activeTab === 'sleep') {
        await DB().saveSleep({
          dateKey,
          bedTime: sleepBed.value,
          wakeTime: sleepWake.value,
          quality: Number(sleepQualHidden.value) || 3,
          memo: panel.querySelector('#sleepMemo').value.trim(),
        });
        showToast('수면 기록을 저장했습니다.');
      } else if (activeTab === 'reading') {
        await DB().saveReading({
          id: editRecord ? editRecord.id : undefined,
          dateKey,
          durationMin: Number(readMinInput.value) || 30,
          bookTitle: readBookInput ? readBookInput.value.trim() : '',
          createdAt: editRecord ? editRecord.createdAt : undefined,
        });
        showToast(isEdit ? '독서 기록을 수정했습니다.' : '독서 시간을 기록했습니다.');
      }
      closeSheet();
      render();
    });
  }

  async function openScheduleModal(existingSched) {
    const isEdit = Boolean(existingSched);
    const s = existingSched || { label: '', targetTime: '12:00', enabled: true, notifyEnabled: true };

    openSheetHtml(`
      <div class="sheet-header">
        <div class="sheet-title">${isEdit ? '약 스케줄 수정' : '약 스케줄 추가'}</div>
        <button type="button" class="icon-btn" id="btnCloseSheet" aria-label="닫기">${ICONS.close}</button>
      </div>
      <form id="schedForm">
        <div class="form-group">
          <label class="form-label" for="schedLabel">약 이름 / 시간대 라벨</label>
          <input type="text" id="schedLabel" class="form-input" required placeholder="예: 아침 약, 점심 비타민, 저녁 약" value="${U().escapeHtml(s.label)}" />
        </div>
        <div class="form-group">
          <label class="form-label" for="schedTime">복용 예정 시각</label>
          <input type="time" id="schedTime" class="form-input tabular" required value="${U().escapeHtml(s.targetTime)}" />
        </div>
        <div class="settings-row" style="border:none; padding:6px 0 12px;">
          <div>
            <div class="settings-label">이 시간에 알림 받기</div>
            <div class="settings-desc">미복용 시 정시 알림 및 배너 표시</div>
          </div>
          <label class="switch">
            <input type="checkbox" id="schedNotify" ${s.notifyEnabled ? 'checked' : ''} />
            <span class="switch-slider"></span>
          </label>
        </div>
        <div class="sheet-footer-row">
          ${isEdit ? `<button type="button" class="btn-danger-outline" id="btnDelSched">삭제</button>` : ''}
          <button type="submit" class="btn-primary">${isEdit ? '수정 저장' : '스케줄 추가'}</button>
        </div>
      </form>
    `);

    const panel = document.getElementById('sheetPanel');
    panel.querySelector('#btnCloseSheet').addEventListener('click', closeSheet);

    const delBtn = panel.querySelector('#btnDelSched');
    if (delBtn && existingSched) {
      delBtn.addEventListener('click', async () => {
        if (confirm(`"${existingSched.label}" 스케줄을 삭제할까요? 과거 복용 기록은 유지됩니다.`)) {
          await DB().deleteMedSchedule(existingSched.id);
          closeSheet();
          Notif().checkNow();
          showToast('약 스케줄을 삭제했습니다.');
          render();
        }
      });
    }

    panel.querySelector('#schedForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const label = panel.querySelector('#schedLabel').value.trim();
      const targetTime = panel.querySelector('#schedTime').value || '08:00';
      const notifyEnabled = panel.querySelector('#schedNotify').checked;
      if (!label) return;
      await DB().saveMedSchedule({
        id: existingSched ? existingSched.id : undefined,
        label,
        targetTime,
        enabled: existingSched ? existingSched.enabled : true,
        notifyEnabled,
        order: existingSched ? existingSched.order : undefined,
      });
      closeSheet();
      Notif().checkNow();
      showToast(isEdit ? '스케줄을 수정했습니다.' : '새 약 스케줄을 추가했습니다.');
      render();
    });
  }

  /* ==================== GLOBAL EVENT DELEGATION ==================== */
  function bindGlobalEvents() {
    // Bottom nav
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeTab = btn.dataset.nav;
        render();
      });
    });

    // Quick add FAB
    document.getElementById('btnQuickAdd').addEventListener('click', () => {
      openRecordSheet('meal', null);
    });

    // Header Sync Pill click -> manual sync
    const syncPill = document.getElementById('btnSyncStatus');
    if (syncPill) {
      syncPill.addEventListener('click', async () => {
        if (!Sync().isConnected()) return;
        const res = await Sync().syncNow({ reason: 'manual-pill' });
        if (res && res.error) {
          showToast('동기화 실패: ' + res.error);
        } else if (res && res.offline) {
          showToast('오프라인 상태입니다. 인터넷 연결 시 자동 동기화됩니다.');
        } else {
          showToast('최신 기록으로 동기화했습니다.');
        }
      });
    }

    // Go to today pill
    document.getElementById('btnGoToday').addEventListener('click', () => {
      state.activeTab = 'home';
      state.selectedDate = U().getTodayKey();
      render();
    });

    // Close sheet on backdrop click or ESC
    document.getElementById('sheetBackdrop').addEventListener('click', (e) => {
      if (e.target.id === 'sheetBackdrop') closeSheet();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeSheet();
    });

    // Reminder banner actions
    document.getElementById('reminderStack').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const schedId = btn.dataset.id;
      if (action === 'snooze-due') {
        Notif().snoozeSchedule(schedId, 10);
        showToast('10분 뒤에 다시 알려드릴게요.');
      } else if (action === 'take-due') {
        const schedules = await DB().getMedSchedules();
        const found = schedules.find((s) => s.id === schedId);
        if (found) {
          await DB().markScheduledMedTaken(U().getTodayKey(), found);
          await Notif().checkNow();
          showToast(`${found.label} 복용 완료!`);
          render();
        }
      }
    });

    // Main content delegated clicks
    document.getElementById('mainContent').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;

      if (action === 'prev-day') {
        state.selectedDate = U().addDays(state.selectedDate, -1);
        render();
      } else if (action === 'next-day') {
        state.selectedDate = U().addDays(state.selectedDate, 1);
        render();
      } else if (action === 'select-day') {
        state.selectedDate = btn.dataset.date;
        render();
      } else if (action === 'open-cal-from-date') {
        const d = U().parseDateKey(state.selectedDate);
        state.calYear = d.getFullYear();
        state.calMonth = d.getMonth();
        state.calSelectedDate = state.selectedDate;
        state.calSubTab = 'month';
        state.activeTab = 'calendar';
        render();
      } else if (action === 'set-eval-filter') {
        state.evalFilter = btn.dataset.filter || 'all';
        render();
      } else if (action === 'toggle-period') {
        const targetDate = btn.dataset.date || state.selectedDate;
        const dData = await DB().getDayData(targetDate);
        if (dData.period) {
          await DB().deletePeriod(targetDate);
          showToast('생리 기록을 해제했습니다.');
        } else {
          await DB().savePeriod({ dateKey: targetDate });
          showToast('생리 날짜를 기록했습니다.');
        }
        render();
      } else if (action === 'open-add') {
        openRecordSheet(btn.dataset.tab || 'meal', null);
      } else if (action === 'toggle-med') {
        const dayData = await DB().getDayData(state.selectedDate);
        const item = dayData.medItems.find((m) => m.scheduleId === btn.dataset.schedId);
        if (item) {
          const updated = await DB().toggleScheduledMed(state.selectedDate, item);
          await Notif().checkNow();
          showToast(updated.taken ? `${item.label} 복용 완료` : `${item.label} 체크를 해제했습니다.`);
          render();
        }
      } else if (action === 'delete-prn') {
        await DB().deleteMedLog(btn.dataset.id);
        showToast('수시 약 기록을 삭제했습니다.');
        render();
      } else if (action === 'edit-meal') {
        const dayData = await DB().getDayData(state.selectedDate);
        const meal = dayData.meals.find((m) => m.id === btn.dataset.id);
        if (meal) openRecordSheet('meal', meal);
      } else if (action === 'delete-meal') {
        await DB().deleteMeal(btn.dataset.id);
        showToast('식단 기록을 삭제했습니다.');
        render();
      } else if (action === 'edit-ex') {
        const dayData = await DB().getDayData(state.selectedDate);
        const ex = dayData.exercises.find((x) => x.id === btn.dataset.id);
        if (ex) openRecordSheet('exercise', ex);
      } else if (action === 'delete-ex') {
        await DB().deleteExercise(btn.dataset.id);
        showToast('운동 기록을 삭제했습니다.');
        render();
      } else if (action === 'edit-read') {
        const dayData = await DB().getDayData(state.selectedDate);
        const rd = (dayData.readings || []).find((r) => r.id === btn.dataset.id);
        if (rd) openRecordSheet('reading', rd);
      } else if (action === 'delete-read') {
        await DB().deleteReading(btn.dataset.id);
        showToast('독서 기록을 삭제했습니다.');
        render();
      } else if (action === 'set-cal-sub') {
        state.calSubTab = btn.dataset.sub;
        render();
      } else if (action === 'cal-prev-month') {
        if (state.calMonth === 0) {
          state.calYear -= 1;
          state.calMonth = 11;
        } else {
          state.calMonth -= 1;
        }
        render();
      } else if (action === 'cal-next-month') {
        if (state.calMonth === 11) {
          state.calYear += 1;
          state.calMonth = 0;
        } else {
          state.calMonth += 1;
        }
        render();
      } else if (action === 'cal-select-day') {
        state.calSelectedDate = btn.dataset.date;
        render();
      } else if (action === 'jump-to-day') {
        state.selectedDate = btn.dataset.date;
        state.activeTab = 'home';
        render();
      } else if (action === 'set-stats-range') {
        state.statsRangeDays = Number(btn.dataset.days) || 7;
        render();
      } else if (action === 'open-sched-modal') {
        openScheduleModal(null);
      } else if (action === 'edit-sched') {
        const schedules = await DB().getMedSchedules();
        const found = schedules.find((s) => s.id === btn.dataset.id);
        if (found) openScheduleModal(found);
      } else if (action === 'test-notif') {
        const perm = await Notif().requestPermission();
        if (perm === 'granted') {
          Notif().sendTestNotification();
          showToast('테스트 알림을 보냈습니다!');
        } else if (perm === 'denied') {
          showToast('브라우저 알림 권한이 차단되어 있습니다.');
        } else {
          showToast('이 환경에서는 브라우저 알림을 지원하지 않습니다.');
        }
        render();
      } else if (action === 'download-ics') {
        const schedules = await DB().getMedSchedules();
        const ics = U().generateMedIcs(schedules);
        U().downloadFile('harulog-med-reminders.ics', ics, 'text/calendar;charset=utf-8');
        showToast('캘린더 반복 알람(.ics) 파일을 저장했습니다.');
      } else if (action === 'add-food-preset') {
        const inp = document.getElementById('newFoodPreset');
        const val = inp ? inp.value.trim() : '';
        if (!val) return;
        const s = await DB().getSettings();
        const next = Array.from(new Set([...(s.foodPresets || []), val]));
        await DB().saveSettings({ foodPresets: next });
        showToast(`"${val}" 음식 프리셋을 추가했습니다.`);
        render();
      } else if (action === 'del-food-preset') {
        const idx = Number(btn.dataset.idx);
        const s = await DB().getSettings();
        const next = (s.foodPresets || []).filter((_, i) => i !== idx);
        await DB().saveSettings({ foodPresets: next });
        render();
      } else if (action === 'add-ex-preset') {
        const inp = document.getElementById('newExPreset');
        const val = inp ? inp.value.trim() : '';
        if (!val) return;
        const s = await DB().getSettings();
        const next = Array.from(new Set([...(s.exercisePresets || []), val]));
        await DB().saveSettings({ exercisePresets: next });
        showToast(`"${val}" 운동 프리셋을 추가했습니다.`);
        render();
      } else if (action === 'del-ex-preset') {
        const idx = Number(btn.dataset.idx);
        const s = await DB().getSettings();
        const next = (s.exercisePresets || []).filter((_, i) => i !== idx);
        await DB().saveSettings({ exercisePresets: next });
        render();
      } else if (action === 'connect-sync') {
        const inp = document.getElementById('githubTokenInput');
        const token = inp ? inp.value.trim() : '';
        if (!token) {
          showToast('GitHub 토큰을 먼저 붙여넣어 주세요.');
          return;
        }
        btn.disabled = true;
        btn.textContent = '연결 중...';
        try {
          const res = await Sync().connect(token);
          await Notif().checkNow();
          showToast(
            res.foundExisting
              ? `@${res.username} 기존 비공개 Gist와 동기화되었습니다!`
              : `@${res.username} 비공개 Gist 동기화가 시작되었습니다!`
          );
          render();
        } catch (err) {
          showToast(err.message || '연결에 실패했습니다.');
          render();
        }
      } else if (action === 'sync-now') {
        const res = await Sync().syncNow({ reason: 'manual-settings' });
        if (res && res.error) {
          showToast('동기화 실패: ' + res.error);
        } else if (res && res.offline) {
          showToast('오프라인 상태입니다.');
        } else {
          showToast('최신 기록으로 동기화했습니다.');
        }
        render();
      } else if (action === 'disconnect-sync') {
        if (confirm('이 기기의 GitHub 동기화 연결을 해제할까요? 기기에 저장된 기록은 그대로 유지됩니다.')) {
          Sync().disconnect();
          showToast('동기화 연결을 해제했습니다.');
          render();
        }
      } else if (action === 'copy-backup-text') {
        const payload = await DB().exportAllData();
        const stats = summarizeBackupPayload(payload);
        const text = JSON.stringify(payload);
        try {
          await navigator.clipboard.writeText(text);
          if (stats.total === 0) {
            showToast('복사됨 (주의: 저장된 기록이 0건입니다)');
          } else {
            showToast(`백업 복사 완료 (식단 ${stats.meals} · 운동 ${stats.exercises} · 수면 ${stats.sleeps} · 약 ${stats.meds})`);
          }
        } catch (_) {
          openCopyFallbackModal(text, stats);
        }
      } else if (action === 'open-text-restore') {
        openTextRestoreModal();
      } else if (action === 'export-json') {
        const payload = await DB().exportAllData();
        const stats = summarizeBackupPayload(payload);
        const filename = `harulog-backup-${U().getTodayKey()}.json`;
        U().downloadFile(filename, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
        if (stats.total === 0) {
          showToast('파일 저장됨 (주의: 현재 화면에 저장된 기록이 0건입니다)');
        } else {
          showToast(`백업 저장 완료 (식단 ${stats.meals} · 운동 ${stats.exercises} · 수면 ${stats.sleeps} · 약 ${stats.meds})`);
        }
      } else if (action === 'import-json') {
        const inp = document.getElementById('jsonFileInput');
        if (inp) {
          inp.value = '';
          inp.click();
        }
      } else if (action === 'clear-all') {
        if (confirm('모든 건강 기록을 초기화할까요? 삭제 전 백업을 권장합니다.')) {
          await DB().clearAllData();
          await Notif().checkNow();
          showToast('모든 데이터를 초기화했습니다.');
          render();
        }
      }
    });

    // Delegated change for schedule enable toggle
    document.getElementById('mainContent').addEventListener('change', async (e) => {
      const el = e.target;
      if (el.dataset.action === 'toggle-sched-enabled') {
        const schedules = await DB().getMedSchedules();
        const found = schedules.find((s) => s.id === el.dataset.id);
        if (found) {
          await DB().saveMedSchedule({ ...found, enabled: el.checked });
          Notif().checkNow();
          showToast(el.checked ? `${found.label} 스케줄을 켰습니다.` : `${found.label} 스케줄을 껐습니다.`);
        }
      }
    });

    // JSON File Import Handler (Mobile-safe FileReader + Preview Sheet, no native confirm)
    document.getElementById('jsonFileInput').addEventListener('change', async (e) => {
      const inputEl = e.target;
      const file = inputEl.files && inputEl.files[0];
      if (!file) return;
      try {
        const rawText = await readFileAsText(file);
        const cleaned = rawText.replace(/^\uFEFF/, '').trim();
        const parsed = JSON.parse(cleaned);
        if (!parsed || parsed.app !== 'HaruLog' || !parsed.data) {
          throw new Error('하루로그 백업 파일 형식이 아닙니다.');
        }
        openRestorePreviewModal(parsed);
      } catch (err) {
        showToast('복원 실패: ' + (err.message || '파일 형식을 확인해 주세요.'));
      } finally {
        inputEl.value = '';
      }
    });
  }

  function summarizeBackupPayload(payload) {
    const d = (payload && payload.data) || {};
    const meals = (d.meals || []).length;
    const exercises = (d.exercises || []).length;
    const sleeps = (d.sleeps || []).length;
    const periods = (d.periods || []).length;
    const readings = (d.readings || []).length;
    const meds = (d.medLogs || []).filter((m) => m.taken).length;
    const memos = (d.dailyLogs || []).filter((l) => l.memo && l.memo.trim()).length;

    const dates = new Set();
    (d.meals || []).forEach((x) => x.dateKey && dates.add(x.dateKey));
    (d.exercises || []).forEach((x) => x.dateKey && dates.add(x.dateKey));
    (d.sleeps || []).forEach((x) => x.dateKey && dates.add(x.dateKey));
    (d.periods || []).forEach((x) => x.dateKey && dates.add(x.dateKey));
    (d.readings || []).forEach((x) => x.dateKey && dates.add(x.dateKey));
    (d.medLogs || []).forEach((x) => x.dateKey && x.taken && dates.add(x.dateKey));
    (d.dailyLogs || []).forEach((x) => x.dateKey && x.memo && x.memo.trim() && dates.add(x.dateKey));

    const sortedDates = Array.from(dates).sort();
    return {
      meals,
      exercises,
      sleeps,
      periods,
      readings,
      meds,
      memos,
      total: meals + exercises + sleeps + periods + readings + meds + memos,
      dates: sortedDates,
      latestDate: sortedDates.length > 0 ? sortedDates[sortedDates.length - 1] : null,
    };
  }

  function readFileAsText(file) {
    if (file && typeof file.text === 'function') {
      return file.text().catch(() => readWithFileReader(file));
    }
    return readWithFileReader(file);
  }

  function readWithFileReader(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('파일을 읽지 못했습니다.'));
      reader.readAsText(file, 'utf-8');
    });
  }

  function openCopyFallbackModal(text, stats) {
    openSheetHtml(`
      <div class="sheet-header">
        <div class="sheet-title">백업 텍스트 복사</div>
        <button type="button" class="icon-btn" id="btnCloseSheet" aria-label="닫기">${ICONS.close}</button>
      </div>
      <div class="restore-summary-box tabular">
        식단 <strong>${stats.meals}</strong>건 · 운동 <strong>${stats.exercises}</strong>건 · 수면 <strong>${stats.sleeps}</strong>건 · 약 <strong>${stats.meds}</strong>건
      </div>
      <div class="form-group">
        <label class="form-label">아래 텍스트를 전체 선택해 복사한 뒤 카카오톡으로 보내세요</label>
        <textarea id="copyFallbackArea" class="memo-input" rows="5" readonly>${U().escapeHtml(text)}</textarea>
      </div>
      <button type="button" class="btn-primary" id="btnSelectCopyAll">전체 선택 및 복사</button>
    `);
    const panel = document.getElementById('sheetPanel');
    panel.querySelector('#btnCloseSheet').addEventListener('click', closeSheet);
    const area = panel.querySelector('#copyFallbackArea');
    panel.querySelector('#btnSelectCopyAll').addEventListener('click', () => {
      area.focus();
      area.select();
      try {
        document.execCommand('copy');
        showToast('백업 텍스트를 복사했습니다.');
      } catch (_) {
        showToast('선택된 텍스트를 길게 눌러 복사해 주세요.');
      }
    });
  }

  function openTextRestoreModal() {
    openSheetHtml(`
      <div class="sheet-header">
        <div class="sheet-title">텍스트로 백업 복원</div>
        <button type="button" class="icon-btn" id="btnCloseSheet" aria-label="닫기">${ICONS.close}</button>
      </div>
      <div class="form-group">
        <label class="form-label" for="pasteBackupArea">복사한 하루로그 백업 텍스트 붙여넣기</label>
        <textarea id="pasteBackupArea" class="memo-input" rows="6" placeholder='{"app":"HaruLog", ...}'></textarea>
      </div>
      <button type="button" class="btn-primary" id="btnParseBackupText">기록 확인하기</button>
    `);
    const panel = document.getElementById('sheetPanel');
    panel.querySelector('#btnCloseSheet').addEventListener('click', closeSheet);
    const area = panel.querySelector('#pasteBackupArea');
    setTimeout(() => area && area.focus(), 60);
    panel.querySelector('#btnParseBackupText').addEventListener('click', () => {
      try {
        const cleaned = (area.value || '').replace(/^\uFEFF/, '').trim();
        if (!cleaned) {
          showToast('백업 텍스트를 먼저 붙여넣어 주세요.');
          return;
        }
        const parsed = JSON.parse(cleaned);
        if (!parsed || parsed.app !== 'HaruLog' || !parsed.data) {
          throw new Error('올바른 하루로그 백업 텍스트가 아닙니다.');
        }
        openRestorePreviewModal(parsed);
      } catch (err) {
        showToast('복원 실패: ' + (err.message || '텍스트 형식을 확인해 주세요.'));
      }
    });
  }

  function openRestorePreviewModal(payload) {
    const stats = summarizeBackupPayload(payload);
    const dateRangeText =
      stats.dates.length > 0
        ? stats.dates.length === 1
          ? stats.dates[0]
          : `${stats.dates[0]} ~ ${stats.latestDate} (${stats.dates.length}일)`
        : '기록된 날짜 없음';

    openSheetHtml(`
      <div class="sheet-header">
        <div class="sheet-title">백업 데이터 확인</div>
        <button type="button" class="icon-btn" id="btnCloseSheet" aria-label="닫기">${ICONS.close}</button>
      </div>
      <div class="restore-summary-box tabular">
        <div>포함된 기록: 식단 <strong>${stats.meals}</strong> · 운동 <strong>${stats.exercises}</strong> · 수면 <strong>${stats.sleeps}</strong> · 약복용 <strong>${stats.meds}</strong> · 독서 <strong>${stats.readings}</strong> · 생리 <strong>${stats.periods}</strong></div>
        <div>기록 날짜: <strong>${U().escapeHtml(dateRangeText)}</strong></div>
        ${
          stats.total === 0
            ? `<div class="restore-warn">이 백업 파일에는 저장된 건강 기록이 0건입니다. 기록이 실제로 입력된 화면에서 다시 백업해 주세요.</div>`
            : ''
        }
      </div>
      <div class="sheet-footer-row">
        <button type="button" class="btn-secondary" style="flex:1; height:46px;" id="btnRestoreMerge">기존에 합치기</button>
        <button type="button" class="btn-primary" id="btnRestoreReplace">덮어쓰기 복원</button>
      </div>
    `);

    const panel = document.getElementById('sheetPanel');
    panel.querySelector('#btnCloseSheet').addEventListener('click', closeSheet);

    const runRestore = async (mode) => {
      try {
        await DB().importAllData(payload, mode);
        await Notif().checkNow();
        closeSheet();
        state.activeTab = 'home';
        const todayKey = U().getTodayKey();
        if (stats.latestDate && !stats.dates.includes(todayKey)) {
          state.selectedDate = stats.latestDate;
        } else {
          state.selectedDate = todayKey;
        }
        await render();
        showToast(`복원 완료 (식단 ${stats.meals} · 운동 ${stats.exercises} · 수면 ${stats.sleeps} · 약 ${stats.meds})`);
      } catch (err) {
        showToast('복원 중 오류: ' + (err.message || '다시 시도해 주세요.'));
      }
    };

    panel.querySelector('#btnRestoreMerge').addEventListener('click', () => runRestore('merge'));
    panel.querySelector('#btnRestoreReplace').addEventListener('click', () => runRestore('replace'));
  }

  /* ==================== BOOTSTRAP ==================== */
  async function boot() {
    state.selectedDate = U().getTodayKey();
    state.calSelectedDate = state.selectedDate;

    await DB().init();
    bindGlobalEvents();
    await render();

    // Start GitHub Private Gist auto-sync (if connected)
    Sync().onStatusChange((st) => {
      updateSyncHeaderPill(st);
      if (state.activeTab === 'settings') {
        // Refresh status indicator in Settings without interrupting token typing
        const tokenInput = document.getElementById('githubTokenInput');
        if (!tokenInput || document.activeElement !== tokenInput) {
          render();
        }
      }
    });
    Sync().init(async () => {
      await Notif().checkNow();
      await render();
    });

    // Start 08:00 / 20:00 medication reminder checker
    Notif().start((dueItems) => {
      renderReminderBanners(dueItems);
    });

    // Register Service Worker when served over HTTP(S)
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
