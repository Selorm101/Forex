// Relative Strength Index
export function calculateRSI(closes: number[], period = 14): number | null {
  if (closes.length < period + 1) return null;

  let gains = 0;
  let losses = 0;

  for (let i = closes.length - period; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1];
    if (diff >= 0) gains += diff;
    else losses -= diff;
  }

  const avgGain = gains / period;
  const avgLoss = losses / period;

  if (avgLoss === 0) return 100;

  const rs = avgGain / avgLoss;
  const rsi = 100 - 100 / (1 + rs);
  return rsi;
}

// Exponential Moving Average
function ema(values: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const emaArray: number[] = [values[0]];
  for (let i = 1; i < values.length; i++) {
    emaArray.push(values[i] * k + emaArray[i - 1] * (1 - k));
  }
  return emaArray;
}

// MACD: returns macd line, signal line, and histogram (latest values)
export function calculateMACD(
  closes: number[],
  fastPeriod = 12,
  slowPeriod = 26,
  signalPeriod = 9
): { macd: number; signal: number; histogram: number } | null {
  if (closes.length < slowPeriod + signalPeriod) return null;

  const fastEMA = ema(closes, fastPeriod);
  const slowEMA = ema(closes, slowPeriod);

  const macdLine = fastEMA.map((v, i) => v - slowEMA[i]);
  const signalLine = ema(macdLine, signalPeriod);

  const latestMACD = macdLine[macdLine.length - 1];
  const latestSignal = signalLine[signalLine.length - 1];
  const histogram = latestMACD - latestSignal;

  return { macd: latestMACD, signal: latestSignal, histogram };
}

// Simple bias interpretation combining both indicators
export function getBias(rsi: number | null, macd: { histogram: number } | null): {
  label: 'Bullish' | 'Bearish' | 'Neutral';
  confidence: number; // 0-100
} {
  if (rsi === null || macd === null) {
    return { label: 'Neutral', confidence: 0 };
  }

  let score = 0; // -2 to +2
  if (rsi > 70) score -= 1;
  else if (rsi < 30) score += 1;

  if (macd.histogram > 0) score += 1;
  else if (macd.histogram < 0) score -= 1;

  const confidence = Math.min(100, Math.abs(score) * 40 + 20);

  if (score > 0) return { label: 'Bullish', confidence };
  if (score < 0) return { label: 'Bearish', confidence };
  return { label: 'Neutral', confidence: 20 };
}
