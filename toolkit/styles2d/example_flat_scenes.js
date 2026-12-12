// 예시: 과학편(플랫 벡터). 장면 이름은 timeline.json의 scenes[].name과 같아야 한다.
const TITLE1 = '알고 보면 다른 과학', TITLE2 = '달이 사라지면?', TOPIC = '달이 사라지면 생기는 일', SOURCE = '출처: NASA, 사이언티픽 아메리칸';
const TAGS = { tide: '밀물·썰물', but: '' };
const MASCOT = { hook: 'point', tide: 'think', but: 'shock', outro: 'idle' };
const SCN = {
  hook: (lt, t) => F.space(t, 11) + F.moon(780, 760, 170, t, { dissolve: 1 }) + F.earth(540, 2350, 960, t, 'eh') + F.astronaut(330, 1050 + 40, 1.5, t, 'point'),
  tide: (lt, t) => F.lab(t, 3) + F.person(300, 1500, 1.5, t, lt < 1.5 ? 'point' : 'shrug', { hairStyle: 'bob', glasses: true, shirt: '#ff8a5b' })
    + F.bars(560, 1000, 420, 380, [100, 30], ['지금', '달 없음'], lt, 1) + F.bigNum('-70%', 770, 560, 140, lt, 1.0),
  but: (lt, t) => `<rect width="1080" height="1920" fill="#1f4fd8"/>` + F.glow(540, 900, 400, '#5fd0ff', 0.4) + T('그런데 말이죠,', 540, 960, 120, '#fff', { stroke: '#0b0f26', sw: 14, op: cl(lt * 4) }),
  outro: (lt, t) => F.space(t, 21) + F.earth(540, 1150, 380, t, 'eo') + F.moon(860, 520, 90, t) + F.arrow(760, 600, 650, 820, lt / 0.8),
};
