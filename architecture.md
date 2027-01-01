# Arquitetura e design — Campo Vivo

## Arquitetura do produto
Frontend React 19 + TypeScript + Vite e Tailwind CSS no starter Web React/Express/tRPC/Drizzle. Backend Express/tRPC usa autenticação Manus fornecida pelo starter e acesso a MySQL gerenciado por Drizzle. A declaração do projeto habilita `server:true` e `database:true`; o runtime usa `pnpm dev`. Migrações Drizzle são versionadas em `drizzle/` e aplicadas antes da inicialização com dados.

A tabela `farm_records` guarda `recordType`, `title`, `details` JSON e datas de controle. Cada consulta, inserção, atualização e remoção deriva o `ownerOpenId` exclusivamente da sessão validada pelo middleware `protectedProcedure`; não aceita propriedade enviada pelo navegador. O cliente só recebe campos não sensíveis. A tabela é compartilhada pelo aplicativo, mas cada usuário vê e altera somente seus próprios registros. Não há seed: o banco começa vazio. Equipes e compartilhamento entre usuários ficam fora deste primeiro escopo.

## Design
- **Movimento:** console de gestão rural contemporâneo, voltado a trabalho operacional, sem estética de landing page.
- **Princípios:** informação acionável, números legíveis, status com texto, densidade equilibrada e adaptação para telas pequenas.
- **Cor:** verde-pinho próprio `#174C38` para confiança e ações; fundo palha-claro para conforto; âmbar/vermelho reservados a atenção.
- **Layout:** navegação lateral escura, cabeçalho contextual, painéis práticos e tabelas responsivas; menu se recolhe em telas pequenas.
- **Elementos assinatura:** marca CV/sulco e folha, selos de estado, barras finas de progresso e cartões limpos.
- **Interação:** feedback breve, salvar com atualização do cache, confirmação para exclusão e ausência de qualquer número não derivado de registros salvos.
- **Animação:** transições curtas e respeito a `prefers-reduced-motion`.
- **Tipografia:** sans-serif de sistema, títulos compactos e KPIs destacados.
- **Essência:** gestão clara e prática para acompanhar o que foi registrado no campo e na fazenda. Personalidade confiável, prática e direta.

## Organização
- `client/src/pages/Home.tsx`: shell do dashboard, login, telas de categoria e formulários.
- `client/src/data/farm.ts` e `shared/farm.ts`: tipos e estrutura de campos.
- `server/farmRecords.ts`: rotas tRPC protegidas de CRUD.
- `drizzle/schema.ts` e `drizzle/`: esquema e migrações persistentes.
- `client/public/manus-routes.json`: manifesto da rota inicial.
