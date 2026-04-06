# Flow Specification — The Gridlock Arena of Mythos

> Artefato para design de telas e prototipação. Referência direta aos endpoints
> de `docs/arquitetura-api.md` e aos princípios do `constitution.md` v1.0.0.

---

## 1. Mapa de Rotas (Sitemap)

```
/                          → Landing / Login
/register                  → Registro
/dashboard                 → Dashboard (hub central)
/creatures                 → Lista de Criaturas
/creatures/new             → Criar Criatura
/creatures/:id/edit        → Editar Criatura
/arenas                    → Lista de Arenas
/arenas/new                → Criar Arena
/arenas/:id                → Detalhe da Arena (setup + simulação + resultados)
```

**Rotas protegidas:** Todas exceto `/` e `/register` exigem token JWT válido.
Rota sem token → redirect para `/`.

---

## 2. Fluxos de Usuário

### Flow 1: Autenticação

**Entry point:** Usuário acessa `/`

```
┌──────────────────────┐
│     Landing Page      │
│                       │
│  ┌─────────────────┐  │
│  │ Login Form      │  │
│  │ • Email         │  │
│  │ • Senha         │  │
│  │ [Entrar]        │  │
│  └─────────────────┘  │
│                       │
│  "Não tem conta?"     │
│  [Registrar →]        │
└──────────┬────────────┘
           │
     ┌─────┴──────┐
     │             │
     ▼             ▼
  Login OK    Ir para /register
  (200+JWT)
     │             │
     ▼             ▼
 /dashboard   ┌──────────────────┐
              │  Register Page    │
              │  • Username       │
              │  • Email          │
              │  • Senha          │
              │  [Criar Conta]    │
              └────────┬─────────┘
                       │
                  201 Created
                  auto-login
                       │
                       ▼
                  /dashboard
```

**Detalhes de tela — Login (`/`):**
- Background temático do jogo (grid 5×5 estilizado com criaturas)
- Logo/título: "The Gridlock Arena of Mythos"
- Form com 2 campos: email, senha
- Botão primário: "Entrar"
- Link secundário: "Não tem conta? Registre-se"
- Feedback de erro inline:
  - 401 → "Email ou senha incorretos"
  - 422 → Validação de campos (campo vazio, email inválido)
- Token armazenado em memória (Constitution II) — nenhum localStorage

**Detalhes de tela — Registro (`/register`):**
- Form com 3 campos: username, email, senha
- Validação inline no blur:
  - Username: mínimo 3 caracteres
  - Email: formato válido
  - Senha: mínimo 8 caracteres, regra de complexidade
- Feedback de erro:
  - 409 → "Username já em uso" ou "Email já cadastrado"
  - 422 → Validação de campos
- Após 201: auto-login (chama `POST /auth/login` automaticamente) → redirect `/dashboard`
- Link: "Já tem conta? Faça login"

---

### Flow 2: Dashboard

**Entry point:** Pós-login → `/dashboard`

```
┌─────────────────────────────────────────────────┐
│  Header: Logo | Criaturas | Arenas | [Sair]     │
├─────────────────────────────────────────────────┤
│                                                  │
│  Bem-vindo, {username}! 👋                       │
│                                                  │
│  ┌──────────────────┐  ┌──────────────────────┐  │
│  │  🐉 Criaturas    │  │  ⚔️ Arenas           │  │
│  │  {count} criadas │  │  {count} criadas     │  │
│  │  [Ver Criaturas] │  │  [Ver Arenas]        │  │
│  └──────────────────┘  └──────────────────────┘  │
│                                                  │
│  ┌──────────────────────────────────────────┐    │
│  │  🏆 Última Batalha                        │   │
│  │  Arena: "Torneio das Sombras"             │   │
│  │  Vencedor: 🐉 Dragon — 12 pts            │   │
│  │  [Ver Detalhes]                           │   │
│  └──────────────────────────────────────────┘    │
│                                                  │
│  Se zero criaturas:                              │
│  "Comece criando sua primeira criatura! 🐉"     │
│  [Criar Criatura →]                              │
└─────────────────────────────────────────────────┘
```

