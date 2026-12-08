import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://jnldwxoipztxqulzvevb.supabase.co";
const supabaseKey = "sb_publishable_y4n-fooW3Lb9y7LyKe8ITA_-gTNXJzZ";

export const supabase = createClient(supabaseUrl, supabaseKey);
