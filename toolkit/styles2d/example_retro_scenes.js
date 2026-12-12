// 예시: 역사편(레트로 포스터).
const TITLE1 = '알고 보면 다른 사건', TITLE2 = '1919 당밀 홍수', TOPIC = '보스턴 당밀 홍수의 진짜 원인', SOURCE = '출처: 보스턴 공공도서관, 스미스소니언';
const TAGS = { city: '1919년 1월 15일', but: '' };
const MASCOT = { hook: 'shock', city: 'think', but: 'point', outro: 'idle' };
const SCN = {
  hook: (lt, t) => P.paper() + P.sunburst(540, 980, t) + P.sun(540, 980, 300) + P.bigNum('870만 L', 540, 1000, 170, lt / 0.4, RC.cream) + P.ground(1480) + P.figure(300, 1700, 1.4, t, 'run', -1),
  city: (lt, t) => P.paper() + P.sunburst(700, 700, t, RC.mustard, 20, 0.5) + P.skyline(1300, 7) + P.factory(640, 1300, 1, t) + P.ground(1300)
    + P.figure(260, 1640, 1.2, t, 'stand', 1, { hat: 'bowler' }) + P.figure(420, 1660, 1.1, t, 'point', 1, { hat: 'cap' }) + P.newspaper(540, 640, 760, '보스턴 데일리', '거대 탱크 완공', pr(lt, 0.6, 1.1)),
  but: (lt, t) => `<rect width="1080" height="1920" fill="${RC.red}"/>` + P.sunburst(540, 960, t, '#d24a3a', 24, 1) + T('그런데 말이죠,', 540, 980, 116, RC.cream, { stroke: RC.ink, sw: 14, op: cl(lt * 4) }),
  outro: (lt, t) => P.paper() + P.waves(1350, t, RC.brown2) + P.ship(540, 1320, 1, t) + P.stamp('진짜 원인', 540, 700, pr(lt, 0.3, 0.7)),
};
