# Design do jogo

## Premissa

O jogador é um consultor de transformação digital que visita a CMC Corporation, uma empresa fictícia com sete andares. Cada andar tem um problema real de operação. O jogador precisa entender o problema antes de propor qualquer solução.

## Pilares

1. **O 3D é o jogo, não o enfeite.** O prédio é a navegação principal. Entrar em uma sala é entrar no problema daquele departamento.
2. **Investigar antes de decidir.** Nenhum desafio mostra as alternativas sem passar pela conversa e pelos cartões de investigação.
3. **A ferramenta vem depois da ideia.** As alternativas descrevem abordagens. A tecnologia Microsoft só aparece depois da decisão, como viabilizadora da abordagem certa.
4. **Aprender com o erro.** Errar não trava o jogo: o feedback explica por que aquela opção não era a melhor e a pontuação cai a cada tentativa.

## Estrutura dos departamentos

| Andar | Departamento | Sala | Líder |
| --- | --- | --- | --- |
| 1º | Tecnologia da Informação | Estações, servidores e painéis | Rafael Costa |
| 2º | Recursos Humanos | Atendimento, entrevistas e treinamento | Mariana Silva |
| 3º | Financeiro | Mesas de analistas, impressora e indicadores | Carlos Mendes |
| 4º | Marketing | Estações de design e painéis de campanha | Beatriz Lima |
| 5º | Pré-vendas | Consultores, demonstrações e arquiteturas | Thiago Almeida |
| 6º | Comercial | Vendedores, CRM e metas | Fernanda Rocha |
| 7º | Diretoria Executiva | Mesa de reuniões e indicadores | Ricardo Duarte |

Cada sala tem de 4 a 5 NPCs, com roupas e cores distintas, rotinas próprias e diálogo ao clicar.

## Gamificação

- Pontos: 100 na primeira tentativa, 50 na segunda, 25 na terceira.
- Bônus: 150 por departamento concluído, 500 por concluir a empresa.
- Sem pontos repetidos no mesmo desafio.
- Conquistas: Primeira solução, Departamento transformado, Meio caminho (11 desafios), Na primeira (acerto de primeira), Consultor CMC (21 desafios).
- Classificação por progresso: de Estagiário de transformação a Consultor CMC.
- Transformação visual: andar concluído fica verde com estrela, painel da sala troca o alerta vermelho por verde e a iluminação fica mais forte. A tela final resume pontuação, classificação e conquistas.

## Modo apresentador

Feito para workshops: acesso direto a qualquer desafio, revelação da resposta, reinício e pontuação oculta, com tela cheia. O apresentador pode conduzir a discussão sem jogar os desafios anteriores.

## Tom da escrita

Textos em pt-BR, diretos e humanos, sem jargão desnecessário. Os desafios usam situações que qualquer empresa reconhece: chamado repetido, proposta esquecida, fechamento atrasado, briefing feito na pressa. As soluções explicam o que muda na rotina, não só o nome do produto.

## Acessibilidade e desempenho

- Funciona com mouse e toque.
- Interface em HTML e CSS sobre a cena 3D, com textos legíveis.
- Modelos low-poly, geometrias reutilizadas e sombras simples.
- Sons sintetizados, com botão para desligar.
