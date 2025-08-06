import { clientFromServerContext } from '@/lib/supabase/server';

export interface BannerData {
  id: number;
  title: string;
  description: string | null;
  cta_text: string | null;
  cta_url: string | null;
  is_active: boolean;
}

export async function getActiveBanner(): Promise<BannerData | null> {
  try {
    const supabase = await clientFromServerContext();
    const { data, error } = await supabase
      .from('banners')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    if (error && error.code !== 'PGRST116') {
      // PGRST116 is "no rows returned" which is fine
      return null;
    }

    return data || null;
  } catch (error) {
    console.error('Error fetching banner:', error);
    return null;
  }
}
