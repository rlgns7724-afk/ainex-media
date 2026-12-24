/* 2027 연말정산 미니 계산기 (2026년 귀속) — 계산 로직
   에이넥스 스토어 '2027 연말정산 환급 계산기 엑셀'(T02)의 계산 구조(21단계 흐름)를
   웹에서 쓰는 간이 버전으로 옮긴 것입니다. 입력값은 브라우저 밖으로 전송되지 않습니다. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  function n(id) {
    var el = $(id);
    if (!el) return 0;
    var v = String(el.value || '').replace(/[^0-9]/g, '');
    var x = v ? parseInt(v, 10) : 0;
    return isFinite(x) && x > 0 ? x : 0;
  }
  function checked(id) { var el = $(id); return !!(el && el.checked); }
  function sel(id) { var el = $(id); return el ? el.value : ''; }
  function won(x) { return Math.round(x).toLocaleString('ko-KR') + '원'; }
  function comma(s) {
    var v = String(s).replace(/[^0-9]/g, '');
    if (!v) return '';
    return parseInt(v, 10).toLocaleString('ko-KR');
  }

  var TAX_BRACKETS = [
    [14000000, 0.06, 0],
    [50000000, 0.15, 1260000],
    [88000000, 0.24, 5760000],
    [150000000, 0.35, 15440000],
    [300000000, 0.38, 19940000],
    [500000000, 0.40, 25940000],
    [1000000000, 0.42, 35940000],
    [Infinity, 0.45, 65940000]
  ];

  function earnedDeduction(gross) {
    var d;
    if (gross <= 5000000) d = gross * 0.7;
    else if (gross <= 15000000) d = 3500000 + (gross - 5000000) * 0.4;
    else if (gross <= 45000000) d = 7500000 + (gross - 15000000) * 0.15;
    else if (gross <= 100000000) d = 12000000 + (gross - 45000000) * 0.05;
    else d = 14750000 + (gross - 100000000) * 0.02;
    return Math.min(20000000, d);
  }

  function bracketOf(taxBase) {
    for (var i = 0; i < TAX_BRACKETS.length; i++) {
      if (taxBase <= TAX_BRACKETS[i][0]) return TAX_BRACKETS[i];
    }
    return TAX_BRACKETS[TAX_BRACKETS.length - 1];
  }

  function readInputs() {
    return {
      gross: n('gross'),
      paidTax: n('paidTax'),
      insPen: n('insPen'),
      insHealth: n('insHealth'),

      famCount: n('famCount'),
      oldCount: n('oldCount'),
      disCount: n('disCount'),
      meType: sel('meType'),
      child20: n('child20'),
      child9: n('child9'),
      birthCount: n('birthCount'),
      marriage: checked('marriage'),

      cardCredit: n('cardCredit'),
      cardDebit: n('cardDebit'),
      cardMarket: n('cardMarket'),
      cardTransit: n('cardTransit'),
      cardCulture: n('cardCulture'),
      housingSave: n('housingSave'),
      housingLoan: n('housingLoan'),

      penSaving: n('penSaving'),
      penIrp: n('penIrp'),
      insurance: n('insurance'),
      medSelf: n('medSelf'),
      medFam: n('medFam'),
      medInfert: n('medInfert'),
      medPrem: n('medPrem'),
      eduSelf: n('eduSelf'),
      eduKids: n('eduKids'),
      eduKidsN: n('eduKidsN'),
      eduUni: n('eduUni'),
      eduUniN: n('eduUniN'),
      donation: n('donation'),
      donationSpecial: n('donationSpecial'),
      rent: n('rent'),
      rentOk: checked('rentOk')
    };
  }

  function calc(i) {
    var gross = i.gross;
    var r = { gross: gross };

    // ① 근로소득공제
    r.earned = earnedDeduction(gross);                  // 한도 2,000만 원
    r.earnedIncome = gross - r.earned;

    // ② 인적공제
    r.famDed = i.famCount * 1500000 + i.oldCount * 1000000 + i.disCount * 2000000;
    r.meDed = i.meType === 'single' ? 1000000 : (i.meType === 'woman' ? 500000 : 0);

    // ③ 연금보험료 · 건강·고용보험료
    r.insPenDed = i.insPen;
    r.insHealthDed = i.insHealth;

    // ④ 신용카드 등 소득공제
    r.cardThreshold = Math.round(gross * 0.25);
    r.cardTotal = i.cardCredit + i.cardDebit + i.cardMarket + i.cardTransit + i.cardCulture;
    var cultureOk = gross <= 70000000;
    r.cardBaseRate = Math.round(
      i.cardCredit * 0.15 + i.cardDebit * 0.3 + i.cardMarket * 0.4 + i.cardTransit * 0.4 +
      (cultureOk ? i.cardCulture * 0.3 : 0)
    );
    var thr = r.cardThreshold, c = i.cardCredit, d = i.cardDebit, cu = cultureOk ? i.cardCulture : 0;
    var thrAdj;
    if (thr <= c) thrAdj = thr * 0.15;
    else if (thr <= c + d + cu) thrAdj = c * 0.15 + (thr - c) * 0.3;
    else thrAdj = c * 0.15 + (d + cu) * 0.3 + (thr - c - d - cu) * 0.4;
    thrAdj = Math.round(thrAdj);
    r.cardBeforeLimit = Math.max(0, Math.round(r.cardBaseRate - thrAdj));
    var c20 = i.child20;
    r.cardBaseLimit = gross <= 70000000
      ? (c20 >= 2 ? 4000000 : (c20 === 1 ? 3500000 : 3000000))
      : (c20 >= 2 ? 3000000 : (c20 === 1 ? 2750000 : 2500000));
    r.cardExtraLimit = gross <= 70000000 ? 3000000 : 2000000;
    r.cardExtraTarget = Math.round(i.cardMarket * 0.4 + i.cardTransit * 0.4 + (cultureOk ? i.cardCulture * 0.3 : 0));
    r.cardExtraUsed = Math.min(r.cardExtraLimit, r.cardExtraTarget);
    r.cardDed = Math.min(r.cardBeforeLimit, r.cardBaseLimit) +
      Math.min(Math.max(0, r.cardBeforeLimit - r.cardBaseLimit), r.cardExtraUsed);
    r.cardMaxLimit = r.cardBaseLimit + r.cardExtraUsed;

    // ⑤ 주택청약 · 전세대출 소득공제 (합산 400만 원 한도)
    r.housingSaveDed = Math.round(Math.min(i.housingSave, 3000000) * 0.4);
    r.housingLoanDed = Math.round(Math.min(i.housingLoan, 10000000) * 0.4);
    r.housingDed = Math.min(4000000, r.housingSaveDed + r.housingLoanDed);

    // ⑥ 소득공제 종합한도 (카드 + 주택 합계 2,500만 원 초과분)
    r.combinedExcess = (r.cardDed + r.housingDed > 25000000) ? (r.cardDed + r.housingDed - 25000000) : 0;

    // ⑦ 소득공제 합계 · 과세표준
    r.totalDed = r.famDed + r.meDed + r.insPenDed + r.insHealthDed + r.cardDed + r.housingDed - r.combinedExcess;
    r.taxBase = Math.max(0, r.earnedIncome - r.totalDed);
    var br = bracketOf(r.taxBase);
    r.marginalRate = br[1];
    r.calcTax = r.taxBase <= 0 ? 0 : Math.round(r.taxBase * br[1] - br[2]);

    // ⑧ 근로소득세액공제
    var wrkAmt = r.calcTax <= 1300000 ? r.calcTax * 0.55 : 715000 + (r.calcTax - 1300000) * 0.3;
    var wrkLim;
    if (gross <= 33000000) wrkLim = 740000;
    else if (gross <= 70000000) wrkLim = Math.max(740000 - (gross - 33000000) * 0.008, 660000);
    else if (gross <= 120000000) wrkLim = Math.max(660000 - (gross - 70000000) * 0.5, 500000);
    else wrkLim = Math.max(500000 - (gross - 120000000) * 0.5, 200000);
    r.earnedTaxCredit = r.calcTax <= 0 ? 0 : Math.min(wrkAmt, wrkLim);

    // ⑨ 자녀세액공제 (9세 이상 기본공제 자녀)
    var c9 = i.child9;
    r.childTaxCredit = c9 === 0 ? 0 : (c9 === 1 ? 250000 : (c9 === 2 ? 550000 : 550000 + (c9 - 2) * 400000));

    // ⑩ 연금계좌 세액공제
    var penRate = gross <= 55000000 ? 0.15 : 0.12;
    r.penRate = penRate;
    r.penSavingTarget = Math.min(i.penSaving, 6000000);
    r.penIrpTarget = Math.min(i.penIrp, Math.max(0, 9000000 - r.penSavingTarget));
    r.penSavingCredit = Math.round(r.penSavingTarget * penRate);
    r.penIrpCredit = Math.round(r.penIrpTarget * penRate);
    r.penCredit = r.penSavingCredit + r.penIrpCredit;
    r.penUsed = r.penSavingTarget + r.penIrpTarget;
    r.penRoom = Math.max(0, 9000000 - r.penUsed);

    // ⑪ 보장성보험료 (12%, 100만 원 한도)
    r.insCredit = Math.round(Math.min(i.insurance, 1000000) * 0.12);

    // ⑫ 의료비 (15%, 난임 30%, 미숙아 20%)
    r.medSelfCredit = Math.round(i.medSelf * 0.15);
    var famMedTarget = Math.max(0, Math.min(i.medFam, 7000000) - Math.max(0, Math.round(gross * 0.03) - i.medSelf));
    r.medFamTarget = famMedTarget;
    r.medFamCredit = Math.round(famMedTarget * 0.15);
    r.medInfertCredit = Math.round(i.medInfert * 0.3);
    r.medPremCredit = Math.round(i.medPrem * 0.2);
    r.medCredit = r.medSelfCredit + r.medFamCredit + r.medInfertCredit + r.medPremCredit;

    // ⑬ 교육비 (15%)
    r.eduSelfCredit = Math.round(i.eduSelf * 0.15);
    r.eduKidsCredit = Math.round(Math.min(i.eduKids, 3000000 * Math.max(1, i.eduKidsN)) * 0.15);
    r.eduUniCredit = Math.round(Math.min(i.eduUni, 9000000 * Math.max(1, i.eduUniN)) * 0.15);
    r.eduCredit = r.eduSelfCredit + r.eduKidsCredit + r.eduUniCredit;

    // ⑭ 기부금 (15% / 1,000만 초과 30%, 고향사랑·정치 10만 원 이하 110%)
    r.donationCredit = Math.round(Math.min(i.donation, 10000000) * 0.15 + Math.max(0, i.donation - 10000000) * 0.3);
    r.donationSpecialCredit = Math.round(Math.min(i.donationSpecial, 100000) * 1.1 + Math.max(0, i.donationSpecial - 100000) * 0.15);
    r.donationTotalCredit = r.donationCredit + r.donationSpecialCredit;

    // ⑮ 월세 세액공제 (총급여 5,500만 이하 17% / 8,000만 이하 15%, 연 1,000만 원 한도, 무주택 세대주)
    var rentTarget = Math.min(i.rent, 10000000);
    r.rentTarget = rentTarget;
    r.rentCredit = (gross <= 80000000 && i.rentOk)
      ? Math.round(rentTarget * (gross <= 55000000 ? 0.17 : 0.15))
      : 0;

    // ⑯ 그 밖의 세액공제 (혼인 · 출산·입양)
    r.marriageCredit = i.marriage ? 500000 : 0;
    var b = i.birthCount;
    r.birthCredit = b >= 1 ? 300000 + (b >= 2 ? 200000 : 0) + (b >= 3 ? (b - 2) * 200000 : 0) : 0;
    r.etcCredit = r.marriageCredit + r.birthCredit;

    // ⑰ 특별세액공제 합계
    r.specialCredit = r.insCredit + r.medCredit + r.eduCredit + r.donationTotalCredit;

    // ⑱ 표준세액공제 (13만 원, 자동 비교)
    r.standardCredit = (gross <= 0 || (i.insHealth + r.housingDed) > 0)
      ? 0
      : Math.max(0, 130000 - (r.specialCredit + r.rentCredit));

    // ⑲ 세액공제 합계 · 결정세액
    r.creditTotal = r.earnedTaxCredit + r.childTaxCredit + r.penCredit +
      r.specialCredit + r.rentCredit + r.etcCredit + r.standardCredit;
    r.nationalTax = Math.max(0, r.calcTax - r.creditTotal);
    r.localTax = Math.round(r.nationalTax * 0.1);
    r.totalTax = r.nationalTax + r.localTax;
    r.paidLocal = Math.round(i.paidTax * 0.1);
    r.paidTotal = i.paidTax + r.paidLocal;
    r.hasPaid = i.paidTax > 0;
    r.refund = r.paidTotal - r.totalTax;

    // ⑳ 절세 여력
    r.penRoomCredit = Math.round(r.penRoom * penRate);
    r.penRoomEffect = r.penRoomCredit + Math.round(r.penRoomCredit * 0.1);
    r.cardGap = Math.max(0, r.cardThreshold - r.cardTotal);
    r.cardRoom = Math.max(0, r.cardMaxLimit - r.cardDed);
    r.cardRoomTaxEffect = Math.round(r.cardRoom * r.marginalRate);
    return r;
  }

  function setText(id, text) { var el = $(id); if (el) el.textContent = text; }

  function render() {
    var i = readInputs();
    var r = calc(i);

    // 요약
    var refundEl = $('refund');
    if (!r.hasPaid) {
      refundEl.textContent = '기납부 소득세를 입력해 주세요';
      refundEl.className = 'refund pending';
      setText('refundSub', '총급여만으로 계산한 예상 결정세액은 ' + won(r.totalTax) + '입니다. 급여명세서의 소득세 합계를 넣으면 환급액이 계산됩니다.');
    } else {
      refundEl.textContent = (r.refund >= 0 ? '' : '-') + won(Math.abs(r.refund));
      refundEl.className = 'refund' + (r.refund < 0 ? ' neg' : '');
      var diff = Math.abs(r.refund);
      setText('refundSub', r.refund >= 0
        ? '기납부세액 ' + won(r.paidTotal) + ' − 총 결정세액 ' + won(r.totalTax) + ' = 돌려받을 세금 ' + won(diff)
        : '기납부세액 ' + won(r.paidTotal) + ' − 총 결정세액 ' + won(r.totalTax) + ' = 더 낼 세금 ' + won(diff));
    }
    setText('kpiTaxBase', won(r.taxBase));
    setText('kpiCalcTax', won(r.calcTax));
    setText('kpiCredit', won(r.creditTotal));
    setText('kpiTotalTax', won(r.totalTax));

    // 하단 고정 바
    setText('stickyVal', r.hasPaid ? ((r.refund >= 0 ? '' : '-') + won(Math.abs(r.refund))) : won(r.totalTax));

    // 계산 흐름 표
    var rows = [
      ['총급여', r.gross, ''],
      ['(−) 근로소득공제', r.earned, '구간별 자동 · 한도 2,000만 원'],
      ['근로소득금액', r.earnedIncome, '총급여 − 근로소득공제', 'total'],
      ['(−) 인적공제', r.famDed + r.meDed, '기본 150만 원 × ' + i.famCount + '명 + 추가공제'],
      ['(−) 연금보험료공제', r.insPenDed, '국민연금 근로자 부담분'],
      ['(−) 건강·고용보험료공제', r.insHealthDed, '근로자 부담분 전액'],
      ['(−) 신용카드 등 소득공제', r.cardDed, '25% 문턱 초과분 × 15~40% (한도 적용)'],
      ['(−) 주택청약·전세대출 소득공제', r.housingDed, '합산 400만 원 한도'],
      ['(−) 소득공제 종합한도 조정', r.combinedExcess, '카드·주택 공제 합계 2,500만 원 초과분'],
      ['소득공제 합계', r.totalDed, '', 'total'],
      ['과세표준', r.taxBase, '근로소득금액 − 소득공제 합계', 'total'],
      ['산출세액', r.calcTax, '과세표준 × 기본세율(한계세율 ' + (r.marginalRate * 100).toFixed(0) + '%) − 누진공제', 'total'],
      ['(−) 근로소득세액공제', r.earnedTaxCredit, '직장인이면 대부분 받습니다'],
      ['(−) 자녀세액공제', r.childTaxCredit, '9세 이상 기본공제 자녀 기준'],
      ['(−) 연금계좌 세액공제', r.penCredit, '연금저축·IRP 12~15%'],
      ['(−) 특별세액공제', r.specialCredit, '보장성보험·의료비·교육비·기부금'],
      ['(−) 월세 세액공제', r.rentCredit, '17% / 15%'],
      ['(−) 그 밖의 세액공제', r.etcCredit, '혼인·출산입양'],
      ['(−) 표준세액공제', r.standardCredit, '특별공제를 모두 포기할 때 13만 원'],
      ['세액공제 합계', r.creditTotal, '', 'total'],
      ['결정세액 (국세)', r.nationalTax, '산출세액 − 세액공제 합계'],
      ['(+) 지방소득세', r.localTax, '결정세액의 10%'],
      ['총 결정세액', r.totalTax, '국세 + 지방소득세', 'total'],
      ['기납부세액', r.paidTotal, r.hasPaid ? '소득세 + 지방소득세(소득세×10%)' : '기납부 소득세를 입력하면 채워집니다'],
      ['예상 환급액 (+환급 / −추납)', r.hasPaid ? r.refund : 0, r.hasPaid ? (r.refund >= 0 ? '돌려받을 세금' : '더 낼 세금') : '기납부 소득세 미입력', 'total']
    ];
    var html = '';
    for (var k = 0; k < rows.length; k++) {
      var row = rows[k];
      var cls = row[3] ? ' class="' + row[3] + '"' : '';
      var amt = (k === rows.length - 1 && !r.hasPaid) ? '—' : won(row[1]);
      html += '<tr' + cls + '><td>' + row[0] + '<div class="note">' + row[2] + '</div></td><td class="amt">' + amt + '</td></tr>';
    }
    $('flowBody').innerHTML = html;

    // 절세 여력
    var tips = [];
    // 연금계좌
    if (r.gross > 0 && r.penRoom > 0) {
      tips.push({ on: true, t: '연금저축·IRP 한도 채우기', amt: won(r.penRoom),
        d: '12월 31일까지 더 넣으면 세액공제 ' + won(r.penRoomCredit) + ' 증가 (지방소득세 포함 약 ' + won(r.penRoomEffect) + ' 절세, 결정세액 한도 내)' });
    } else if (r.gross > 0) {
      tips.push({ on: false, t: '연금저축·IRP', amt: '한도 충족',
        d: '연금저축 600만 원 + IRP 300만 원 = 900만 원 한도를 이미 채웠습니다.' });
    }
    // 카드 문턱
    if (r.gross > 0) {
      if (r.cardGap > 0) {
        tips.push({ on: true, t: '카드 25% 문턱 넘기기', amt: '남은 ' + won(r.cardGap),
          d: '총급여의 25%(' + won(r.cardThreshold) + ')까지 이 금액이 부족합니다. 12월 31일까지 이만큼 더 쓰면 그 초과분부터 공제가 시작됩니다.' });
      } else {
        tips.push({ on: false, t: '카드 25% 문턱', amt: '이미 넘음',
          d: '연간 사용액 ' + won(r.cardTotal) + '으로 문턱(' + won(r.cardThreshold) + ')을 넘었습니다.' });
      }
      if (r.cardRoom > 0) {
        tips.push({ on: true, t: '카드 공제 한도까지 채우기', amt: '여력 ' + won(r.cardRoom),
          d: '체크카드·현금영수증(30%)으로 채우면 소득공제가 늘어 세금이 약 ' + won(r.cardRoomTaxEffect) + ' 줄어듭니다(한계세율 기준).' });
      } else {
        tips.push({ on: false, t: '카드 공제 한도', amt: '한도 충족',
          d: '올해 받을 수 있는 최대 한도(' + won(r.cardMaxLimit) + ')를 모두 채웠습니다.' });
      }
    }
    tips.push({ on: false, t: '의료비·기부금 연말 결제', amt: '15%',
      d: '간소화자료에 잡히는 의료비·기부금은 지출액의 15%가 세금에서 빠집니다(의료비는 총급여 3% 초과분부터).' });

    var th = '';
    for (var t = 0; t < tips.length; t++) {
      th += '<div class="tip' + (tips[t].on ? ' on' : '') + '"><p class="t">' + tips[t].t + ' <span class="amt">' + tips[t].amt + '</span></p><p class="d">' + tips[t].d + '</p></div>';
    }
    $('tipsBody').innerHTML = th;
    $('flowSection').hidden = !(r.gross > 0);
    $('tipsSection').hidden = !(r.gross > 0);
  }

  function formatAll() {
    var ids = ['gross','paidTax','insPen','insHealth','cardCredit','cardDebit','cardMarket','cardTransit','cardCulture',
      'housingSave','housingLoan','penSaving','penIrp','insurance','medSelf','medFam','medInfert','medPrem',
      'eduSelf','eduKids','eduUni','donation','donationSpecial','rent'];
    for (var k = 0; k < ids.length; k++) {
      var el = $(ids[k]);
      if (el) el.value = comma(el.value);
    }
  }

  var SAMPLE = {
    gross: '52000000', paidTax: '560000', insPen: '1950000', insHealth: '2300000',
    famCount: '3', oldCount: '0', disCount: '0', meType: 'none', child20: '1', child9: '1', birthCount: '0', marriage: false,
    cardCredit: '14000000', cardDebit: '6400000', cardMarket: '800000', cardTransit: '700000', cardCulture: '250000',
    housingSave: '2400000', housingLoan: '12000000',
    penSaving: '3000000', penIrp: '1000000', insurance: '1000000', medSelf: '400000', medFam: '1400000',
    medInfert: '0', medPrem: '0', eduSelf: '0', eduKids: '2000000', eduKidsN: '1', eduUni: '0', eduUniN: '0',
    donation: '100000', donationSpecial: '0', rent: '0', rentOk: false
  };

  function applySample() {
    var f = ['gross','paidTax','insPen','insHealth','famCount','oldCount','disCount','meType','child20','child9','birthCount','marriage',
      'cardCredit','cardDebit','cardMarket','cardTransit','cardCulture','housingSave','housingLoan',
      'penSaving','penIrp','insurance','medSelf','medFam','medInfert','medPrem','eduSelf','eduKids','eduKidsN','eduUni','eduUniN',
      'donation','donationSpecial','rent','rentOk'];
    for (var k = 0; k < f.length; k++) {
      var el = $(f[k]); if (!el) continue;
      if (el.type === 'checkbox') el.checked = !!SAMPLE[f[k]];
      else el.value = SAMPLE[f[k]];
    }
    formatAll(); render();
  }

  function reset() {
    var form = $('calcForm');
    if (form) form.reset();
    var txt = form.querySelectorAll('input[type=text]');
    for (var k = 0; k < txt.length; k++) txt[k].value = '';
    render();
  }

  function init() {
    var form = $('calcForm');
    if (form) {
      form.addEventListener('input', function (e) {
        if (e.target && e.target.type === 'text') e.target.value = comma(e.target.value);
        render();
      });
      form.addEventListener('change', render);
      form.addEventListener('submit', function (e) { e.preventDefault(); render(); });
    }
    $('btnSample').addEventListener('click', applySample);
    $('btnReset').addEventListener('click', reset);
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
