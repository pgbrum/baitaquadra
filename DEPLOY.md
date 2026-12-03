# Deploy: front na Vercel + API no Render

```
navegador ──► Vercel (Angular)  ──/api/*──►  Render (API .NET, Docker)  ──►  Supabase (Postgres)
```

O front sempre chama `/api` no próprio domínio. A Vercel repassa essas chamadas para a API no
Render (`vercel.json`), então não há CORS nem URL de API diferente por ambiente.
Depois de configurado, **cada push no GitHub publica front e API sozinhos**.

## 1. API no Render

1. Entre em <https://render.com> com a conta do GitHub.
2. **New → Blueprint** e escolha o repositório `pgbrum/baitaquadra` e o branch que vai para produção.
   O Render lê o [`render.yaml`](render.yaml) e cria o serviço `baitaquadra-api` (Docker, plano free).
3. Ele vai pedir o valor de **`ConnectionStrings__Supabase`**: cole a mesma connection string do
   Supabase usada no `dotnet user-secrets` (Session pooler, porta 5432).
   A chave do JWT (`Jwt__Chave`) é gerada pelo próprio Render.
4. Aguarde o deploy e abra `https://<seu-servico>.onrender.com/api/health` — deve responder `{"status":"ok"}`.
5. Se o endereço do serviço **não** for `https://baitaquadra-api.onrender.com` (o nome pode já estar em uso),
   troque o destino da primeira regra em [`vercel.json`](vercel.json) pelo endereço real e faça push.

## 2. Front na Vercel

1. Entre em <https://vercel.com> com a conta do GitHub.
2. **Add New → Project** e importe `pgbrum/baitaquadra`. Deixe a raiz do projeto (`./`):
   build, pasta de saída e redirecionamentos já vêm do `vercel.json`.
3. Em **Settings → Git → Production Branch**, use o mesmo branch escolhido no Render.
4. Abra o endereço `https://<projeto>.vercel.app` e entre com o admin.

## Bom saber

- **Plano free do Render dorme** após 15 min sem uso; o primeiro acesso depois disso leva ~30–60 s
  (se a primeira tela der erro de conexão, aguarde e tente de novo). O plano pago não dorme.
- **Supabase free pausa** o projeto após ~7 dias sem nenhum acesso; reative pelo painel se acontecer.
- Em produção a API **não** recria tabelas nem dados de exemplo (`Database:AplicarSchema` e `Seed` ficam
  desligados). Mudanças futuras no `schema.sql` precisam ser rodadas no SQL Editor do Supabase.
- Troque a senha do admin (`admin123`) em **Configurações** assim que publicar.
- Fuso: o container roda em `America/Sao_Paulo`, igual aos horários das reservas.

## Desenvolvimento local (continua igual)

```powershell
dotnet run --project backend/BaitaQuadra.Api --launch-profile http
```
```powershell
npm start
```

O `ng serve` repassa `/api` para `http://localhost:5080` ([`proxy.conf.json`](proxy.conf.json)).