**Componentes:**
- **Header/Nav** — persistente em todas as rotas protegidas (`components/ui/`)
  - Logo, links: Criaturas, Arenas
  - Botão "Sair" → limpa token, redirect `/`
- **Cards de resumo** — contagem de criaturas e arenas (`GET /creatures`, `GET /arenas`)
- **Última batalha** — arena mais recente com status `finished`
- **Empty state** — CTA contextual se não há criaturas ou arenas

---

### Flow 3: Criaturas (CRUD)

**Entry point:** Nav → "Criaturas" → `/creatures`

```
┌────────────────────────────────────────────────────────┐
│  Criaturas                          [+ Nova Criatura]  │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │ 🐉 Dragon    Power: ████████ 7    Pos: [0,0]    │  │
│  │                              [Editar] [Excluir]  │  │
│  ├──────────────────────────────────────────────────┤  │
│  │ 👺 Goblin    Power: ███░░░░░ 3    Pos: [0,2]    │  │
│  │                              [Editar] [Excluir]  │  │
│  ├──────────────────────────────────────────────────┤  │
│  │ 👹 Ogre      Power: █████░░░ 5    Pos: [2,0]    │  │
│  │                              [Editar] [Excluir]  │  │
│  └──────────────────────────────────────────────────┘  │
│                                                        │
│  Página 1 de 1       [← Anterior]  [Próxima →]        │
│                                                        │
│  Empty state:                                          │
│  "Nenhuma criatura ainda. Crie a primeira! 🐉"        │
│  [Criar Criatura →]                                    │
└────────────────────────────────────────────────────────┘
```

**Detalhes de tela — Criar/Editar Criatura (`/creatures/new`, `/creatures/:id/edit`):**

```
┌────────────────────────────────────────────────────────┐
│  Nova Criatura                                         │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ┌─ Formulário ────────────┐  ┌─ Preview Grid ──────┐ │
│  │                         │  │                      │ │
│  │  Nome: [___________]    │  │  ⬜ ⬜ ⬜ ⬜ ⬜      │ │
│  │                         │  │  ⬜ ⬜ ⬜ ⬜ ⬜      │ │
│  │  Ícone: [🐉 ▾]         │  │  🐉 ⬜ ⬜ ⬜ ⬜      │ │
│  │  (emoji selector)       │  │  ⬜ ⬜ ⬜ ⬜ ⬜      │ │
│  │                         │  │  ⬜ ⬜ ⬜ ⬜ ⬜      │ │
│  │  Power: [===●===] 5     │  │                      │ │
│  │  ℹ️ Determina quem      │  │  ↑ Clique para      │ │
│  │  vence em batalhas      │  │  selecionar posição  │ │
│  │                         │  │                      │ │
│  │  Posição:               │  └──────────────────────┘ │
│  │  Selecione no grid →    │                           │
│  │                         │                           │
│  │  [Salvar]  [Cancelar]   │                           │
│  └─────────────────────────┘                           │
└────────────────────────────────────────────────────────┘
```

**Interações:**
- **Grid clicável** — clique em célula define `start_row`/`start_col`. Célula selecionada mostra o ícone escolhido
- **Emoji selector** — lista predefinida: 🐉 👺 👹 👿 🧙 🦁 🐺 🦅 🐍 🦂 (extensível)
- **Slider de power** — range 1–10 com escala visual de cor (verde→vermelho)
- **Validação:** nome obrigatório, 1 ≤ power ≤ 10, posição no grid 0–4
- **POST /creatures** no submit; redirect para `/creatures` com toast de sucesso

---

### Flow 4: Arena Setup

**Entry point:** Nav → "Arenas" → `/arenas`

