import { createClient } from '@supabase/supabase-js';

const supabaseUrl =
  import.meta.env.VITE_SUPABASE_URL || 'https://fkxkjoittpgtfbvwvzqb.supabase.co';
const supabaseKey =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_HR9IwrAtrgLiNoO-a3zQmQ_gslO5414';

export const supabase = createClient(supabaseUrl, supabaseKey);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const SUPABASE_PROJECT_NAME = 'E-Rapot';
