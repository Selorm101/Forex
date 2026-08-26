import { calculateRSI, calculateMACD, getBias } from './indicators';

export type GeneratedSignal = {
  pair: string;
  price: number;
  signal_type: 'buy' | 'sell' | 'neutral';
  target: number | null;
  stopLoss: number | null;
  confidence: number;
  rsi: number | null;
  macdHistogram: number | null;
};

function stdDev(values: number[]): number {
  const mean = values.reduce((a, b) => a + b, 0) / values.length;
  const variance =
    values.reduce((a, b) => a + (b - mean) ** 2, 0) / values.length;
  return Math.sqrt(variance);
}

export function generateSignal(pair: string, closes: number[]): GeneratedSignal | null {
  if (closes.length < 30) return null;

  const price = closes[closes.length - 1];
  const rsi = calculateRSI(closes);
  const macd = calculateMACD(closes);
  const bias = getBias(rsi, macd);

  const volatility = stdDev(closes.slice(-30));

  let signal_type: 'buy' | 'sell' | 'neutral' = 'neutral';
  let target: number | null = null;
  let stopLoss: number | null = null;

  if (bias.label === 'Bullish') {
    signal_type = 'buy';
    stopLoss = price - volatility * 1.5;
    target = price + volatility * 3;
  } else if (bias.label === 'Bearish') {
    signal_type = 'sell';
    stopLoss = price + volatility * 1.5;
    target = price - volatility * 3;
  }

  return {
    pair,
    price,
    signal_type,
    target,
    stopLoss,
    confidence: bias.confidence,
    rsi,
    macdHistogram: macd?.histogram ?? null,
  };
}
