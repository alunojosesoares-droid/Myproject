import { createClient } from '@supabase/supabase-js';
import { IS_PREVIEW_MODE, VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } from '../config';

// Define a variable that can hold the client or null.
let supabaseInstance: ReturnType<typeof createClient> | null = null;

// A lógica de verificação agora está centralizada em `config.ts`.
// Se não estivermos no modo de preview, as credenciais existem e podemos criar o cliente.
if (!IS_PREVIEW_MODE) {
    // As verificações em config.ts garantem que VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY são strings válidas aqui.
    supabaseInstance = createClient(VITE_SUPABASE_URL!, VITE_SUPABASE_ANON_KEY!);
}

export const supabase = supabaseInstance;
