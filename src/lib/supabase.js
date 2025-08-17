import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://xktprpguxerqyqtjgfyw.supabase.co'
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhrdHBycGd1eGVycXlxdGpnZnl3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTE2MjgyNjYsImV4cCI6MjA2NzIwNDI2Nn0.GERTOrFJYzOpB80QtZXrxfRPLlKKIz7deWfFOVVtN2c'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
})
