import { supabase } from './supabase';

export async function getPrice(symbol: string) {
  const { data, error } = await supabase.functions.invoke('get-price', {
    body: { symbol },
  });
  if (error) throw error;
  return data.price;
}