**Lista de Arenas:**
```
┌────────────────────────────────────────────────────────┐
│  Arenas                                [+ Nova Arena]  │
├────────────────────────────────────────────────────────┤
│                                                        │
│  ┌──────────────────────────────────────────────────┐  │
│  │ ⚔️ Torneio das Sombras   🏁 Finalizada          │  │
│  │ 5 criaturas | Dragon venceu (12 pts)             │  │
│  │                              [Ver] [Excluir]     │  │
│  ├──────────────────────────────────────────────────┤  │
│  │ ⚔️ Arena de Teste          🟡 Pendente           │  │
│  │ 2 criaturas | Aguardando simulação               │  │
│  │                              [Ver] [Excluir]     │  │
│  └──────────────────────────────────────────────────┘  │
│                                                        │
│  Página 1 de 1       [← Anterior]  [Próxima →]        │
└────────────────────────────────────────────────────────┘
```

**Criar Arena (`/arenas/new`):**
- Campo único: nome da arena
- `POST /arenas` → redirect para `/arenas/:id` (detalhe)

---

### Flow 5: Detalhe da Arena — Setup, Simulação e Resultados

**Entry point:** `/arenas/:id`  
**Tela mais complexa do app — tem 3 sub-estados baseados no `status` da arena.**

#### Sub-estado A: `pending` — Montagem

```
┌────────────────────────────────────────────────────────────────┐
│  Arena: Torneio das Sombras          Status: 🟡 Pendente      │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─ Grid 5×5 ───────────────────┐  ┌─ Participantes ───────┐  │
│  │                               │  │                       │  │
│  │  🐉 ⬜  ⬜  ⬜  ⬜            │  │  1. 🐉 Dragon         │  │
│  │  ⬜  ⬜  ⬜  ⬜  ⬜            │  │     Moves: → ↓ →      │  │
│  │  ⬜  ⬜  ⬜  ⬜  ⬜            │  │     Path: ─ ─ ─ ─     │  │
│  │  ⬜  ⬜  ⬜  ⬜  ⬜            │  │     [Remover]         │  │
│  │  ⬜  ⬜  ⬜  ⬜  ⬜            │  │                       │  │
│  │                               │  │  [+ Adicionar]        │  │
│  │  Linhas pontilhadas mostram   │  └───────────────────────┘  │
│  │  rotas planejadas             │                              │
│  └───────────────────────────────┘                              │
│                                                                │
│  ┌─ Adicionar Participante (modal/inline) ──────────────────┐  │
│  │                                                           │  │
│  │  Criatura: [Dragon 🐉 ▾]  (dropdown com minhas criaturas)│  │
│  │                                                           │  │
│  │  Movimentos (até 3):                                      │  │
│  │  ┌────┐                                                   │  │
│  │  │ ⬆️ │                                                   │  │
│  │  ├────┼────┐                                              │  │
│  │  │ ⬅️ │ ➡️ │     Sequência: [→] [↓] [→]                  │  │
│  │  ├────┤    │               [Limpar]                       │  │
│  │  │ ⬇️ │                                                   │  │
│  │  └────┘                                                   │  │
│  │                                                           │  │
│  │  Preview do caminho no grid:                              │  │
│  │  🐉 → [0,1] → [1,1] → [1,2]                             │  │
│  │                                                           │  │
│  │  [Confirmar]  [Cancelar]                                  │  │
│  └───────────────────────────────────────────────────────────┘  │
│                                                                │
│  [▶️ Iniciar Simulação]  (habilitado quando ≥ 2 participantes) │
└────────────────────────────────────────────────────────────────┘
```

**Interações chave:**
- Grid mostra posições iniciais das criaturas já adicionadas
- Linhas pontilhadas coloridas mostram rotas planejadas (cada criatura em cor diferente)
- Seletor de movimentos via botões direcionais — cada clique adiciona ao array
- Preview de rota atualiza em tempo real conforme moves são adicionados
- Botão "Iniciar Simulação" só ativa com ≥ 2 participantes

