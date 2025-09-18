// lib/supabaseAdmin.ts
import { createClient } from '@supabase/supabase-js'

// TODO: Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to your .env.local file
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})
