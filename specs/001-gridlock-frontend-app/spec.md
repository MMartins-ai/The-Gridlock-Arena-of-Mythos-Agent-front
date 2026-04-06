# Feature Specification: The Gridlock Arena of Mythos — Frontend Web Application

**Feature Branch**: `001-gridlock-frontend-app`  
**Created**: 2026-04-06  
**Status**: Draft  
**Input**: User description: "Construir o frontend web do The Gridlock Arena of Mythos consumindo a API REST existente. A API já está pronta (FastAPI + MySQL + JWT). O frontend deve implementar: autenticação (register/login), CRUD de criaturas, montagem de arenas com participantes e movimentos, simulação de batalha com visualização step-by-step no grid 5×5, placar e histórico de rounds."

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Registro e Login (Priority: P1)

Um jogador novo acessa o jogo pela primeira vez. Ele vê a landing page com o título "The Gridlock Arena of Mythos" e um formulário de login. Como ainda não tem conta, clica em "Registrar", preenche username, email e senha, e é autenticado automaticamente após o registro. Nas visitas seguintes, ele faz login com email e senha e é levado ao dashboard.

**Why this priority**: É o gate de entrada para todas as funcionalidades. Sem autenticação, nenhum endpoint protegido é acessível. É o MVP mínimo absoluto.

**Independent Test**: Pode ser testado isoladamente — o jogador consegue registrar, logar, ver o dashboard e fazer logout. Entrega valor ao confirmar que o acesso funciona.

**Acceptance Scenarios**:

1. **Given** o jogador está na landing page e não possui conta, **When** ele clica em "Registrar" e preenche username, email e uma senha válida, **Then** a conta é criada (`POST /auth/register` → 201), o login é realizado automaticamente (`POST /auth/login` → 200 + JWT) e ele é redirecionado ao dashboard.
2. **Given** o jogador já possui conta, **When** ele preenche email e senha no formulário de login, **Then** o token JWT é recebido e armazenado em memória (não em localStorage/sessionStorage) e ele é redirecionado ao dashboard.
3. **Given** o jogador está autenticado, **When** ele clica em "Sair", **Then** o token é removido da memória e ele é redirecionado à landing page.
4. **Given** o jogador está autenticado e o token expirou, **When** ele faz qualquer requisição protegida que retorna 401, **Then** o token é imediatamente removido e ele é redirecionado à landing page com uma mensagem informativa.
5. **Given** o jogador tenta registrar com um username ou email já cadastrado, **When** a API retorna 409 Conflict, **Then** o formulário exibe uma mensagem inline indicando qual campo está duplicado.
6. **Given** o jogador tenta logar com credenciais incorretas, **When** a API retorna 401, **Then** o formulário exibe "Email ou senha incorretos" sem revelar qual campo está errado.

---

### User Story 2 — Gerenciamento de Criaturas (Priority: P2)

O jogador autenticado acessa a seção de criaturas para montar seu exército. Ele cria criaturas informando nome, ícone (selecionado de um conjunto de emojis), nível de poder (1–10) e posição inicial no grid 5×5 (clicando na célula desejada). Ele pode listar, editar e excluir suas criaturas.

**Why this priority**: Criaturas são pré-requisito para montar arenas. Sem pelo menos uma criatura, o jogador não pode avançar no gameplay. É a segunda camada do funil.

**Independent Test**: Pode ser testado isoladamente — o jogador cria, lista, edita e exclui criaturas. Mesmo sem arenas, ele vê valor em personalizar e gerenciar seu exército.

**Acceptance Scenarios**:

