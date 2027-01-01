# Requisitos — Campo Vivo

## Objetivo
Dashboard web em português para gestão de fazenda. Registros operacionais devem persistir em banco gerenciado e ser acessíveis somente pela conta autenticada que os criou.

## Capacidades
- Visão geral calculada dos registros salvos de safra, talhões, operações, estoque, máquinas, equipe e finanças.
- Criar, listar, corrigir e remover registros dessas categorias; pesquisas e alertas de estoque usam os dados guardados.
- Login Manus obrigatório antes de consultar ou modificar registros. APIs validam a sessão no servidor e aplicam escopo por `openId` do usuário.
- Clima informa indisponibilidade até que uma fonte meteorológica real seja conectada. Não exibir previsão inventada.
- Dashboard responsivo, com feedback de falha e recarga de dados após salvar/remover.

## Privacidade, integridade e limites
- Sem dados de exemplo ou carregamento de sementes no banco. A conta começa vazia; indicadores refletem somente registros que o usuário cadastrou.
- Banco MySQL gerenciado por projeto, compartilhado entre ambiente de desenvolvimento e publicação; os registros do aplicativo são separados por `ownerOpenId` em cada operação de leitura e alteração.
- Dados persistidos são vinculados à identidade Manus e não são compartilhados com outras contas nesta versão. Não há seleção de propriedade, equipe/tenant compartilhado ou integração externa.
- A inclusão e a remoção devem mostrar feedback; remoção exige confirmação.
- Clima, localização automática, georreferenciamento, automação e integrações contábeis não estão implementados.
