(function () {
  window.HaruLog = window.HaruLog || {};
  const U = () => window.HaruLog.utils;

  // Curated Korean food keyword sets for dyslipidemia (고지혈증) & diabetes (당뇨)
  const FOOD_RULES = {
    // Good for both / fiber & low-GI carbs (혈당 완만 + 콜레스테롤 배출)
    goodBoth: [
      '현미', '귀리', '오트밀', '잡곡', '통밀', '보리', '퀴노아', '샐러드', '채소', '야채',
      '브로콜리', '시금치', '양배추', '토마토', '오이', '나물', '미역', '다시마', '해조류',
      '버섯', '콩', '두부', '병아리콩', '렌틸콩', '아보카도', '청국장', '낫또', '양파', '마늘',
      '들깨', '치아씨드', '블루베리', '베리', '사과', '해초', '곤약', '방울토마토',
    ],
    // Especially good for hyperlipidemia (불포화지방 / 오메가-3 / 저포화지방)
    goodLipid: [
      '연어', '고등어', '삼치', '꽁치', '생선', '등푸른', '견과', '견과류', '아몬드', '호두',
      '피스타치오', '올리브유', '들기름', '아마씨', '들깨', '콩비지', '두유',
    ],
    // Good lean protein for blood sugar stability (단백질 보충 · 혈당 완화)
    goodDiabetes: [
      '닭가슴살', '달걀', '계란', '삶은 달걀', '그릭요거트', '플레인요거트', '요거트',
      '아메리카노', '녹차', '보리차', '허브티', '탄산수', '생수', '물', '흰살생선', '오징어',
    ],
    // Risky for diabetes (정제 탄수화물 · 단순당 · 혈당 스파이크)
    badDiabetes: [
      '라면', '컵라면', '우동', '국수', '칼국수', '잔치국수', '비빔면', '쫄면', '냉면',
      '파스타', '스파게티', '짜장면', '짬뽕', '흰쌀밥', '흰밥', '빵', '식빵', '크루아상',
      '베이글', '도넛', '케이크', '카스테라', '와플', '마카롱', '쿠키', '과자', '스낵',
      '초콜릿', '초코', '사탕', '젤리', '아이스크림', '빙수', '디저트', '떡', '떡볶이',
      '시리얼', '설탕', '꿀', '시럽', '주스', '과일주스', '스무디', '에이드', '콜라',
      '사이다', '탄산음료', '믹스커피', '바닐라라떼', '카라멜', '모카', '밀크티', '버블티',
      '프라푸치노', '달고나', '단팥', '호떡', '붕어빵', '감자튀김', '김밥', '볶음밥', '덮밥',
    ],
    // Risky for hyperlipidemia (포화지방 · 트랜스지방 · 가공육 · 튀김)
    badLipid: [
      '삼겹살', '오겹살', '곱창', '막창', '대창', '차돌박이', '갈비', '항정살', '목살',
      '베이컨', '소시지', '햄', '스팸', '핫도그', '돈까스', '돈가스', '치킨', '후라이드',
      '양념치킨', '튀김', '감자튀김', '탕수육', '깐풍기', '피자', '햄버거', '버거',
      '버터', '생크림', '휘핑크림', '크림파스타', '까르보나라', '마요네즈', '치즈',
      '라면', '전', '부침개', '족발', '보쌈', '순대', '짜장면', '짬뽕', '마라탕', '마라샹궈',
      '도넛', '크루아상', '케이크', '아이스크림', '과자', '곱도리탕', '닭껍질',
    ],
    // Alcohol (중성지방 급상승 + 저혈당/혈당 변동 위험)
    alcohol: ['소주', '맥주', '와인', '막걸리', '위스키', '하이볼', '칵테일', '술', '음주', '생맥주', '청하'],
    // Sweeter fruits (moderate caution if eaten alone or late)
    sweetFruits: ['포도', '망고', '수박', '바나나', '감', '곶감', '파인애플', '귤', '오렌지', '복숭아', '멜론', '체리'],
  };

  function matchKeywords(text, keywords) {
    const normalized = (text || '').toLowerCase();
    const matched = [];
    for (const kw of keywords) {
      if (normalized.includes(kw.toLowerCase())) {
        matched.push(kw);
      }
    }
    return Array.from(new Set(matched));
  }

  function clampScore(v) {
    return Math.max(0, Math.min(100, Math.round(v)));
  }

  function getGradeInfo(score) {
    if (score >= 85) return { label: '매우 좋음', level: 'great' };
    if (score >= 70) return { label: '좋음', level: 'good' };
    if (score >= 55) return { label: '보통', level: 'fair' };
    return { label: '주의 필요', level: 'caution' };
  }

  /**
   * Evaluate one day's health log for hyperlipidemia (고지혈증) & diabetes (당뇨).
   * @param {object} dayData result of HaruLog.db.getDayData(dateKey)
   * @param {object} settings result of HaruLog.db.getSettings()
   */
  function evaluateDay(dayData, settings) {
    const meals = dayData.meals || [];
    const exercises = dayData.exercises || [];
    const sleep = dayData.sleep || null;
    const medItems = (dayData.medItems || []).filter((m) => m.type === 'scheduled' && m.enabled);
    const targetSleepHours = (settings && settings.targetSleepHours) || 7.5;

    const recordedDomains = [
      medItems.some((m) => m.taken),
      meals.length > 0,
      exercises.length > 0,
      Boolean(sleep),
    ].filter(Boolean).length;

    if (recordedDomains === 0) {
      return {
        hasData: false,
        overallScore: null,
        lipidScore: null,
        diabetesScore: null,
        grade: { label: '기록 대기', level: 'empty' },
        lipidGrade: { label: '-', level: 'empty' },
        diabetesGrade: { label: '-', level: 'empty' },
        goods: [],
        bads: [],
        nextTip: '식단, 운동, 수면, 약복용을 기록하면 고지혈증·당뇨 관점의 맞춤 평가가 자동으로 생성됩니다.',
      };
    }

    let lipidScore = 68;
    let diabetesScore = 68;
    const goods = []; // { target: 'both'|'lipid'|'diabetes', category: string, title: string, detail: string }
    const bads = [];  // { target: 'both'|'lipid'|'diabetes', category: string, title: string, detail: string, tip: string, weight: number }

    /* ==================== 1. MEDICATION ==================== */
    if (medItems.length > 0) {
      const takenCount = medItems.filter((m) => m.taken).length;
      const missed = medItems.filter((m) => !m.taken);

      if (takenCount === medItems.length) {
        lipidScore += 12;
        diabetesScore += 12;
        goods.push({
          target: 'both',
          category: '약복용',
          title: `예정된 약 ${medItems.length}회 모두 복용 완료`,
          detail: '규칙적인 복용은 LDL 콜레스테롤과 혈당을 하루 종일 안정적으로 유지하는 가장 중요한 습관입니다.',
        });
      } else {
        const isToday = dayData.dateKey === U().getTodayKey();
        const nowMin = U().timeToMinutes(U().getCurrentTimeHM());
        const overdue = isToday
          ? missed.filter((m) => nowMin >= U().timeToMinutes(m.targetTime))
          : missed;

        if (overdue.length > 0) {
          const penalty = Math.min(18, overdue.length * 10);
          lipidScore -= penalty;
          diabetesScore -= penalty;
          const names = overdue.map((m) => `${m.label}(${m.targetTime})`).join(', ');
          bads.push({
            target: 'both',
            category: '약복용',
            title: `미복용 약 있음: ${names}`,
            detail: '복용을 건너뛰면 혈중 약물 농도가 떨어져 혈당 변동이나 지질 조절 효과가 약해질 수 있습니다.',
            tip: '복용 시간이 지났다면 의사·약사 지침에 따라 놓치지 않도록 알림에 맞춰 체크해 보세요.',
            weight: 10,
          });
        }
      }
    }

    /* ==================== 2. DIET (FOODS & TIMING) ==================== */
    if (meals.length > 0) {
      const foundGoodBoth = new Set();
      const foundGoodLipid = new Set();
      const foundGoodDiabetes = new Set();
      const foundBadDiabetes = new Set();
      const foundBadLipid = new Set();
      const foundAlcohol = new Set();
      const foundSweetFruit = new Set();

      meals.forEach((meal) => {
        const txt = meal.foodName || '';
        matchKeywords(txt, FOOD_RULES.goodBoth).forEach((k) => foundGoodBoth.add(k));
        matchKeywords(txt, FOOD_RULES.goodLipid).forEach((k) => foundGoodLipid.add(k));
        matchKeywords(txt, FOOD_RULES.goodDiabetes).forEach((k) => foundGoodDiabetes.add(k));
        matchKeywords(txt, FOOD_RULES.badDiabetes).forEach((k) => foundBadDiabetes.add(k));
        matchKeywords(txt, FOOD_RULES.badLipid).forEach((k) => foundBadLipid.add(k));
        matchKeywords(txt, FOOD_RULES.alcohol).forEach((k) => foundAlcohol.add(k));
        matchKeywords(txt, FOOD_RULES.sweetFruits).forEach((k) => foundSweetFruit.add(k));
      });

      // Good food findings
      if (foundGoodBoth.size > 0) {
        const list = Array.from(foundGoodBoth).slice(0, 4).join(', ');
        const bonus = Math.min(12, 6 + foundGoodBoth.size * 2);
        lipidScore += bonus;
        diabetesScore += bonus;
        goods.push({
          target: 'both',
          category: '식단',
          title: `식이섬유·저GI 식품 섭취 (${list})`,
          detail: '수용성 식이섬유와 통곡물·채소는 식후 혈당 급상승을 완만하게 하고 장에서 콜레스테롤 흡수를 줄여줍니다.',
        });
      }

      if (foundGoodLipid.size > 0) {
        const list = Array.from(foundGoodLipid).slice(0, 4).join(', ');
        lipidScore += Math.min(10, 5 + foundGoodLipid.size * 2);
        goods.push({
          target: 'lipid',
          category: '식단',
          title: `불포화지방·오메가-3 식품 섭취 (${list})`,
          detail: '등푸른 생선·견과류 등 건강한 지방은 중성지방을 낮추고 좋은 콜레스테롤(HDL) 유지에 도움을 줍니다.',
        });
      }

      if (foundGoodDiabetes.size > 0 && foundGoodBoth.size === 0) {
        const list = Array.from(foundGoodDiabetes).slice(0, 4).join(', ');
        diabetesScore += 6;
        lipidScore += 4;
        goods.push({
          target: 'diabetes',
          category: '식단',
          title: `담백한 단백질·무가당 선택 (${list})`,
          detail: '단백질 위주 식사와 무가당 음료는 포만감을 유지하면서 혈당 변동을 줄이는 데 유리합니다.',
        });
      }

      // Bad food findings
      if (foundAlcohol.size > 0) {
        const list = Array.from(foundAlcohol).slice(0, 3).join(', ');
        lipidScore -= 16;
        diabetesScore -= 14;
        bads.push({
          target: 'both',
          category: '식단',
          title: `음주 기록 (${list})`,
          detail: '알코올은 간에서 중성지방 합성을 급격히 늘리고, 당뇨에서는 야간 저혈당이나 고혈당 변동을 유발할 수 있습니다.',
          tip: '음주 다음 날은 수분을 충분히 섭취하고 채소·단백질 위주로 식사를 가볍게 조절해 주세요.',
          weight: 9,
        });
      }

      if (foundBadLipid.size > 0) {
        const list = Array.from(foundBadLipid).slice(0, 4).join(', ');
        lipidScore -= Math.min(18, 8 + foundBadLipid.size * 3);
        bads.push({
          target: 'lipid',
          category: '식단',
          title: `포화지방·가공/튀김 음식 주의 (${list})`,
          detail: '기름진 육류·튀김·가공육·크림류는 나쁜 콜레스테롤(LDL)과 중성지방 수치를 높이는 주요 원인입니다.',
          tip: '다음 끼니에는 채소·해조류·생선이나 두부 같은 담백한 단백질로 균형을 맞춰 보세요.',
          weight: 8,
        });
      }

      if (foundBadDiabetes.size > 0) {
        const list = Array.from(foundBadDiabetes).slice(0, 4).join(', ');
        diabetesScore -= Math.min(18, 8 + foundBadDiabetes.size * 3);
        bads.push({
          target: 'diabetes',
          category: '식단',
          title: `정제 탄수화물·당류 주의 (${list})`,
          detail: '면·빵·단 음료·디저트 등 고당지수 식품은 식후 혈당 스파이크를 일으키고 인슐린 부담을 높입니다.',
          tip: '식사 시 채소→단백질→탄수화물 순서로 드시고, 식후 15~20분 가볍게 걸으면 혈당 상승을 크게 줄일 수 있어요.',
          weight: 8,
        });
      }

      if (foundSweetFruit.size > 0 && foundGoodBoth.size === 0 && foundBadDiabetes.size === 0) {
        const list = Array.from(foundSweetFruit).slice(0, 3).join(', ');
        diabetesScore -= 4;
        bads.push({
          target: 'diabetes',
          category: '식단',
          title: `당도 높은 과일 섭취 참고 (${list})`,
          detail: '과일 속 과당은 공복에 단독으로 많이 먹으면 혈당과 중성지방을 올릴 수 있습니다.',
          tip: '과일은 소량씩, 견과류나 그릭요거트 같은 단백질·지방과 함께 드시면 혈당이 천천히 올라갑니다.',
          weight: 3,
        });
      }

      // Meal timing analysis
      const mealTimes = meals.map((m) => U().timeToMinutes(m.eatenTime)).sort((a, b) => a - b);
      const firstMeal = mealTimes[0];
      const lastMeal = mealTimes[mealTimes.length - 1];
      const lateMeals = meals.filter((m) => {
        const t = U().timeToMinutes(m.eatenTime);
        return t >= 21 * 60 || t < 4 * 60; // 21:00 ~ 03:59
      });

      if (lateMeals.length > 0) {
        lipidScore -= 12;
        diabetesScore -= 14;
        const lateInfo = lateMeals
          .map((m) => `${m.eatenTime} ${m.foodName}`)
          .slice(0, 2)
          .join(', ');
        bads.push({
          target: 'both',
          category: '식사 시간',
          title: `밤 9시 이후 늦은 섭취 (${lateInfo})`,
          detail: '늦은 밤 식사는 인슐린 분비 효율이 떨어진 시간대에 이루어져 야간 고혈당·공복혈당 상승과 중성지방 축적에 불리합니다.',
          tip: '가능하면 저녁 식사는 취침 3시간 전(오후 8시 이전)에 마무리해 보세요.',
          weight: 9,
        });
      } else if (meals.length >= 2 && lastMeal <= 20 * 60) {
        const windowMin = lastMeal - firstMeal;
        if (windowMin <= 12 * 60) {
          lipidScore += 8;
          diabetesScore += 10;
          goods.push({
            target: 'both',
            category: '식사 시간',
            title: `오후 8시 이전 식사 마무리 (${U().minutesToHM(firstMeal)} ~ ${U().minutesToHM(lastMeal)})`,
            detail: '12시간 이내 규칙적인 식사 시간대와 충분한 야간 공복은 인슐린 민감도 개선과 중성지방 감소에 매우 좋습니다.',
          });
        }
      }

      // Check frequent close eating (< 2 hours apart repeatedly)
      let closePairs = 0;
      for (let i = 1; i < mealTimes.length; i++) {
        if (mealTimes[i] - mealTimes[i - 1] < 120) closePairs++;
      }
      if (closePairs >= 2) {
        diabetesScore -= 7;
        bads.push({
          target: 'diabetes',
          category: '식사 간격',
          title: '2시간 이내 잦은 섭취 패턴',
          detail: '식사나 간식 간격이 너무 짧으면 혈당이 충분히 내려가기 전에 다시 올라 췌장의 인슐린 부담이 커집니다.',
          tip: '끼니 사이 최소 3~4시간 간격을 두고, 간식이 당길 때는 물이나 무가당 차로 먼저 달래 보세요.',
          weight: 5,
        });
      }
    }

    /* ==================== 3. EXERCISE ==================== */
    const totalExMin = exercises.reduce((sum, e) => sum + (Number(e.durationMin) || 0), 0);
    const totalExKm =
      Math.round(exercises.reduce((sum, e) => sum + (Number(e.distanceKm) || 0), 0) * 100) / 100;
    const distSuffix = totalExKm > 0 ? ` · ${totalExKm}km` : '';
    const hasStrength = exercises.some((e) =>
      /(근력|웨이트|헬스|스쿼트|필라테스|근육|푸쉬업|플랭크)/i.test(e.name || '')
    );

    if (totalExMin >= 30) {
      lipidScore += 12;
      diabetesScore += 14;
      goods.push({
        target: 'both',
        category: '운동',
        title: `운동 ${U().formatDuration(totalExMin)}${distSuffix} 실천`,
        detail: hasStrength
          ? '30분 이상 활동과 근력 운동은 근육의 포도당 소모를 늘려 혈당을 낮추고, HDL 콜레스테롤 상승·중성지방 감소에 탁월합니다.'
          : '30분 이상 유산소·신체 활동은 인슐린 저항성을 낮추고 중성지방 감소 및 HDL 콜레스테롤 개선에 큰 도움이 됩니다.',
      });
    } else if (totalExMin > 0) {
      lipidScore += 6;
      diabetesScore += 8;
      goods.push({
        target: 'both',
        category: '운동',
        title: `가벼운 활동 ${totalExMin}분${distSuffix} 기록`,
        detail: '짧은 시간이라도 몸을 움직이면 식후 혈당 상승 폭을 줄이는 데 긍정적입니다. 30분 이상으로 늘리면 지질 개선 효과가 더 커집니다.',
      });
    } else {
      lipidScore -= 8;
      diabetesScore -= 10;
      bads.push({
        target: 'both',
        category: '운동',
        title: '오늘 운동 기록 없음',
        detail: '활동량이 부족하면 섭취한 당과 지방이 에너지로 소비되지 못해 식후 고혈당과 중성지방 축적으로 이어지기 쉽습니다.',
        tip: '거창한 운동이 아니어도 식후 15~20분 가볍게 걷기만 해도 혈당 관리에 큰 효과가 있습니다.',
        weight: 6,
      });
    }

    /* ==================== 4. SLEEP ==================== */
    if (sleep && sleep.durationMin > 0) {
      const hrs = sleep.durationMin / 60;
      const bedMin = U().timeToMinutes(sleep.bedTime);
      const lateBed = bedMin >= 60 && bedMin < 360; // 01:00 ~ 05:59

      if (hrs >= 6.5 && hrs <= 8.75 && sleep.quality >= 3) {
        lipidScore += 8;
        diabetesScore += 10;
        goods.push({
          target: 'both',
          category: '수면',
          title: `안정적인 수면 (${U().formatDuration(sleep.durationMin)} · ${U().getSleepQualityLabel(sleep.quality)})`,
          detail: '충분한 수면은 스트레스 호르몬(코르티솔)을 안정시켜 다음 날 공복혈당 상승과 식욕 폭증을 예방합니다.',
        });
      } else if (hrs < 6) {
        lipidScore -= 8;
        diabetesScore -= 12;
        bads.push({
          target: 'diabetes',
          category: '수면',
          title: `수면 부족 (${U().formatDuration(sleep.durationMin)})`,
          detail: '6시간 미만 수면은 인슐린 저항성을 높여 다음 날 공복혈당을 올리고, 탄수화물·지방 섭취 욕구를 자극합니다.',
          tip: `오늘은 평소보다 30분~1시간 일찍 잠자리에 들어 목표 수면(${targetSleepHours}시간)에 가까워지도록 해보세요.`,
          weight: 7,
        });
      } else if (sleep.quality <= 2) {
        diabetesScore -= 6;
        lipidScore -= 4;
        bads.push({
          target: 'both',
          category: '수면',
          title: `수면의 질 저하 (${U().getSleepQualityLabel(sleep.quality)})`,
          detail: '수면이 얕거나 자주 깨면 교감신경이 활성화되어 혈당과 혈압·대사 리듬이 불안정해질 수 있습니다.',
          tip: '오후 늦은 카페인과 취침 전 야식·스마트폰 사용을 줄여 숙면 환경을 만들어 보세요.',
          weight: 4,
        });
      }

      if (lateBed) {
        diabetesScore -= 5;
        bads.push({
          target: 'diabetes',
          category: '수면',
          title: `늦은 취침 시각 (${sleep.bedTime})`,
          detail: '새벽 1시 이후 취침이 반복되면 생체리듬이 밀려 인슐린 감수성이 떨어지기 쉽습니다.',
          tip: '가능하면 자정 전 취침 루틴을 유지해 보세요.',
          weight: 4,
        });
      }
    }

    lipidScore = clampScore(lipidScore);
    diabetesScore = clampScore(diabetesScore);
    const overallScore = clampScore((lipidScore + diabetesScore) / 2);

    // Pick top actionable tip from highest-weight bad item, or encouraging message
    const sortedBads = bads.slice().sort((a, b) => (b.weight || 0) - (a.weight || 0));
    let nextTip = '';
    if (dayData.period) {
      nextTip =
        '생리 기간에는 호르몬 변화로 일시적인 혈당 변동과 피로가 생기기 쉬워요. 무리한 운동보다 충분한 수분·수면과 따뜻한 식사, 가벼운 스트레칭을 권장합니다.';
    } else if (sortedBads.length > 0 && sortedBads[0].tip) {
      nextTip = sortedBads[0].tip;
    } else if (recordedDomains < 4) {
      nextTip = '아직 기록하지 않은 항목을 채우면 고지혈증·당뇨 관리 흐름을 더 정확히 확인할 수 있어요.';
    } else {
      nextTip = '오늘 고지혈증과 당뇨 관리 균형이 아주 좋습니다! 이 리듬을 내일도 가볍게 이어가 보세요.';
    }

    return {
      hasData: true,
      overallScore,
      lipidScore,
      diabetesScore,
      grade: getGradeInfo(overallScore),
      lipidGrade: getGradeInfo(lipidScore),
      diabetesGrade: getGradeInfo(diabetesScore),
      goods,
      bads: sortedBads,
      nextTip,
    };
  }

  window.HaruLog.evaluator = {
    evaluateDay,
  };
})();