1. **Given** o jogador está na tela de criaturas e não possui nenhuma criatura, **When** a lista é carregada, **Then** um estado vazio amigável é exibido com CTA "Crie sua primeira criatura!".
2. **Given** o jogador está criando uma criatura, **When** ele seleciona uma posição clicando em uma célula do mini-grid 5×5, **Then** a célula exibe o ícone escolhido como preview em tempo real.
3. **Given** o jogador preenche todos os campos válidos (nome, ícone, power 1–10, posição dentro do grid 0–4), **When** ele confirma a criação, **Then** a criatura é salva (`POST /creatures` → 201) e aparece na lista.
4. **Given** o jogador tenta criar uma criatura com power ≤ 0 ou posição fora do grid, **When** a API retorna 422, **Then** o formulário exibe mensagens de validação nos campos correspondentes.
5. **Given** a lista de criaturas possui mais de 10 itens, **When** o jogador navega entre páginas, **Then** a paginação funciona corretamente (`GET /creatures?page=N&size=10`).
6. **Given** o jogador quer editar uma criatura existente, **When** ele clica em "Editar", **Then** o formulário é preenchido com os dados atuais e ele pode modificar e salvar (`PUT /creatures/{id}` → 200).
7. **Given** o jogador quer excluir uma criatura, **When** ele clica em "Excluir" e confirma, **Then** a criatura é removida (`DELETE /creatures/{id}` → 204) e a lista é atualizada.

---

### User Story 3 — Criação de Arena e Adição de Participantes (Priority: P3)

O jogador cria uma nova arena dando-lhe um nome. Depois, adiciona criaturas como participantes selecionando-as da sua lista e definindo a sequência de até 3 movimentos (UP, DOWN, LEFT, RIGHT) para cada uma — usando botões direcionais visuais. Uma preview de rota é exibida no grid mostrando o caminho planejado. O botão de simulação só fica habilitado quando há pelo menos 2 participantes.

**Why this priority**: É a fase de setup estratégico — o coração do gameplay. Sem arena e participantes, não há simulação. Depende das criaturas estarem criadas (P2).

**Independent Test**: Pode ser testado criando uma arena, adicionando 2+ criaturas com movimentos e verificando o board state via `GET /arenas/{id}`.

**Acceptance Scenarios**:

1. **Given** o jogador está na lista de arenas, **When** ele clica em "Nova Arena" e insere um nome, **Then** a arena é criada (`POST /arenas` → 201) com status `pending` e ele é redirecionado ao detalhe da arena.
2. **Given** o jogador está no detalhe de uma arena `pending`, **When** ele clica em "Adicionar Participante", **Then** um painel exibe suas criaturas disponíveis (não já adicionadas) para seleção.
3. **Given** o jogador selecionou uma criatura, **When** ele clica nos botões direcionais (⬆️⬇️⬅️➡️) para definir até 3 movimentos, **Then** a sequência de movimentos é exibida visualmente (ex: [→] [↓] [→]) e uma preview do caminho planejado é desenhada no grid.
4. **Given** o jogador definiu a sequência de movimentos, **When** ele confirma o participante, **Then** a criatura é adicionada à arena (`POST /arenas/{id}/participants` → 201) e sua posição inicial aparece no grid com a rota planejada.
5. **Given** a arena já possui a criatura que o jogador tenta adicionar novamente, **When** a API retorna 409, **Then** uma mensagem informa que a criatura já foi escalada.
6. **Given** a arena está com status diferente de `pending`, **When** o jogador tenta adicionar participante, **Then** a opção está desabilitada e uma mensagem explica que a arena já foi iniciada ou finalizada.
7. **Given** a arena possui menos de 2 participantes, **When** o jogador tenta simular, **Then** o botão de simulação está desabilitado com tooltip explicativo.

---

### User Story 4 — Simulação de Batalha com Visualização (Priority: P4)

O jogador inicia a simulação na arena montada. Ele pode escolher entre "Simulação Completa" (todos os rounds de uma vez) ou "Passo a Passo" (round por round). O grid 5×5 exibe as criaturas se movendo, com transições visuais entre rounds. Um log lateral narra os eventos de cada round (movimentos, batalhas, pontuação). Um placar ao vivo atualiza conforme a simulação avança. Controles de playback permitem navegar entre rounds.

**Why this priority**: É a experiência principal do jogo — o "money moment" emocional. Depende de arena e participantes estarem configurados (P3).

**Independent Test**: Com uma arena montada, o jogador executa a simulação e vê o resultado. Pode ser verificado que o Dragon termina com 12 pontos no cenário padrão.

**Acceptance Scenarios**:

