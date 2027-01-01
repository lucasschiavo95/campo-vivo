# Arquitetura e design — Campo Vivo

## Arquitetura do produto
Frontend React 19 + TypeScript + Vite e Tailwind CSS; backend Express/tRPC e Drizzle ORM sobre MySQL gerenciado. Better Auth fornece sessões próprias da aplicação e persiste usuários, sessões, contas e verificações no mesmo banco, usando o adaptador Drizzle/MySQL. Resend envia email de verificação e reset de senha somente no servidor, com credenciais em variáveis de ambiente e transporte falso nos testes. O login por email e senha está ativo; o cadastro continua bloqueado por configuração até credenciais/remetente serem configurados e o usuário decidir habilitá-lo. A interface permite solicitar e concluir a redefinição de senha sem expor tokens fora do fluxo do link. O segredo Better Auth e a URL pública da aplicação são variáveis do ambiente do servidor.

A tabela `farm_records` guarda `recordType`, `title`, `details` e datas de controle. Cada consulta, criação, atualização e remoção deriva o `ownerUserId` exclusivamente do `user.id` da sessão Better Auth validada pelo servidor; nenhum campo de proprietário é aceito do navegador. A tabela é compartilhada pelo aplicativo, mas cada conta vê e altera somente seus próprios registros. Não há seed: o banco começa vazio. Equipes e compartilhamento entre usuários ficam fora do primeiro escopo.

A tabela legada `users` e o identificador antigo permanecem sem uso, sem limpeza destrutiva e sem associação automática por email. A verificação agregada mais recente encontrou 1 perfil legado e 0 registros em `farm_records`; portanto nenhum registro rural precisa ser reatribuído na troca atual. Migrações são versionadas em `drizzle/`, verificadas em banco isolado e não são executadas em produção nesta tarefa.

As integrações de IA, mapas e armazenamento ainda chamam os serviços atuais. Sua substituição fica pendente dos provedores que o usuário especificará; não remover wrappers, recursos de interface ou variáveis dessas funções nesta etapa.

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
- `client/src/pages/Home.tsx`: shell do dashboard, categorias e formulários; `client/src/components/AuthScreen.tsx` e páginas de recuperação: login, solicitação e conclusão do reset.
- `client/src/data/farm.ts` e `shared/farm.ts`: tipos e estrutura de campos.
- `server/farmRecords.ts`: rotas tRPC protegidas de CRUD, escopadas por `user.id`.
- `server/_core/auth.ts`: configuração Better Auth, banco, sessão e callbacks de email; `server/_core/email.ts`: transporte Resend encapsulado e injetável nos testes.
- `drizzle/schema.ts` e `drizzle/`: esquema e migrações persistentes.
- `client/public/manus-routes.json`: manifesto da rota inicial.
