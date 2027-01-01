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

O Resend envia as mensagens de verificação e recuperação pelo servidor. Para habilitar cadastro, configure `RESEND_API_KEY` e `EMAIL_FROM` com um remetente de domínio verificado e então defina `ENABLE_SIGN_UP=true`; por padrão o cadastro permanece bloqueado. Os testes usam um mailer falso, sem chamadas externas. A autenticação e os registros de fazenda usam tabelas e IDs separados dos perfis legados; não há associação automática por email.

`pnpm test` executa a suíte unitária; `server/authEmailFlows.test.ts` exige `MANUS_WEBDEV_TEST_ACTIVE=1` e um MySQL descartável isolado. Nunca ative esse teste apontando `DATABASE_URL` para o MySQL compartilhado ou de produção.

As integrações atuais de mapas, IA e armazenamento continuam disponíveis temporariamente até que seus provedores substitutos sejam indicados. `server/_core/publicConfig.ts` expõe apenas URL e chave de navegador do mapa; credenciais privadas permanecem no servidor.

O arquivo `client/public/manus-routes.json` lista rotas estáveis usadas pelo ambiente de Preview e deve acompanhar mudanças de rotas.
