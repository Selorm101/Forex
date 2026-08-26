import { supabase } from './supabase';
import { withCache } from './requestCache';

export async function getHistory(symbol: string): Promise<number[]> {
  return withCache(`history:${symbol}`, 300000, async () => {
    const { data, error } = await supabase.functions.invoke('get-history', {
      body: { symbol },
    });
    if (error) throw error;
    return data.closes;
  });
}
