# Arquitetura técnica

## Visão geral

Aplicação estática, sem backend e sem build. O navegador carrega `index.html`, o CSS e os módulos JavaScript. O Three.js vem do CDN jsDelivr. Se o CDN ou o WebGL falhar, `main.js` ativa o fallback 2.5D em Canvas e o jogo continua jogável.

## Módulos

| Módulo | Responsabilidade |
| --- | --- |
| `src/main.js` | Entrada, detecção de Three.js/WebGL, fallback, ligação entre UI e cena |
| `src/building.js` | Cena Three.js, prédio de 7 andares, salas, câmera isométrica, raycast de clique, zoom, luz e sombra |
| `src/departments.js` | Mobília por sala e nomes/cargos dos NPCs |
| `src/npcs.js` | Modelo low-poly do NPC e máquina de estados |
| `src/challenges.js` | Dados dos 21 desafios e das arquiteturas Microsoft |
| `src/game.js` | Estado, pontuação, conquistas, classificação e save em localStorage |
| `src/ui.js` | HUD, diálogos, fluxo Conversar/Investigar/Decidir/Aprender, modal de solução, tela final |
| `src/presenter.js` | Modo apresentador |
| `src/audio.js` | Sons sintetizados com WebAudio |

## Cena 3D

- Câmera ortográfica posicionada em `(14, 14, 14)`, olhando para a origem: perspectiva isométrica fixa, sem controle manual de câmera.
- Zoom limitado entre 0,7 e 1,6, por botões e pela roda do mouse.
- Luz ambiente + luz direcional com sombras suaves (PCFSoft).
- Geometrias e materiais simples e reutilizados (low-poly), para manter o desempenho.
- Clique por raycast: andares no prédio, NPCs e objetos na sala.
- Cada andar tem cor própria, janelas, mobília em miniatura e mini NPCs. Andares concluídos ganham cor verde e estrela dourada.
- Cada sala tem parede de fundo e lateral, janelas, mobília própria do departamento, NPCs com rotas e painel que muda de vermelho (alerta) para verde (resolvido).

## NPCs

Máquina de estados com seis estados: `idle`, `walking`, `working`, `talking`, `thinking`, `reacting`. Cada NPC tem pontos de rota (waypoints) dentro da sala e caminha entre eles, com animação de pernas e braços. O líder de cada departamento tem distintivo dourado e abre os desafios. Clicar em um NPC abre o diálogo com nome e cargo.

## Estado e save

`src/game.js` guarda tudo em `localStorage` na chave `cmc-agent-challenge-v1`: nome do jogador, pontuação, desafios resolvidos (com pontos e tentativas), tentativas por desafio, bônus de departamento e de empresa, e conquistas. O jogo não envia nada para nenhum servidor.

## Fluxo de um desafio

`ui.js` controla os quatro passos. No passo Decidir, as alternativas descrevem abordagens de negócio e arquitetura, sem nomear a ferramenta Microsoft. A correção chama `recordAttempt`, que aplica 100/50/25 pontos conforme a tentativa e só pontua uma vez por desafio. O passo Aprender mostra justificativa, aprendizado e o botão para o modal da solução Microsoft, com fluxo visual em etapas, produtos, segurança e links do Microsoft Learn.

## Modo apresentador

`presenter.js` mantém um estado próprio, separado do progresso normal. Ele lista todos os departamentos e desafios, abre qualquer um direto, revela a resposta, reinicia as tentativas daquele desafio e esconde a pontuação com uma classe CSS no `body`.

## Fallback 2.5D

Quando `window.THREE` não existe ou a criação do renderer falha, `main.js` desenha o prédio em um `<canvas>` 2D com projeção isométrica manual e permite entrar nos departamentos pelo clique e pela lista lateral. Os painéis, desafios e pontuação funcionam do mesmo jeito.

## Limites conhecidos

- O progresso é local, por navegador. Não há sincronização entre dispositivos.
- O Three.js depende da internet para carregar do CDN na primeira vez. Sem ele, o jogo usa o fallback 2.5D.
- Não há integração real com serviços Microsoft. As arquiteturas são conceituais, para ensino.
