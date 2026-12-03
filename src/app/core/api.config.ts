// URL base do backend .NET (backend/BaitaQuadra.Api), que grava no Supabase. Ajuste para a URL publicada em produção.
export const API_URL = 'http://localhost:5080/api';

// false = todos os botões e telas falam com a API real e o banco (Supabase).
// true = modo demonstração com dados locais (core/mock), sem API nem banco.
export const USE_MOCK = false;
