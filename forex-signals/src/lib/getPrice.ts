import { supabase } from './supabase';
import { withCache } from './requestCache';

export async function getPrice(symbol: string) {
  return withCache(`price:${symbol}`, 30000, async () => {
    const { data, error } = await supabase.functions.invoke('get-price', {
      body: { symbol },
    });
    if (error) throw error;
    return data.price;
  });
}
