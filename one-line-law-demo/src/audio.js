// 사운드 5종 — 첫 사용자 클릭 이후 재생, 기본 -6 dB(≈0.501), M 음소거

const SOUNDS = ['sfx_season_bell', 'sfx_law_stamp', 'sfx_coin', 'sfx_munch', 'sfx_riot'];

export class Sfx {
  constructor() {
    this.muted = false;
    this.unlocked = false;
    this.volume = Math.pow(10, -6 / 20); // -6 dB
    this.log = []; // 테스트·검증용 재생 기록
    this.cache = {};
  }

  preload() {
    for (const name of SOUNDS) {
      try {
        const a = new Audio(`assets/sfx/${name}.wav`);
        a.preload = 'auto';
        this.cache[name] = a;
      } catch (e) {
        /* ignore */
      }
    }
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
  }

  play(name) {
    this.log.push({ name, t: performance.now() / 1000, muted: this.muted });
    if (this.log.length > 500) this.log.splice(0, 200);
    if (this.muted || !this.unlocked) return;
    try {
      const base = this.cache[name];
      const a = base ? base.cloneNode(true) : new Audio(`assets/sfx/${name}.wav`);
      a.volume = this.volume;
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    } catch (e) {
      /* 헤드리스 등 오디오 장치 없는 환경 무시 */
    }
  }
}
