# User Journey Map — The Gridlock Arena of Mythos

## Persona

- **Quem**: Jogador estrategista casual — 20 anos, gosta de jogos de tabuleiro e auto-battlers no browser
- **Goal**: Criar criaturas, montar uma arena, definir movimentos e assistir à simulação de batalha no grid 5×5
- **Contexto**: Desktop, sessão de lazer de 15–45 min, broadband ≥ 10 Mbps
- **Métrica de sucesso**: Completar o loop register → creature → arena → simulate em < 5 minutos

---

## Jornada Completa

### Stage 1: Onboarding — Registro e Login

**O que o usuário faz:**
- Acessa a URL do jogo pela primeira vez
- Vê a landing page com o nome do jogo e CTA para registrar/logar
- Preenche username, email e senha
- Confirma registro e é redirecionado para o dashboard

**O que o usuário pensa:**
- "Parece rápido, só 3 campos"
- "Será que meu username já existe?"
- "Ok, registrei — e agora, por onde começo?"

**O que o usuário sente:**
- 😊 Alívio (registro simples, sem verificação de email)
- 😕 Leve incerteza sobre o próximo passo

**Pain points:**
- Se o formulário não dá feedback imediato sobre username/email duplicado → frustração
- Se após o registro não há indicação clara do próximo passo → desorientação

**Oportunidades de design:**
- Validação inline em tempo real (username disponível ✓ / indisponível ✗)
- Pós-registro: onboarding mínimo — "Crie sua primeira criatura!" como CTA imediato
- Armazenar token em memória (Constitution II) — transição invisível para o usuário

**Endpoints ativos:**
- `POST /auth/register` → `201 Created`
- `POST /auth/login` → `200 OK` + JWT token

---

### Stage 2: Criação de Criaturas — Montando o Exército

**O que o usuário faz:**
- Acessa a tela de criaturas (vazia na primeira vez)
- Clica em "Nova Criatura"
- Preenche: nome, seleciona ícone (emoji picker), define power (slider ou input numérico), escolhe posição inicial no mini-grid 5×5 (clicando na célula)
- Vê preview da criatura no grid antes de salvar
- Repete até ter ~5 criaturas

**O que o usuário pensa:**
- "Legal, posso clicar direto no grid para posicionar!"
- "Qual a diferença de power 3 vs power 7? Preciso de contexto"
- "Quero ver todas as criaturas que criei de uma vez"

**O que o usuário sente:**
- 😌 Satisfação ao ver a criatura aparecer no mini-grid
- 🤔 Dúvida se power tem limites ou se há balanceamento
- 😊 Engajamento ao personalizar com ícones

**Pain points:**
- Se a posição inicial só aceita coordenadas numéricas, é confuso (row 0–4, col 0–4)
- Se não há preview visual, o usuário não sabe onde a criatura vai aparecer
- Se não há indicação de posições já ocupadas por outras criaturas, gera conflitos
- Power sem contexto: "7 é muito ou pouco?"

**Oportunidades de design:**
- Mini-grid interativo (5×5) para seleção de posição — clique na célula em vez de digitar coordenadas
- Tooltip no power: "Power determina quem vence batalhas. Maior power = mais forte"
- Badge visual do power na lista de criaturas (cor escalonada: verde=baixo, vermelho=alto)
- Estado vazio amigável: "Nenhuma criatura ainda. Crie a primeira! 🐉"

**Endpoints ativos:**
- `POST /creatures` → `201 Created`
- `GET /creatures` → lista paginada
- `PUT /creatures/{id}` → edição
- `DELETE /creatures/{id}` → remoção

---

### Stage 3: Montagem da Arena — Preparando o Campo

**O que o usuário faz:**
- Vai para a tela de arenas
- Clica em "Nova Arena", digita um nome
- Vê o grid 5×5 vazio da arena com status `pending`
- Seleciona criaturas da sua lista para adicionar à arena
- Para cada criatura, define a sequência de movimentos (até 3 moves: UP/DOWN/LEFT/RIGHT)
- Vê preview animado do caminho da criatura no grid
- Confirma cada participante

**O que o usuário pensa:**
- "Se eu botar Dragon com RIGHT → DOWN → RIGHT, onde ele vai parar?"
- "Será que duas criaturas vão colidir? Onde vai ter batalha?"
- "Preciso de um jeito visual de ver os caminhos antes de simular"

**O que o usuário sente:**
- 🤩 Excitação estratégica — planeja caminhos para forçar/evitar colisões
- 😰 Ansiedade leve — medo de errar os movimentos e não poder mudar depois
- 🧐 Foco/concentração — esta é a fase de planejamento estratégico core

**Pain points:**
- Se moves são apenas texto ("RIGHT, DOWN, RIGHT") sem visualização → muito abstrato
- Se não pode ver as rotas de criaturas já adicionadas ao posicionar novas → pode colidir sem querer
- Se a arena tranca imediatamente após adicionar participantes → sem chance de corrigir

**Oportunidades de design:**
- Seletor de movimentos visual: 4 botões direcionais (⬆️⬇️⬅️➡️) — cada clique adiciona ao array
- Preview de rota no grid: linha pontilhada mostrando o caminho planejado da criatura
- Mostrar posições e rotas de criaturas já adicionadas (semitransparentes) enquanto posiciona novas
- Grid interativo que mostra posição atual + destino a cada move
- Status badge proeminente: 🟡 Pendente | 🟢 Em andamento | 🏁 Finalizada
- Permitir remover participante antes da simulação (status `pending`)