1. **Given** a arena possui ≥ 2 participantes e status `pending`, **When** o jogador clica em "Simulação Completa", **Then** a simulação é executada (`POST /arenas/{id}/simulate` → 200) e todos os rounds são recebidos de uma vez.
2. **Given** a simulação completa foi recebida, **When** o grid é exibido, **Then** ele transiciona visualmente entre o board state de cada round (mostrando criaturas se movendo para novas posições).
3. **Given** uma batalha ocorre em uma célula, **When** o round é exibido, **Then** a célula de batalha recebe destaque visual (ex: borda pulsante), o ícone 🤺 aparece na célula, e o log lateral descreve o resultado: vencedor, derrotados e pontos ganhos.
4. **Given** o jogador prefere ver a simulação round por round, **When** ele clica em "Passo a Passo" e depois ▶️ a cada round, **Then** cada clique avança um round (`POST /arenas/{id}/next-round` → 200) e o grid é atualizado.
5. **Given** a simulação está em andamento, **When** o jogador usa os controles de playback (primeiro, anterior, próximo, último round), **Then** ele pode navegar livremente entre os states dos rounds já executados.
6. **Given** o placar ao vivo está visível, **When** um round com batalha é exibido, **Then** o placar atualiza mostrando a pontuação nova de cada criatura e indicando eliminados com ícone de derrota.
7. **Given** a simulação chegou ao round final, **When** todos os rounds foram exibidos, **Then** o status da arena muda para `finished` e a tela transiciona automaticamente para os resultados finais.

---

### User Story 5 — Resultados e Histórico (Priority: P5)

Após a simulação finalizar, o jogador vê a tela de resultados com ranking das criaturas (1º, 2º, etc.), score de cada uma, indicação de sobreviventes vs eliminados, e um breakdown de pontos por round. Ele pode acessar o replay da simulação ou criar uma nova batalha.

**Why this priority**: Fecha o loop de engajamento e incentiva a repetição. Sem resultados claros, o jogador não entende o impacto de suas decisões estratégicas.

**Independent Test**: Com uma arena `finished`, o jogador acessa os resultados e verifica ranking, scores e histórico de rounds.

**Acceptance Scenarios**:

1. **Given** a arena tem status `finished`, **When** o jogador acessa o detalhe da arena, **Then** a tela de resultados é exibida com ranking por pontuação (`GET /arenas/{id}/scores` → 200).
2. **Given** a tela de resultados está visível, **When** o jogador observa o ranking, **Then** cada criatura mostra: posição no ranking, ícone, nome, score total, e indicação de sobrevivente (❤️) ou eliminado (💀).
3. **Given** a tela de resultados está visível, **When** o jogador clica em "Histórico de Rounds", **Then** um resumo de cada round é exibido (`GET /arenas/{id}/rounds` → 200) com description dos eventos.
4. **Given** o jogador quer rever a batalha, **When** ele clica em "Replay", **Then** a visualização da simulação é reexibida desde o round 1 com os controles de playback.
5. **Given** o jogador quer jogar novamente, **When** ele clica em "Nova Batalha", **Then** é redirecionado para a criação de uma nova arena.
6. **Given** o grid final está visível nos resultados, **Then** ele mostra a posição final de cada criatura sobrevivente (posição do último round).

---

### Edge Cases

