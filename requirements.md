# Requisitos — Campo Vivo

## Objetivo
Dashboard web em português para gestão de fazenda. Registros operacionais persistem no MySQL gerenciado e só podem ser consultados ou alterados pela conta autenticada que os criou.

## Capacidades
- Visão geral calculada dos registros salvos de safra, talhões, operações, estoque, máquinas, equipe e finanças.
- Criar, listar, corrigir e remover registros dessas categorias; pesquisas e alertas de estoque usam os dados guardados.
- Contas próprias da aplicação com Better Auth e email/senha. Resend envia email transacional pelo servidor para verificação e recuperação; se as credenciais não estiverem configuradas, não há entrega fictícia. O cadastro fica desativado por padrão e só deve ser habilitado após configurar/testar o remetente e optar explicitamente por liberá-lo; testes usam apenas um mailer falso.
- APIs validam sessão Better Auth no servidor e aplicam o escopo por `user.id` obtido da sessão, nunca por um identificador enviado pelo navegador.
- Clima informa indisponibilidade até que uma fonte meteorológica real seja conectada. Não exibir previsão inventada.
- Dashboard responsivo, com feedback de falha e recarga de dados após salvar/remover.

## Privacidade, integridade e limites
- Sem dados de exemplo ou carregamento de sementes no banco. A conta começa vazia; indicadores refletem somente registros que o usuário cadastrou.
- Banco MySQL gerenciado por projeto, compartilhado entre desenvolvimento e publicação. A tabela de registros permanece isolada por proprietário em toda leitura, criação, atualização e remoção.
- Nenhuma conta é vinculada automaticamente a um perfil anterior por email. O perfil da autenticação legada é mantido sem uso e sem alteração até uma limpeza aprovada; na última checagem agregada havia 0 registros rurais, portanto não há registros a reatribuir nesta mudança.
- IA, mapas, geração/transcrição e armazenamento continuam preservados temporariamente com as integrações existentes. Seus provedores só serão substituídos quando o usuário os indicar; não presumir fornecedores nem remover funções dependentes.
- A inclusão e a remoção devem mostrar feedback; remoção exige confirmação.
- Clima, localização automática, georreferenciamento, automação e integrações contábeis não estão implementados.
- Nenhuma publicação nem migração de produção está autorizada nesta etapa.
