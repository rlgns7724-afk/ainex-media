// 결정적 RNG — Python 표준 random.Random(정수 시드)과 동일한 MT19937 수열을 JS로 옮긴 구현.
// (reference-sim.py 와 같은 씨앗에서 같은 맵이 나오도록 하기 위함)

const N = 624;
const M = 397;
const UPPER = 0x80000000;
const LOWER = 0x7fffffff;
const MATRIX_A = 0x9908b0df;

function bitLength(n) {
  let k = 0;
  let v = n;
  while (v > 0) {
    k += 1;
    v = Math.floor(v / 2);
  }
  return k;
}

export class PyRandom {
  constructor(seed = 0) {
    this.mt = new Uint32Array(N);
    this.index = N;
    this.seed(seed);
  }

  seed(a) {
    let n;
    if (typeof a === 'bigint') n = a < 0n ? -a : a;
    else {
      const ai = Math.trunc(Number(a));
      n = BigInt(ai < 0 ? -ai : ai);
    }
    const key = [];
    if (n === 0n) key.push(0);
    else {
      let t = n;
      while (t > 0n) {
        key.push(Number(t & 0xffffffffn));
        t >>= 32n;
      }
    }
    this._initByArray(key);
    return this;
  }

  _initGenrand(s) {
    const mt = this.mt;
    mt[0] = s >>> 0;
    for (let i = 1; i < N; i++) {
      const prev = mt[i - 1];
      mt[i] = (Math.imul(1812433253, prev ^ (prev >>> 30)) + i) >>> 0;
    }
    this.index = N;
  }

  _initByArray(key) {
    const mt = this.mt;
    this._initGenrand(19650218);
    let i = 1;
    let j = 0;
    let k = Math.max(N, key.length);
    for (; k; k--) {
      const prev = mt[i - 1];
      const x = (mt[i] ^ Math.imul(prev ^ (prev >>> 30), 1664525)) >>> 0;
      mt[i] = (x + key[j] + j) >>> 0;
      i += 1;
      j += 1;
      if (i >= N) {
        mt[0] = mt[N - 1];
        i = 1;
      }
      if (j >= key.length) j = 0;
    }
    for (k = N - 1; k; k--) {
      const prev = mt[i - 1];
      const x = (mt[i] ^ Math.imul(prev ^ (prev >>> 30), 1566083941)) >>> 0;
      mt[i] = (x - i) >>> 0;
      i += 1;
      if (i >= N) {
        mt[0] = mt[N - 1];
        i = 1;
      }
    }
    mt[0] = 0x80000000;
    this.index = N;
  }

  genrandUint32() {
    const mt = this.mt;
    if (this.index >= N) {
      let kk = 0;
      let y;
      for (; kk < N - M; kk++) {
        y = (mt[kk] & UPPER) | (mt[kk + 1] & LOWER);
        mt[kk] = (mt[kk + M] ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0)) >>> 0;
      }
      for (; kk < N - 1; kk++) {
        y = (mt[kk] & UPPER) | (mt[kk + 1] & LOWER);
        mt[kk] = (mt[kk + (M - N)] ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0)) >>> 0;
      }
      y = (mt[N - 1] & UPPER) | (mt[0] & LOWER);
      mt[N - 1] = (mt[M - 1] ^ (y >>> 1) ^ (y & 1 ? MATRIX_A : 0)) >>> 0;
      this.index = 0;
    }
    let y = mt[this.index++];
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return y >>> 0;
  }

  random() {
    const a = this.genrandUint32() >>> 5;
    const b = this.genrandUint32() >>> 6;
    return (a * 67108864.0 + b) / 9007199254740992.0;
  }

  // CPython _randommodule.c: getrandbits(k) — 32비트 이하 경로만 실사용
  getrandbits(k) {
    if (k <= 32) return this.genrandUint32() >>> (32 - k);
    const words = Math.ceil(k / 32);
    let result = 0n;
    for (let i = 0; i < words; i++) {
      result |= BigInt(this.genrandUint32()) << BigInt(32 * i);
    }
    // 상위 워드의 남는 비트 제거
    const rem = k % 32;
    if (rem) {
      const hi = words - 1;
      const word = Number(result >> BigInt(32 * hi)) & 0xffffffff;
      result = (result & ~(BigInt(0xffffffff) << BigInt(32 * hi))) | (BigInt(word >>> (32 - rem)) << BigInt(32 * hi));
    }
    return Number(result);
  }

  // _randbelow_with_getrandbits
  randbelow(n) {
    const k = bitLength(n);
    let r = this.getrandbits(k);
    while (r >= n) r = this.getrandbits(k);
    return r;
  }

  randrange(start, stop) {
    return start + this.randbelow(stop - start);
  }

  randint(a, b) {
    return this.randrange(a, b + 1);
  }

  choice(seq) {
    return seq[this.randbelow(seq.length)];
  }

  shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = this.randbelow(i + 1);
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }
}
