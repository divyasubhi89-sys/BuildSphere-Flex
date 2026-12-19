
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://plozflfrhzbgtpxqlmuy.supabase.co'

const supabasePublishableKey = 'sb_publishable_uLZotHABCX783JvaYYNwCA_al6PwPQe'

export const supabase = createClient(
  supabaseUrl,
  supabasePublishableKey
)
