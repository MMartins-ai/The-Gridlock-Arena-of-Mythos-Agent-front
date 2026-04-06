# Jobs-to-be-Done — The Gridlock Arena of Mythos

## 1. Perfil dos Usuários

### Persona Principal: Jogador Estrategista Casual

| Atributo | Descrição |
|----------|-----------|
| **Quem** | Jogador casual com interesse em jogos de estratégia por turnos |
| **Idade** | 16–35 anos |
| **Skill com ferramentas similares** | Intermediário — já jogou xadrez, jogos de turno ou tower defense |
| **Dispositivo principal** | Desktop (navegador) |
| **Nível técnico** | Confortável com interfaces web; não necessita de tutoriais extensos para formulários simples |
| **Frequência de uso** | Algumas vezes por semana; sessões de 15–45 minutos |
| **Acessibilidade** | Navegação por teclado desejável; sem limitações visuais severas previstas, mas conformidade WCAG AA é obrigatória |

### Contexto de Uso

- **Quando**: Momentos de lazer com foco moderado (não multitarefa intensa)
- **Onde**: Desktop, conexão broadband ≥ 10 Mbps (requisito Constitution V — TTI < 3s)
- **Motivação**: Montar criaturas, criar estratégias de movimento e assistir a batalhas se desenrolarem no grid 5×5
- **Ferramentas que já usa**: Jogos de navegador, apps de tabuleiro digital, jogos auto-battler

---

## 2. Jobs-to-be-Done

### Job 1 — Criar e gerenciar meu exército de criaturas

**Job Statement:**
> Quando quero me preparar para uma batalha, quero criar e organizar minhas criaturas (nome, poder, posição inicial, ícone),
> para que eu tenha um arsenal variado e pronto para colocar na arena.

**Solução atual & dores:**
- Não há solução atual (produto novo)
- Referência: jogos auto-battler onde a criação de unidade é demorada e com excesso de opções
- Dor esperada: formulários longos, não saber quais valores são válidos (grid 0–4, power > 0)

**Critérios de sucesso:**
- Criar uma criatura em < 30 segundos
- Visualizar preview do ícone e posição no grid antes de salvar
- Lista paginada das minhas criaturas com edição/exclusão inline

**Endpoints envolvidos:**
- `POST /creatures` — criar
- `GET /creatures` — listar (paginado)
- `GET /creatures/{id}` — detalhe
- `PUT /creatures/{id}` — editar
- `DELETE /creatures/{id}` — remover

---

### Job 2 — Montar uma arena e escalar criaturas para a batalha

**Job Statement:**
> Quando quero iniciar uma batalha, quero criar uma arena e adicionar criaturas com suas sequências de movimentos,
> para que a simulação rode com o time que eu escolhi.

**Solução atual & dores:**
- Sem solução prévia
- Dor esperada: não visualizar o grid antes de iniciar; não entender como os movimentos (UP/DOWN/LEFT/RIGHT) vão se traduzir em posições reais; medo de errar a sequência de moves
- Consequência: frustração se a simulação não fizer o que o jogador esperava

**Critérios de sucesso:**
- Criar arena em < 10 segundos (apenas nome)
- Adicionar criatura + moves em < 20 segundos (selecionar de lista, drag-drop direcional ou seletor de sequência)
- Preview visual do caminho antes de confirmar participante
- Indicador claro de status da arena: `pending` → `running` → `finished`

**Endpoints envolvidos:**
- `POST /arenas` — criar
- `GET /arenas` — listar
- `GET /arenas/{id}` — detalhes + board state
- `POST /arenas/{id}/participants` — adicionar criatura + moves
- `DELETE /arenas/{id}` — remover

---

### Job 3 — Assistir à simulação de batalha e entender o que aconteceu

**Job Statement:**
> Quando minha arena está montada, quero rodar a simulação e assistir round por round (ou tudo de uma vez),
> para que eu veja as criaturas se movendo, as batalhas explodindo, e o placar final.

**Solução atual & dores:**
- Sem referência direta — jogos auto-battler mostram animação, mas aqui temos grid 5×5 com ícones Unicode
- Dor esperada: não entender o que aconteceu (movimentos simultâneos são confusos); resultado instantâneo demais sem visualização; não saber por que uma criatura venceu
- Consequência: perda de engajamento se a simulação for "dados crus" sem narrativa visual

**Critérios de sucesso:**
- Simulação com visualização step-by-step no grid (animação leve ou transição entre boards)
- Log de eventos legível: "🐉 Dragon derrotou 👺 Goblin em [0,1] — +3 pontos"
- Placar final com ranking, ícones e indicação de vivo/eliminado
- Opção de replay round-by-round (via `POST /arenas/{id}/next-round`)
- Opção de rodar tudo de uma vez (via `POST /arenas/{id}/simulate`)

**Endpoints envolvidos:**
- `POST /arenas/{id}/simulate` — simulação completa
- `POST /arenas/{id}/next-round` — avanço unitário
- `GET /arenas/{id}/scores` — placar
- `GET /arenas/{id}/rounds` — histórico

---

### Job 4 — Entrar no sistema de forma segura e rápida

**Job Statement:**
> Quando abro o jogo pela primeira vez (ou retorno), quero me registrar/logar rapidamente,
> para que eu chegue à tela de criaturas/arenas sem atrito.

**Solução atual & dores:**
- Fluxo padrão email + senha
- Dor esperada: formulários de registro longos; mensagens de erro genéricas; esquecer a senha
- Consequência: abandono na primeira sessão se o onboarding for lento

**Critérios de sucesso:**
- Registro em < 30 segundos (3 campos: username, email, senha)
- Login em < 15 segundos
- Feedback imediato para: username/email duplicado (409), campos inválidos (422), credenciais erradas (401)
- Token JWT armazenado somente em memória (Constitution II)
- Redirecionamento suave para dashboard pós-login

**Endpoints envolvidos:**
- `POST /auth/register`
- `POST /auth/login`

---

## 3. Mapa de Prioridades (MoSCoW)

| Prioridade | Job | Justificativa |
|------------|-----|---------------|
| **Must** | Job 4 — Auth | Gate para todas as outras features; sem login, nada funciona |
| **Must** | Job 1 — Criaturas | Sem criaturas, não há arenas |
| **Must** | Job 2 — Arena + Participantes | Core gameplay loop |
| **Must** | Job 3 — Simulação + Visualização | Razão de existir do jogo; é a experiência principal |
| **Should** | Replay round-by-round | Incrementa entendimento estratégico |
| **Could** | Histórico de arenas passadas | Retenção de longo prazo |
| **Won't (v1)** | Multiplayer em tempo real | Escopo v1 é single-player |

---

## 4. Métricas de Sucesso

| Métrica | Target | Medição |
|---------|--------|---------|
| Tempo para primeira criatura criada | < 2 min pós-registro | Analytics de sessão |
| Tempo para primeira simulação completa | < 5 min pós-registro | Analytics de sessão |
| Taxa de conclusão do loop completo (register → simulate) | ≥ 70% | Funil |
| Lighthouse Performance (desktop) | ≥ 90 | Constitution V |
| Time to Interactive (arena view) | < 3s | Constitution V |
| Bundle por rota | ≤ 250 kB | Constitution V |