#### Sub-estado B: `running` / Simulação Ativa

```
┌────────────────────────────────────────────────────────────────┐
│  Arena: Torneio das Sombras          Status: 🟢 Em Batalha    │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  ┌─ Grid 5×5 (animado) ────────┐  ┌─ Log de Eventos ───────┐  │
│  │                               │  │                        │  │
│  │  ⬜  🤺  ⬜  ⬜  ⬜            │  │  Round 1:              │  │
│  │  👹  ⬜  👿  ⬜  ⬜            │  │  ⚔️ Batalha em [0,1]   │  │
│  │  ⬜  ⬜  ⬜  ⬜  ⬜            │  │  🏆 Dragon (7) venceu  │  │
│  │  ⬜  🧙  ⬜  ⬜  ⬜            │  │  💀 Goblin (3) elim.   │  │
│  │  ⬜  ⬜  ⬜  ⬜  ⬜            │  │  +3 pontos             │  │
│  │                               │  │                        │  │
│  └───────────────────────────────┘  │  Round 2:              │  │
│                                     │  ⚔️ Batalha em [1,1]   │  │
│  ┌─ Controles ─────────────────┐    │  🏆 Dragon (7) venceu  │  │
│  │  ⏮  ⏪  ⏸  ▶️  ⏩  ⏭       │    │  💀 Ogre (5) elim.     │  │
│  │  Round: 1 / 3               │    │  💀 Troll (4) elim.    │  │
│  └─────────────────────────────┘    │  +9 pontos             │  │
│                                     │                        │  │
│  ┌─ Placar ao Vivo ───────────┐     │  Round 3:              │  │
│  │  🐉 Dragon      12 pts ❤️  │     │  Sem batalhas          │  │
│  │  🧙 Wizard       0 pts ❤️  │     │                        │  │
│  │  👹 Ogre         0 pts 💀  │     └────────────────────────┘  │
│  │  👿 Troll        0 pts 💀  │                                 │
│  │  👺 Goblin       0 pts 💀  │                                 │
│  └─────────────────────────────┘                                │
└────────────────────────────────────────────────────────────────┘
```

**Interações chave:**
- **Grid animado:** transição CSS entre board states de cada round (fade ou slide das criaturas)
- **Controles de playback:**
  - ⏮ Primeiro round | ⏪ Round anterior | ⏸ Pausar | ▶️ Play | ⏩ Próximo | ⏭ Último
  - Se "Simulação Completa" → recebe todos os rounds de `POST /simulate`, navega localmente
  - Se "Round por Round" → cada ▶️ chama `POST /next-round`
- **Log de eventos:** painel lateral scrollável, cada round é uma seção
- **Placar ao vivo:** atualiza conforme navega entre rounds
- Célula com batalha recebe destaque visual (borda pulsante, glow)
- 🤺 aparece onde houve batalha (conforme resposta da API: board state)

#### Sub-estado C: `finished` — Resultados

```
┌────────────────────────────────────────────────────────────────┐
│  Arena: Torneio das Sombras          Status: 🏁 Finalizada    │
├────────────────────────────────────────────────────────────────┤
│                                                                │
│  🏆 RESULTADO FINAL                                            │
│                                                                │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  🥇 1º  🐉 Dragon    12 pts  ❤️ Sobrevivente            │  │
│  │     Round 1: +3 pts (derrotou Goblin)                    │  │
│  │     Round 2: +9 pts (derrotou Ogre + Troll)              │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  🥈 2º  🧙 Wizard     0 pts  ❤️ Sobrevivente            │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  💀 3º  👹 Ogre        0 pts  Eliminado (Round 2)        │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  💀 3º  👿 Troll       0 pts  Eliminado (Round 2)        │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  💀 3º  👺 Goblin      0 pts  Eliminado (Round 1)        │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                │
│  ┌─ Grid Final ──────────────┐                                 │
│  │  ⬜  ⬜  🐉  ⬜  ⬜        │                                 │
│  │  ⬜  ⬜  ⬜  ⬜  ⬜        │                                 │
│  │  🧙  ⬜  ⬜  ⬜  ⬜        │                                 │
│  │  ⬜  ⬜  ⬜  ⬜  ⬜        │                                 │
│  │  ⬜  ⬜  ⬜  ⬜  ⬜        │                                 │
│  └────────────────────────────┘                                │
│                                                                │
│  [🔄 Nova Batalha]  [📽️ Replay]  [📊 Histórico de Rounds]    │
│  [← Voltar para Arenas]                                       │
└────────────────────────────────────────────────────────────────┘
```

