// --- ARQUIVO DE CONFIGURAÇÃO DE CREDENCIAIS ---

const env = (import.meta as any)?.env;

// Exporta as variáveis para serem usadas em outros lugares, como no supabaseClient.
export const VITE_SUPABASE_URL = env?.VITE_SUPABASE_URL;
export const VITE_SUPABASE_ANON_KEY = env?.VITE_SUPABASE_ANON_KEY;

const credentialsMissing = !VITE_SUPABASE_URL || !VITE_SUPABASE_ANON_KEY;

// Força o modo de preview se as credenciais estiverem faltando.
export const IS_PREVIEW_MODE = credentialsMissing;

// Fornece feedback claro no console sobre o modo de operação.
if (IS_PREVIEW_MODE) {
    console.warn(
        '%cAVISO: MODO DE PREVIEW ATIVADO',
        'color: yellow; font-weight: bold; font-size: 14px;',
        '\nAs credenciais do Supabase não foram encontradas ou estão incompletas.' +
        '\nA aplicação usará dados de exemplo e não se conectará a um banco de dados real.' +
        '\n\nPara ativar o MODO AO VIVO:' +
        '\n1. Crie um arquivo `.env` na raiz do projeto.' +
        '\n2. Adicione as variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY.' +
        '\n3. Reinicie o servidor de desenvolvimento para aplicar as alterações.'
    );
} else {
    console.log(
        '%cSUCESSO: MODO AO VIVO ATIVADO',
        'color: lightgreen; font-weight: bold; font-size: 14px;',
        '\nConectando ao Supabase. As operações serão realizadas no banco de dados.'
    );
}