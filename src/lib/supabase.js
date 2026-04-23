import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://mdyjvbfjtstfvjrhwans.supabase.co'
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1keWp2YmZqdHN0ZnZqcmh3YW5zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY4NjkyNjYsImV4cCI6MjA5MjQ0NTI2Nn0.5V0SPkce0LbykYRetJTM6QXybBKQJsM6y9fpfpx0Jok'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