**Interações chave:**
- Ranking com breakdown de pontos por round
- Grid final mostra posição das criaturas sobreviventes
- "Replay" redireciona para o sub-estado B com controles de playback
- "Nova Batalha" → `/arenas/new`
- "Histórico de Rounds" → scroll/accordion com resumo de cada round (`GET /arenas/{id}/rounds`)

---

## 3. Princípios de Design

### Hierarquia Visual

1. **O Grid 5×5 é o centro de tudo** — sempre visível, sempre o maior elemento
2. **Informação contextual é satelital** — placar, log, controles orbitam o grid
3. **Ícones Unicode são a identidade visual** — as criaturas SÃO seus emojis

### Paleta de Significado

| Elemento | Cor/Estilo | Significado |
|----------|-----------|-------------|
| Grid vazio (⬜) | Cinza claro, bg-neutral | Célula sem criatura |
| Criatura viva | Cor vibrante + ícone nítido | Ativa |
| Criatura eliminada | Opacidade 40% + ☠️ overlay | Fora de combate |
| Batalha (🤺) | Borda pulsante vermelha/amarela | Colisão neste round |
| Status pending | 🟡 Amarelo | Arena aguardando setup |
| Status running | 🟢 Verde | Simulação em andamento |
| Status finished | 🏁 Checkered flag | Batalha concluída |

### Progressive Disclosure

- **Landing:** Apenas login/registro — zero informação sobre regras
- **Dashboard:** Resumo alto nível — contagens e último resultado
- **Criaturas:** Foco na criação — grid de preview contextual
- **Arena setup:** Grid + rotas planejadas — complexidade cresce gradualmente
- **Simulação:** Máxima riqueza — grid animado, log, placar, controles
- **Resultados:** Síntese — ranking, breakdown, CTAs para próxima ação

### Responsividade

| Breakpoint | Layout |
|-----------|--------|
| ≥ 1024px (desktop) | Grid + painel lateral (log/placar) lado a lado |
| 768–1023px (tablet) | Grid full-width + painel abaixo |
| < 768px (mobile) | Grid compacto + log em tab/accordion |

---

## 4. Checklist de Acessibilidade (WCAG AA)

### Navegação por Teclado
- [ ] Todos os elementos interativos acessíveis via Tab
- [ ] Ordem de tab lógica: header → content → actions → footer
- [ ] Focus indicator visível (ring 2px, não apenas browser default)
- [ ] Enter/Space ativam botões e seletores
- [ ] Escape fecha modais (adicionar participante, emoji picker)
- [ ] Arrow keys navegam dentro do grid 5×5 e no seletor de movimentos
- [ ] Arrow keys controlam slider de power

### Screen Reader
- [ ] Grid 5×5 tem `role="grid"` com `aria-label="Arena de batalha 5 por 5"`
- [ ] Cada célula tem `aria-label` descritivo: "Linha 0, Coluna 1: Dragon, Power 7"
- [ ] Mudanças de board state anunciadas via `aria-live="polite"` region
- [ ] Resultados de batalha anunciados: "Dragon derrotou Goblin na célula 0,1"
- [ ] Formulários com labels associados (não apenas placeholder)
- [ ] Mensagens de erro anunciadas com `role="alert"`
- [ ] Headings em hierarquia lógica (h1 → h2 → h3)

