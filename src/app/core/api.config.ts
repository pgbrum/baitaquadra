// A API é chamada no mesmo endereço do site:
// - em produção, a Vercel repassa /api/* para a API no Render (veja vercel.json);
// - em desenvolvimento, o ng serve repassa /api/* para http://localhost:5080 (veja proxy.conf.json).
export const API_URL = '/api';

// false = todos os botões e telas falam com a API real e o banco (Supabase).
// true = modo demonstração com dados locais (core/mock), sem API nem banco.
export const USE_MOCK = false;
