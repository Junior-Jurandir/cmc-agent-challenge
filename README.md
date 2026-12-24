# CMC Agent Challenge

Simulador corporativo 3D isométrico. Você é um consultor de transformação digital na CMC Corporation, uma empresa fictícia com sete departamentos. Entre nas salas, converse com as pessoas, investigue cada problema e escolha a melhor abordagem. A arquitetura Microsoft só é revelada depois da sua decisão.

Slogan: **Cada desafio tem uma solução. Você sabe escolher a certa?**

![Abertura do jogo, com o prédio de sete andares](docs/img/abertura.jpg)

## Como rodar

**Mais simples:** abra `cmc-agent-challenge-offline.html` com dois cliques. É o jogo inteiro em um único arquivo e funciona sem internet, ideal para workshops. Abrir o `index.html` com dois cliques leva para esse mesmo arquivo.

**Para desenvolver:** use um servidor local, porque o navegador não carrega módulos JavaScript direto do disco.

```bash
python3 -m http.server 8000
```

Depois abra `http://localhost:8000`.

O jogo pede um navegador moderno. Sem WebGL, ele troca sozinho para uma versão simplificada em Canvas e continua completo.

## Como jogar

1. Digite seu nome e escolha seu consultor.
2. Clique em um andar do prédio.
3. Procure quem tem o sinal amarelo: é a pessoa responsável pelos desafios da sala.
4. Siga as quatro etapas de cada desafio:
   - **Conversar:** entenda o contexto.
   - **Investigar:** siga as lupas azuis e reúna pistas com pessoas e objetos (processo atual, dificuldades, sistemas, dados, restrições e objetivos). Com quatro das seis pistas, você já pode propor uma solução.
   - **Decidir:** compare três abordagens. Nenhuma cita a ferramenta Microsoft.
   - **Aprender:** veja o resultado, a justificativa e a comparação das três propostas.
5. Clique em **Visualizar solução Microsoft** para ver o diagrama animado, os produtos, a segurança, os cuidados e as referências oficiais.

![Investigação em andamento na sala de TI](docs/img/investigacao.jpg)

### Atalhos

| Tecla | Ação |
| --- | --- |
| 1 a 7 | Ir para um andar |
| B | Voltar ao prédio |
| C | Abrir ou fechar o caderno |
| P | Ligar o modo apresentador |
| F | Tela cheia |

## Pontuação

| Evento | Pontos |
| --- | --- |
| Acerto na primeira tentativa | 100 |
| Acerto na segunda tentativa | 50 |
| Acerto na terceira tentativa | 25 |
| Departamento concluído | 150 |
| Empresa concluída (21 desafios) | 500 |

O máximo é 3.650 pontos. Um desafio resolvido não pontua de novo. O progresso fica salvo somente no navegador (localStorage).

Classificações: Observador digital, Analista de processos, Consultor de IA, Arquiteto de soluções e Estrategista agêntico.

## Modo apresentador

Feito para workshops e demonstrações comerciais. Ele usa um progresso separado, então apresentar não altera os pontos de ninguém.

- Abrir qualquer departamento e qualquer desafio direto.
- Mostrar as alternativas, revelar a resposta e reiniciar um desafio.
- Mostrar a arquitetura Microsoft.
- Esconder a pontuação e usar a tela cheia.
- Alternar para a empresa já evoluída, para comparar antes e depois.

Com o painel aberto e um desafio escolhido: **D** mostra as alternativas, **R** revela, **A** abre a arquitetura e **Z** reinicia.

![Solução Microsoft com o diagrama em raias](docs/img/arquitetura.jpg)

## Estrutura

```text
index.html                          Página e estrutura da interface
cmc-agent-challenge-offline.html    Jogo inteiro em um arquivo (gerado)
css/style.css                       Visual da interface
fonts/                              Baloo 2 e Figtree
js/
  main.js                           Partida e escolha do motor gráfico
  core/                             Estado, pontuação, som e utilitários
  data/                             Os 21 desafios, departamentos e referências
  ui/                               Diálogos, decisão, arquitetura e apresentador
  world/                            Cena 3D, salas, personagens e navegação
  vendor/                           Three.js 0.180
tools/                              Geração do arquivo offline e checagem
docs/                               Arquitetura, design e lista dos desafios
```

## Alterar o conteúdo

Os textos dos desafios ficam em `js/data/`. Depois de editar:

```bash
node tools/checar-desafios.mjs   # confere se os 21 desafios estão completos
node tools/gerar-offline.mjs     # atualiza o arquivo offline (precisa de internet na primeira vez)
```

## Tecnologias

HTML5, CSS3, JavaScript em módulos, Three.js e Web Audio. O jogo não precisa de build nem de backend, e não carrega nada de terceiros.

## Referências Microsoft

As arquiteturas foram conferidas no Microsoft Learn em dezembro de 2026, e cada solução traz os links usados. São representações conceituais, para ensino: o jogo não se conecta a serviços reais. Recursos, disponibilidade e licenciamento mudam com frequência, então confirme na documentação antes de propor a um cliente. Os benefícios descritos são esperados, não resultados medidos.

## Identidade visual e licenças de terceiros

Personagens, mobiliário e cenários são originais, criados para este jogo. O Three.js usa licença MIT. As fontes Baloo 2 e Figtree usam a SIL Open Font License. Os textos das licenças estão junto dos arquivos.