- O que acontece quando o jogador tem 0 criaturas e tenta acessar "Arenas"? → Mensagem sugerindo criar criaturas primeiro, com link direto.
- O que acontece quando a sessão expira no meio de uma simulação step-by-step? → O token expirado dispara 401, o jogador é redirecionado ao login. Ao relogar, ele pode acessar a arena e ver o estado atual (a API persiste rounds já executados).
- O que acontece quando o jogador tenta excluir uma criatura que está participando de uma arena `pending`? → A API controla a integridade (cascade delete). O frontend mostra confirmação alertando que a criatura será removida de arenas pendentes.
- O que acontece quando duas criaturas iniciam na mesma posição? → A API permite (batalha ocorre no round 0 implicitamente ou no primeiro movimento). O grid mostra ambas empilhadas na mesma célula.
- O que acontece se o jogador fecha o browser durante uma simulação step-by-step? → Ao voltar, ele acessa a arena que está `running` e pode continuar avançando rounds via `next-round`.
- O que acontece quando a conexão com a API cai durante uma operação? → O frontend exibe mensagem de erro amigável ("Não foi possível conectar ao servidor. Tente novamente.") com botão de retry.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: O sistema DEVE permitir que novos usuários se registrem informando username, email e senha, consumindo `POST /auth/register`.
- **FR-002**: O sistema DEVE permitir que usuários existentes façam login com email e senha, consumindo `POST /auth/login`, recebendo um token JWT.
- **FR-003**: O token JWT DEVE ser armazenado exclusivamente em memória (variável em módulo). Nenhum token DEVE ser gravado em localStorage, sessionStorage ou cookies gerenciados pelo frontend.
- **FR-004**: Toda requisição a endpoints protegidos DEVE incluir o header `Authorization: Bearer <token>`. Ao receber HTTP 401, o sistema DEVE limpar o token e redirecionar para a tela de login imediatamente.
- **FR-005**: O sistema DEVE exibir um dashboard pós-login com resumo de criaturas e arenas do jogador, e atalhos para as seções principais.
- **FR-006**: O sistema DEVE permitir criar criaturas informando: nome, ícone (emoji), power (1–10) e posição inicial no grid 5×5 (row 0–4, col 0–4), consumindo `POST /creatures`.
- **FR-007**: O sistema DEVE exibir um mini-grid 5×5 clicável para seleção visual da posição inicial da criatura, mostrando preview do ícone na célula selecionada.
- **FR-008**: O sistema DEVE listar as criaturas do jogador com paginação, consumindo `GET /creatures?page=N&size=10`.
- **FR-009**: O sistema DEVE permitir editar (`PUT /creatures/{id}`) e excluir (`DELETE /creatures/{id}`) criaturas.
- **FR-010**: O sistema DEVE permitir criar arenas informando apenas um nome, consumindo `POST /arenas`.
- **FR-011**: O sistema DEVE listar arenas do jogador com paginação e indicação visual de status: pending (🟡), running (🟢), finished (🏁).
- **FR-012**: O sistema DEVE permitir adicionar criaturas como participantes de uma arena `pending`, com seleção da criatura e definição de sequência de movimentos (até 3: UP, DOWN, LEFT, RIGHT), consumindo `POST /arenas/{id}/participants`.
- **FR-013**: O sistema DEVE fornecer botões direcionais visuais (⬆️⬇️⬅️➡️) para composição da sequência de movimentos e exibir a sequência resultante em tempo real.
- **FR-014**: O sistema DEVE exibir preview visual da rota planejada da criatura no grid antes de confirmar a adição do participante.
- **FR-015**: O sistema DEVE exibir no grid da arena `pending` as posições iniciais e rotas planejadas de todas as criaturas já adicionadas.
- **FR-016**: O sistema DEVE permitir executar simulação completa da arena (`POST /arenas/{id}/simulate`) e exibir o resultado com visualização step-by-step no grid 5×5.
- **FR-017**: O sistema DEVE permitir executar simulação round por round (`POST /arenas/{id}/next-round`) com atualização do grid a cada round.
- **FR-018**: O sistema DEVE exibir transições visuais entre board states de cada round, mostrando criaturas mudando de posição.
- **FR-019**: O sistema DEVE exibir log de eventos por round no painel lateral: movimentos, batalhas (com vencedor/derrotados/pontos) e eliminações.
- **FR-020**: O sistema DEVE exibir placar ao vivo atualizado a cada round, com score, ícone e status (vivo/eliminado) de cada criatura.
- **FR-021**: O sistema DEVE fornecer controles de playback (primeiro, anterior, pausar, play, próximo, último) para navegar entre rounds já executados.
- **FR-022**: O sistema DEVE exibir tela de resultados finais ao término da simulação, com ranking, scores, breakdown por round e indicação de sobreviventes vs eliminados.
- **FR-023**: O sistema DEVE exibir o histórico de rounds da arena (`GET /arenas/{id}/rounds`) com resumo dos eventos de cada round.
- **FR-024**: O sistema DEVE oferecer replay da simulação a partir dos resultados.
- **FR-025**: O sistema DEVE exibir estados vazios amigáveis com CTAs contextuais quando não há criaturas ou arenas.
- **FR-026**: O sistema DEVE validar campos nos formulários antes de submeter à API (client-side) e exibir mensagens de erro inline para respostas de erro da API (409, 422, 401, 403, 404).
- **FR-027**: O sistema DEVE respeitar as preferências de acessibilidade `prefers-reduced-motion`, desabilitando animações para usuários que solicitarem.
- **FR-028**: Todos os componentes interativos DEVEM ser navegáveis por teclado com indicadores de foco visíveis.

