# Arquitetura e design — Campo Vivo

## Produto e arquitetura
Aplicação de dashboard de frontend em React 19 + TypeScript, Vite e Tailwind CSS, dentro do starter Web gerenciado React/Express/tRPC/Drizzle. Esta primeira versão é de demonstração: domínio e dados de exemplo vivem no cliente, com interações em estado React e sem integração com serviços ou banco. Não habilitar backend/database até que haja requisito de persistência definido. Manter componentes de dashboard e dados agrupados em módulos pequenos sob `client/src`.

### Direções visuais consideradas
- Console de gestão rural contemporâneo com tipografia forte e verde de campo — 0,08.
- Atlas topográfico editorial com azul cartográfico e contornos — 0,06.
- Caderno de campo industrial, monocromático e utilitário — 0,04.

### Direção escolhida: console de gestão rural contemporâneo

- **Movimento:** software de gestão operacional contemporâneo com referências discretas a sinalização agrícola e instrumentos de campo; sem estética de landing page.
- **Princípios:** informação acionável primeiro; números legíveis; status sempre acompanhado por texto; densidade equilibrada; adaptação real para telas pequenas.
- **Filosofia de cor:** verdes profundos remetem ao campo e identificam a ação primária; creme/palha mantém a tela acolhedora e reduz o brilho; âmbar e vermelho são reservados a atenção e risco. Fundo claro com contraste forte.
- **Layout:** navegação lateral fixa e escura, cabeçalho contextual e área de trabalho alinhada à esquerda; painel superior de safra/propriedade, faixas assimétricas para indicadores, clima, atividades e registros. Em telas menores, a navegação recolhe para barra superior/rolável.
- **Elementos assinatura:** marcador de talhão/cultivo em forma de selo arredondado; barras de progresso finas cor verde; painéis de status com pequeno ponto e legenda explícita.
- **Interação:** feedback curto e claro, filtros visíveis, seleção da safra persistente durante a sessão; ações locais de demonstração sem sugerir gravação no servidor.
- **Animação:** transições breves de cor e entrada suave de cartões; respeitar `prefers-reduced-motion`; sem movimento decorativo contínuo.
- **Tipografia:** sans-serif de sistema para compatibilidade; títulos compactos de peso forte, KPIs grandes, rótulos menores e nítidos.
- **Essência da marca:** um centro de comando simples para quem precisa transformar o ritmo da lavoura em decisões diárias. Personalidade: confiável, prática e conectada ao campo.
- **Voz:** direta, útil e sem jargão desnecessário. Exemplos: “A safra está no ritmo esperado.” e “Do campo ao caixa, tudo no mesmo lugar.”
- **Marca/logotipo:** monograma próprio “CV” construído com traço de sulco curvo e folha, acompanhado do wordmark Campo Vivo; não usar ícone genérico como logotipo.
- **Cor proprietária:** verde pinho `#174C38`.

## Organização prevista
- `client/src/pages/Home.tsx`: composição principal e navegação de views.
- `client/src/index.css`: tokens de cor, tipografia, layout e responsividade.
- Dados demonstrativos tipados e compartilháveis na pasta da página/componentes.
- `public/manus-routes.json`: rota raiz do dashboard.
