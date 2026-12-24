# Arquitetura técnica

## Visão geral

Aplicação estática, sem backend e sem build. O navegador carrega `index.html`, o CSS e os módulos JavaScript. O Three.js e as fontes ficam no próprio repositório, sem CDN.

## Módulos

| Módulo | Responsabilidade |
| --- | --- |
| `js/main.js` | Entrada, detecção de WebGL, montagem do prédio com progresso real |
| `js/core/store.js` | Estado, pontuação, conquistas, classificação e salvamento |
| `js/core/audio.js` | Efeitos e música sintetizados com Web Audio |
| `js/core/util.js` | Seletores, ícones e escape de texto |
| `js/data/` | Desafios, departamentos, avatares e referências do Microsoft Learn |
| `js/ui/game.js` | Controlador: navegação, diálogos, caderno, decisão, resultado e tela final |
| `js/ui/architecture.js` | Painel da solução Microsoft, com diagrama em raias |
| `js/ui/presenter.js` | Modo apresentador |
| `js/ui/modal.js` | Janelas, foco e teclado |
| `js/world/world.js` | Cena, câmera isométrica, seleção, transições e evolução do prédio |
| `js/world/rooms.js` | As sete salas: mobília, pontos de navegação, objetos e elenco |
| `js/world/kit.js` | Construtor de geometria e catálogo de mobiliário |
| `js/world/character.js` | Personagem articulado, poses e retratos |
| `js/world/npc.js` | Máquina de estados e rotinas |
| `js/world/nav.js` | Grade de navegação e cálculo de rotas (A*) |
| `js/world/screens.js` | Telas das paredes e pisos |
| `js/world/effects.js` | Balões, marcadores, confete e robôs ajudantes |
| `js/world/soft.js` | Versão simplificada, sem WebGL |

O estado não conhece o 3D nem a interface. O mundo 3D avisa cliques e eventos, e `game.js` faz a ligação.

## Cena 3D

- Câmera ortográfica com 35 graus de elevação. O zoom é limitado e a sala inteira cabe na tela.
- A câmera considera o espaço ocupado pela interface, para que o diálogo e o caderno não cubram o que importa. Durante uma conversa, ela se aproxima de quem fala.
- O prédio é formado pelas próprias salas. Ao entrar em um andar, os outros se afastam e a câmera se aproxima.
- Cada sala junta suas peças em poucas malhas com cor por vértice, o que reduz as chamadas de desenho.

## Personagens

São 48, com rotinas independentes e sete estados: `Idle`, `Walking`, `Working`, `Talking`, `Interacting`, `Thinking` e `Reacting`. As rotinas usam pontos nomeados de cada sala. O caminho entre eles é calculado por A* em uma grade que conhece os móveis.

## Desempenho

- Limite de 60 ou 30 quadros por segundo e pausa quando a aba está oculta.
- Qualidade alta, média ou leve. No modo automático, o jogo reduz a qualidade se os quadros demorarem.
- Se o navegador interromper o WebGL, o jogo tenta recuperar a cena. Se não conseguir, oferece recarregar ou usar a versão simplificada.

## Versão simplificada

`soft.js` desenha a mesma cena em um Canvas 2D, com buffer de profundidade próprio e sem sombras. O cenário parado fica em cache, e só o que se move é refeito. Para testar, abra o jogo com `#leve` no fim do endereço.

## Salvamento

Fica no `localStorage`, na chave `cmc-agent-challenge-v1`. O progresso de versões anteriores tem outro formato e não é aproveitado. O jogo não envia dados para nenhum servidor.

## Limites conhecidos

- O progresso é local, por navegador.
- Os testes automatizados rodaram no Chrome. Vale conferir em outros navegadores e em aparelhos reais antes de um evento.
