export type Candle = {
  open: number;
  close: number;
  high: number;
  low: number;
};

// Deterministic PRNG so the chart is stable across renders/previews.
function mulberry32(seed: number) {
  let a = seed;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const CANDLE_COUNT = 40;

// 上证指数风格的下跌走势：缓慢阴跌 → 加速 → 崩盘砸到底板。
export function generateCandles(): Candle[] {
  const rand = mulberry32(20261029);
  const candles: Candle[] = [];
  let prevClose = 3445;

  for (let i = 0; i < CANDLE_COUNT; i++) {
    let drift: number;
    if (i < 26) {
      drift = -4 - rand() * 9; // 缓慢阴跌
    } else if (i < 34) {
      drift = -13 - rand() * 17; // 加速下行
    } else {
      drift = -30 - rand() * 42; // 崩盘
    }

    // 阴跌阶段偶尔反弹一根阳线（A股里红=涨，绿=跌）
    if (i < 20 && rand() > 0.74) {
      drift = 4 + rand() * 8;
    }

    const open = prevClose;
    const close = open + drift;
    const bodyHi = Math.max(open, close);
    const bodyLo = Math.min(open, close);

    const upperWick = rand() * (i < 34 ? 10 : 6);
    const lowerWick =
      i >= 34 ? 30 + rand() * 55 : i >= 26 ? 14 + rand() * 16 : rand() * 10;

    candles.push({
      open,
      close,
      high: bodyHi + upperWick,
      low: bodyLo - lowerWick,
    });
    prevClose = close;
  }

  // 最后一根：细长箱体，直接砸向城市底板（长阴线 + 极长下影线）
  const last = candles[CANDLE_COUNT - 1];
  last.open = candles[CANDLE_COUNT - 2].close;
  last.close = last.open - 100;
  last.high = last.open + 6;
  last.low = last.close - 130;

  return candles;
}

export function priceBounds(candles: Candle[]) {
  let max = -Infinity;
  let min = Infinity;
  for (const c of candles) {
    max = Math.max(max, c.high);
    min = Math.min(min, c.low);
  }
  return { max, min };
}