### Visual
- [ ] Contraste de texto mínimo 4.5:1 (WCAG AA)
- [ ] Ícones de criatura acompanhados de nome-texto (não apenas emoji)
- [ ] Status da arena: cor + ícone + texto (nunca apenas cor)
- [ ] Target de clique mínimo 44×44px para botões direcionais e grid cells
- [ ] Texto redimensiona até 200% sem quebrar layout
- [ ] Animações respeitam `prefers-reduced-motion` — desabilitam transições

### Específico do Grid
- [ ] Células clicáveis do grid têm `role="gridcell"` + `tabindex="0"`
- [ ] Seta de rota tem alternativa textual: "Move 1: RIGHT para [0,1]"
- [ ] Placar ao vivo acessível como `aria-live="polite"` table

---

## 5. Estrutura de Componentes (referência para implementação)

```
components/
├── ui/                      # Primitivos reutilizáveis (Constitution III)
│   ├── Button/
│   ├── Input/
│   ├── Select/
│   ├── Slider/
│   ├── Modal/
│   ├── Badge/
│   ├── Toast/
│   ├── Pagination/
│   └── EmojiPicker/
│
├── game/                    # Componentes de domínio (Constitution III)
│   ├── ArenaGrid/           # Grid 5×5 — é o componente central
│   ├── CreatureCard/        # Card de criatura com ícone, nome, power
│   ├── CreatureForm/        # Form de criação/edição de criatura
│   ├── MoveSelector/        # Botões direcionais ⬆️⬇️⬅️➡️
│   ├── MoveSequence/        # Display da sequência: [→] [↓] [→]
│   ├── RoutePreview/        # Linhas de rota no grid
│   ├── BattleLog/           # Log de eventos por round
│   ├── Scoreboard/          # Placar ao vivo / final
│   ├── PlaybackControls/    # ⏮ ⏪ ⏸ ▶️ ⏩ ⏭
│   └── ResultsTable/        # Ranking final com breakdown
│
└── layout/
    ├── Header/
    ├── ProtectedRoute/      # Verifica token JWT
    └── PageLayout/
```

> **Constitution III compliance:** Todos os componentes em `game/` recebem dados via props tipadas.
> Nenhum faz chamada API direta. Data fetching fica em `hooks/` e `services/`.

---

## 6. Handoff para Design e Implementação

**Artefatos de pesquisa UX prontos:**

| Artefato | Arquivo |
|----------|---------|
| Jobs-to-be-Done | `docs/ux/gridlock-arena-jtbd.md` |
| User Journey Map | `docs/ux/gridlock-arena-journey.md` |
| Flow Specification | `docs/ux/gridlock-arena-flow.md` (este arquivo) |

**Próximos passos:**

1. Revisar o user journey para entender estados emocionais em cada stage
2. Usar esta flow specification para construir telas (Figma ou direto em componentes React)
3. Aplicar o checklist de acessibilidade em cada componente
4. Validar contra os JTBD success criteria:
   - Primeira criatura criada em < 2 min pós-registro
   - Primeira simulação completa em < 5 min pós-registro
   - Loop completo register → simulate taxa ≥ 70%
5. Confirmar compliance com Constitution v1.0.0:
   - Types derivados da API (Princípio I)
   - Token em memória, 401 → logout (Princípio II)
   - Componentes isolados, hooks para data (Princípio III)
   - TDD red-green-refactor (Princípio IV)
   - Lighthouse ≥ 90, TTI < 3s, chunks ≤ 250 kB (Princípio V)

**Métrica-chave de sucesso:** Jogador completa o loop completo (register → creature → arena → simulate → results) em menos de 5 minutos sem ajuda externa.
