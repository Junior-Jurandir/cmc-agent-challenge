# CMC Agent Challenge

Simulador corporativo 3D isométrico. Você é um consultor de transformação digital na CMC Corporation, uma empresa fictícia com sete departamentos. Entre nas salas, converse com os líderes, investigue cada problema e escolha a melhor solução. A arquitetura Microsoft só é revelada depois da sua decisão.

Slogan: **Cada desafio tem uma solução. Você sabe escolher a certa?**

## Como rodar

Opção 1, a mais simples: abra o arquivo `index.html` no navegador. Ele é um arquivo único e autocontido, com o Three.js embutido, então não precisa de servidor nem de internet para o 3D (só as fontes do Google, que são opcionais).

Opção 2, servidor local:

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

Requisito: navegador moderno com WebGL. Se o WebGL falhar, o jogo abre em modo 2.5D em Canvas e continua jogável.

## Como jogar

1. Digite seu nome na abertura.
2. Clique em um andar na lista de departamentos ou no prédio 3D.
3. Dentro da sala, clique no líder do departamento (ele tem um distintivo dourado).
4. Siga o fluxo de cada desafio:
   - **1. Conversar:** entenda o contexto, o problema e o objetivo.
   - **2. Investigar:** leia os quatro cartões (processo atual, dificuldades, sistemas, dados e restrições).
   - **3. Decidir:** escolha entre três abordagens. O nome da ferramenta Microsoft não aparece antes da escolha.
   - **4. Aprender:** veja o resultado, a justificativa e a solução recomendada.
5. Depois de resolver, clique em **Visualizar solução Microsoft** para ver produtos, fluxo da arquitetura, benefícios, segurança e referências oficiais.

## Pontuação

| Evento | Pontos |
| --- | --- |
| Acerto na primeira tentativa | 100 |
| Acerto na segunda tentativa | 50 |
| Acerto na terceira tentativa | 25 |
| Departamento concluído | 150 |
| Empresa concluída (21 desafios) | 500 |

Não há pontos repetidos para um desafio já resolvido. Nesta versão de arquivo único, o progresso fica na sessão do navegador e pode ser baixado em JSON nos ajustes. Ao concluir um departamento, o andar muda de cor, o painel passa a mostrar indicador positivo e há uma celebração. Ao concluir os 21 desafios, abre a tela final com pontuação, classificação e conquistas.

Classificações: Estagiário de transformação, Analista júnior, Consultor, Consultor sênior, Especialista em agentes, Consultor CMC.

## Modo apresentador

Clique em **Apresentador** no topo. Nesse modo você pode:

- Abrir qualquer departamento e qualquer desafio direto.
- Revelar a resposta correta antes de decidir.
- Reiniciar um desafio.
- Mostrar a arquitetura Microsoft.
- Esconder a pontuação.
- Alternar para tela cheia.

É o modo feito para workshops e demonstrações comerciais, sem exigir concluir os desafios em ordem.

## Estrutura

```text
index.html          O jogo completo em arquivo único (Three.js embutido)
styles.css          Visual da versão modular anterior, mantido no repositório
src/                Código da versão modular anterior, mantido no repositório
  main.js           Entrada, Three.js e fallback 2.5D
  building.js       Prédio de 7 andares e salas internas
  departments.js    Mobília e nomes dos NPCs por departamento
  npcs.js           NPCs low-poly e máquina de estados
  challenges.js     Os 21 desafios e as arquiteturas Microsoft
  game.js           Estado, pontuação, conquistas e save
  ui.js             HUD, diálogos e fluxo de investigação
  presenter.js      Modo apresentador
  audio.js          Sons sintetizados com WebAudio
docs/
  ARCHITECTURE.md   Arquitetura técnica
  GAME_DESIGN.md    Design do jogo e gamificação
  CHALLENGES.md     Tabela dos 21 desafios
```

## Tecnologias

- HTML5, CSS3, JavaScript ES6+.
- Three.js embutido no `index.html` para o 3D, com fallback 2.5D em Canvas.
- WebAudio para sons sintetizados, sem arquivos de áudio.
- Sem build, sem dependências instaladas e sem backend.

## Os 21 desafios

Três por departamento: TI (suporte inteligente, automação de solicitações, investigação de incidentes), RH (políticas internas, onboarding, desenvolvimento), Financeiro (despesas, cobrança, fechamento), Marketing (produção, monitoramento, inteligência competitiva), Pré-vendas (descoberta técnica, arquitetura, demonstrações), Comercial (preparação de reuniões, oportunidades, propostas) e Diretoria (briefing executivo, indicadores, riscos). O resumo completo está em `docs/CHALLENGES.md`.

## Referências Microsoft

As soluções usam apenas o ecossistema Microsoft documentado: Microsoft 365 Copilot, Agent Builder, Microsoft Copilot Studio, Agent Flows, Power Automate, Microsoft Graph, SharePoint, Dataverse, Microsoft Foundry e Agent 365. Cada solução no jogo traz links para o Microsoft Learn. Nenhuma funcionalidade, licença ou integração foi inventada. Os benefícios descritos são esperados, não resultados garantidos.

## Identidade visual

Identidade original, criada para este jogo. Não usa personagens, mobiliário, marcas ou outros elementos do Habbo Hotel ou de qualquer outro jogo.
