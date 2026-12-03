import { createClient } from '@supabase/supabase-js'

// 默认值就是你给的 Supabase 项目，本地和 Cloudflare 部署都能直接跑。
// 想换成环境变量时，设置 VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY 即可覆盖。
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://fxvtwammborltzquntla.supabase.co'
const supabaseAnonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY || 'sb_publishable_4dDIl5ag95CjGX8FUS_WzQ_8jVngsqC'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
