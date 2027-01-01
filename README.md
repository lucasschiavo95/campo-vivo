# Campo Vivo — Gestão Rural

Aplicação web em português para gestão de fazendas. O frontend usa React, TypeScript e Vite; o backend usa Express, tRPC, Drizzle ORM e MySQL.

## Desenvolvimento e verificações

- `pnpm dev`: iniciar o servidor de desenvolvimento (porta `PORT`, padrão 3000).
- `pnpm check`: validar tipos TypeScript.
- `pnpm test`: executar os testes automatizados.
- `pnpm build` / `pnpm start`: compilar e servir a aplicação.
- `pnpm db:migrate`: aplicar apenas migrações aprovadas no banco apontado por `DATABASE_URL`.

## Configuração

Copie `.env.example` para o ambiente do servidor e preencha as variáveis. MySQL usa `DATABASE_URL` e, quando aplicável, `DB_SSL_CA`; o runtime valida o certificado TLS. Better Auth usa `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL` e, em ambientes com mais de um host, `BETTER_AUTH_ALLOWED_HOSTS`.

Login por email e senha está implementado, mas o cadastro permanece bloqueado até que um provedor real de email seja selecionado e integrado. Não há mensagens de verificação ou recuperação simuladas. A autenticação e os registros de fazenda usam tabelas e IDs separados dos perfis legados; não há associação automática por email.

As integrações atuais de mapas, IA e armazenamento continuam disponíveis temporariamente até que seus provedores substitutos sejam indicados. `server/_core/publicConfig.ts` expõe apenas URL e chave de navegador do mapa; credenciais privadas permanecem no servidor.

O arquivo `client/public/manus-routes.json` lista rotas estáveis usadas pelo ambiente de Preview e deve acompanhar mudanças de rotas.