**Endpoints ativos:**
- `POST /arenas` → `201 Created`
- `GET /arenas` → lista
- `GET /arenas/{id}` → detalhes + board
- `POST /arenas/{id}/participants` → `201 Created`

---

### Stage 4: Simulação — A Batalha

**O que o usuário faz:**
- Com a arena montada (≥ 2 criaturas), clica em "Simular Batalha"
- Escolhe entre: "Simulação Completa" ou "Round por Round"
- Assiste ao grid atualizar a cada round:
  - Criaturas se movem para novas posições
  - Colisões são destacadas (⚔️ / 🤺)
  - Eventos de batalha aparecem no log lateral
  - Eliminados ficam com visual de "morte" (ícone esmaecido + ☠️)
  - Placar atualiza em tempo real
- Ao final, vê a tela de resultados com ranking

**O que o usuário pensa:**
- "Uau, Dragon destruiu Goblin! Sabia que ia acontecer naquela célula"
- "Peraí, como Dragon matou Ogre E Troll ao mesmo tempo? Ah, os três foram pra mesma célula"
- "Quero ver round 2 de novo pra entender melhor"

**O que o usuário sente:**
- 🤩 Empolgação durante as batalhas
- 😮 Surpresa nos combates inesperados
- 😊 Satisfação ao ver a estratégia funcionar
- 🤔 Curiosidade pelo replay

**Pain points:**
- Se a simulação é instantânea (dados JSON brutos) → nenhuma emoção; perda do "momento"
- Se não há log explicando o que aconteceu → o resultado é confuso
- Se movimentos simultâneos não são explicados → "por que 3 criaturas estão na mesma célula?"
- Se não há replay → o jogador perde detalhes em rounds rápidos

**Oportunidades de design:**
- Transição animada entre states do grid (CSS transitions ou simplesmente delay entre boards)
- Log de eventos no painel lateral com ícones e texto narrativo
- Botão "Passo a Passo" (usa `next-round`) vs "Rodar Tudo" (usa `simulate`)
- Controles de playback: ⏮ ⏪ ⏸ ▶️ ⏩ ⏭ para navegar entre rounds
- Célula de batalha brilha/pulsa antes de revelar o resultado
- Tooltip em criatura eliminada: "Derrotado por 🐉 Dragon (Power 7) no Round 1"
- Board state snapshots navegáveis (já disponíveis na API: `rounds[].board`)

**Endpoints ativos:**
- `POST /arenas/{id}/simulate` → simulação completa
- `POST /arenas/{id}/next-round` → round único
- `GET /arenas/{id}` → estado atualizado do board

---

### Stage 5: Resultados — Placar e Reflexão

**O que o usuário faz:**
- Vê a tela de resultados finais com:
  - Ranking das criaturas (1º, 2º, etc.)
  - Score de cada criatura
  - Indicação de vivo vs eliminado
  - Resumo dos confrontos por round
- Decide: criar nova arena com criaturas diferentes ou ajustar movimentos

**O que o usuário pensa:**
- "Dragon com 12 pontos porque venceu Goblin (3) + Ogre (5) + Troll (4)"
- "Wizard sobreviveu mas com 0 pontos — preciso reposicionar"
- "Quero tentar de novo com movimentos diferentes"

**O que o usuário sente:**
- 🏆 Orgulho se a estratégia funcionou
- 🤔 Reflexão sobre como melhorar
- 🔄 Vontade de repetir o ciclo

**Pain points:**
- Se não há link "Nova Arena" ou "Tentar Novamente" → o loop de engajamento quebra
- Se os scores são apenas números sem contexto → não entende a composição
- Se não pode rever rounds antigos → perde a narrativa

**Oportunidades de design:**
- Tela de resultados com breakdown: "Round 1: +3 pts | Round 2: +9 pts"
- CTA proeminente: "🔄 Nova Batalha" e "📊 Ver Histórico"
- Tabela de scores com ícones de status: 💀 Eliminado | ❤️ Sobrevivente
- Links para o histórico de rounds: `GET /arenas/{id}/rounds`

**Endpoints ativos:**
- `GET /arenas/{id}/scores` → placar final com ranking
- `GET /arenas/{id}/rounds` → histórico

---

## Mapa Emocional por Stage

```
Stage        Emoção Dominante    Intensidade
─────────    ─────────────────   ───────────
1. Auth      Alívio / Neutro     ██░░░░░░░░ (2/10)
2. Criaturas Engajamento         █████░░░░░ (5/10)
3. Arena     Foco Estratégico    ███████░░░ (7/10)
4. Simulação Empolgação / Wow    ██████████ (10/10) ← PICO
5. Resultado Reflexão / Orgulho  ██████░░░░ (6/10)
```

**Implicação para design:** O investimento visual e de interação deve ser proporcional à intensidade emocional. Stage 4 (Simulação) é o *money moment* — deve receber a melhor experiência visual do produto.

---

## Pontos Críticos de Abandono

| Ponto | Risco | Mitigação |
|-------|-------|-----------|
| Registro | Username/email duplicado sem feedback claro | Validação inline no blur do campo |
| Criação de criatura | Coordenadas de posição confusas | Mini-grid interativo clicável |
| Definição de moves | Sequência abstrata (texto) | Seletor visual com preview de rota |
| Simulação | Resultado instantâneo sem visualização | Animação step-by-step com controles de playback |
| Pós-resultado | Sem CTA para próxima ação | Botões "Nova Batalha" e "Ajustar Criaturas" |