### Key Entities

- **User**: Jogador da plataforma. Atributos: id, username, email, status ativo, data de criação. Relação: possui criaturas e arenas.
- **Creature**: Unidade de batalha customizável. Atributos: id, nome, ícone (emoji), power (1–10), posição inicial (row, col) no grid 5×5. Relação: pertence a um usuário; pode participar de múltiplas arenas.
- **Arena**: Sessão de batalha no grid 5×5. Atributos: id, nome, tamanho do grid (5), status (pending/running/finished), data de criação. Relação: pertence a um usuário; contém participantes.
- **Arena Participant**: Criatura escalada para uma arena específica. Atributos: id, criatura associada, sequência de movimentos (até 3 direções), posição atual, score, status vivo/eliminado. Relação: liga criatura a arena.
- **Battle Round**: Registro de um round de simulação. Atributos: número do round, movimentos realizados, batalhas (vencedores, derrotados, pontos), board state resultante. Relação: pertence a uma arena.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O jogador consegue completar o registro e chegar ao dashboard em menos de 1 minuto.
- **SC-002**: O jogador consegue criar sua primeira criatura em menos de 30 segundos após acessar a tela de criaturas.
- **SC-003**: O jogador consegue completar o loop completo (registro → criatura → arena → simulação → resultados) em menos de 5 minutos sem ajuda externa.
- **SC-004**: 90% dos jogadores que iniciam o registro completam com sucesso na primeira tentativa.
- **SC-005**: O jogador consegue entender o resultado de uma simulação (quem venceu, por quê, com quantos pontos) sem consultar documentação — medido pela capacidade de descrever o resultado corretamente.
- **SC-006**: Todas as páginas atingem Lighthouse Performance score ≥ 90 em desktop.
- **SC-007**: A tela de simulação da arena atinge Time to Interactive menor que 3 segundos em conexão broadband (≥ 10 Mbps).
- **SC-008**: Nenhum chunk de rota excede 250 kB não comprimido.
- **SC-009**: A interface é navegável integralmente por teclado; todos os elementos interativos possuem focus indicator visível.
- **SC-010**: Contraste de texto atende WCAG AA (mínimo 4.5:1).

## Assumptions

- A API backend (FastAPI + MySQL + JWT) está completamente implementada, estável e disponível em uma URL configurável via variável de ambiente `VITE_API_BASE_URL`. O frontend NÃO implementa nem duplica lógica de backend.
- A API retorna respostas nos formatos documentados em `docs/arquitetura-api.md` — o frontend trata esses contratos como source of truth.
- Endpoints públicos: `POST /auth/register`, `POST /auth/login`, `GET /health`. Todos os demais exigem JWT Bearer token.
- O grid de batalha é sempre 5×5. Tamanho variável está fora do escopo.
- O jogador utiliza desktop (navegador) como dispositivo principal. Layout responsivo para tablet é desejável, mas mobile não é prioridade para v1.
- Cada arena pertence a um único jogador (single-player). Multiplayer está fora do escopo v1.
- A lista de ícones disponíveis para criaturas é um conjunto predefinido de emojis no frontend; não há upload de imagens.
- Animações na simulação de batalha são transições CSS leves (sem canvas, WebGL ou bibliotecas de animação pesadas), respeitando `prefers-reduced-motion`.
- Não há fluxo de recuperação de senha em v1 (a API não expõe endpoint para isso).
