
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://zvphmbgpnnfmlfyhmcvg.supabase.co';
const supabaseKey = 'sb_publishable_g6KEOlUq27RAe10ubZzI0A_NrHmOaRH';

export const supabase = createClient(supabaseUrl, supabaseKey);
