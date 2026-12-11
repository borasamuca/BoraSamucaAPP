# BoraSamuca

Guia digital gratuito de viagens, estradas, destinos e experiências.
*Bora descobrir onde essa estrada vai dar.*

Aplicativo web responsivo (mobile first) e instalável como PWA, com área pública sem cadastro e painel administrativo protegido.

## Como rodar

```bash
npm install
npm run dev
```

Abra `http://localhost:5173`. Sem configuração, o app roda em **modo demonstração**: os dados ficam no navegador e o painel (`/admin`) aceita o login de demonstração exibido na tela de entrada. Use esse modo para conhecer o produto; para publicar de verdade, conecte o Supabase.

## Conectar o banco (Supabase)

1. Crie um projeto em supabase.com.
2. No **SQL Editor**, execute `supabase/migrations/20261210000000_schema.sql` (tabelas, regras de segurança RLS e bucket de imagens `media`).
3. (Opcional) Execute `supabase/seed.sql` para carregar o conteúdo de demonstração. Ele é regenerado com `npm run seed:sql`.
4. Crie o primeiro administrador:
   - Em **Authentication → Users**, adicione um usuário com e-mail e senha.
   - No SQL Editor:
     ```sql
     insert into public.administradores (id, nome, email)
     select id, 'Seu nome', email from auth.users where email = 'seu@email.com';
     ```
5. Copie `.env.example` para `.env` e preencha `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (Project Settings → API Keys). A URL é `https://<código>.supabase.co`, e o código aparece no endereço do painel (`supabase.com/dashboard/project/<código>`). Na chave, use a **publishable** (`sb_publishable_…`) ou a antiga **anon public** (`eyJ…`).

### Na Vercel (site publicado e prévias dos PRs)

Os valores não ficam no GitHub: eles são cadastrados na Vercel.

1. Em **Project → Settings → Environment Variables**, adicione `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`, marcando **Production** e **Preview**.
2. Faça um novo deploy (**Deployments → ⋯ → Redeploy**). As variáveis só entram no app a partir do próximo build.
3. Para conferir: se a faixa "Demonstração" sumiu do topo e o login do `/admin` pede o seu e-mail, o app está lendo do Supabase.

A *anon key* é pública por definição. Quem protege os dados são as políticas RLS: visitantes só leem o que está **publicado** e não conseguem escrever nada; somente administradores ativos criam, editam, excluem e enviam imagens. **Nunca** coloque a `service_role` key no frontend.

## Mapas

Por padrão o mapa usa OpenStreetMap (sem chave). Para usar o Mapbox (estilo outdoors, busca de lugares e cálculo de distância/tempo por estrada no mapa), informe um **token público** (`pk.…`) em `VITE_MAPBOX_TOKEN` e restrinja-o à URL do site no painel do Mapbox. A camada satélite usa imagens da Esri. O botão "Como chegar" abre o Google Maps (e o Waze na página do destino); não há navegação GPS própria.

## Publicação

```bash
npm run build
```

Gera `dist/` com `sitemap.xml` e `robots.txt` (se o Supabase estiver no `.env`, o sitemap lista os conteúdos publicados do banco). Configure `VITE_SITE_URL` com o domínio final. Já há regras de SPA para Vercel (`vercel.json`) e Netlify (`public/_redirects`).

## Estrutura

```
src/
  pages/        páginas públicas (Início, Explorar, Mapa, Destino, Rotas, Dicas, Mais, Busca, Favoritos…)
  admin/        painel administrativo (bundle separado, carregado só em /admin)
  components/   componentes reutilizáveis (cards, busca, mapa, galeria, SEO, estados)
  services/     camada de dados: interface única + provedores Supabase e demonstração
  hooks/        dados com cache, favoritos locais, histórico de busca, geolocalização, PWA
  lib/          utilidades (busca aproximada, mapas, compressão de imagens, formatação)
  data/seed.ts  conteúdo de demonstração (marcado como tal)
supabase/       migração SQL (schema + RLS + storage) e seed
scripts/        sitemap e geração do seed SQL
```

As páginas nunca acessam o banco direto: tudo passa por `services/api.ts`, o que facilita trocar ou expandir o backend.

## Funcionalidades

- **Público, sem login:** página inicial, explorar com filtros (categoria, estado, cidade, experiência, ordenação) e carregamento progressivo, mapa interativo (pins, filtros, localização, satélite, destinos próximos, consulta de rota), páginas de destino, rotas e artigos.
- **Busca global** com sugestões, tolerância a erros de digitação, acentos ignorados, histórico local e tela de resultados por tipo.
- **Favoritos** salvos apenas no aparelho (sem sincronização).
- **Painel:** dashboard, CRUD de destinos, rotas, artigos (editor formatado com imagens) e categorias (ícone, descrição, ordem), publicar/despublicar, destaques, gestão da página inicial e das informações institucionais, upload de imagens com compressão automática (WebP).
- **SEO:** URLs amigáveis, título/descrição/Open Graph/Twitter por página, canonical, JSON-LD (WebSite, TouristAttraction, TouristTrip, Article), sitemap e robots.
- **PWA:** manifesto, ícones e service worker que guarda apenas os arquivos do app. Os conteúdos **não** ficam disponíveis offline, e o app avisa quando está sem conexão.
- **Acessibilidade:** navegação por teclado, link "pular para o conteúdo", textos alternativos, áreas de toque ≥ 44 px, `prefers-reduced-motion`.

## Regras de conteúdo

- Todo conteúdo de exemplo tem `demo = true` e aparece com o selo "Demonstração".
- Informações úteis, distâncias, tempos e condições de estrada só aparecem quando cadastradas. Condição de estrada exige a data da informação (garantido também no banco).
- Sem foto cadastrada, o app mostra uma capa ilustrada da categoria, em vez de uma foto genérica que poderia ser confundida com o local.

## Observações

- A logo foi redesenhada em SVG a partir da referência visual. Para usar o arquivo oficial, envie-o em **Painel → Configurações → Logo oficial**.
- É um SPA: o Google renderiza JavaScript e indexa as páginas, mas algumas redes sociais leem só o HTML inicial ao gerar a prévia de links. Para prévias perfeitas por página, o próximo passo é pré-renderizar as rotas públicas (por exemplo, migrando para um framework com SSR ou usando um serviço de prerender).
