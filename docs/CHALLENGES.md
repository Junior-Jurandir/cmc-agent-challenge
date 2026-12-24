# Os 21 desafios

Três por departamento. No jogo, a solução Microsoft só aparece depois da decisão. **Este arquivo contém as respostas.**

## 1º andar: Tecnologia da Informação

| Desafio | Abordagem recomendada | Solução Microsoft | Complexidade |
| --- | --- | --- | --- |
| Central de suporte inteligente | Agente de suporte com base aprovada e transbordo | Agente de help desk no Copilot Studio | Média |
| Automação de solicitações | Fluxo de regras fixas com aprovação registrada | Fluxo de solicitações com aprovação no Power Automate | Baixa |
| Investigação de incidentes | Agente que investiga e propõe a correção | Investigação assistida com Azure SRE Agent | Média |

## 2º andar: Recursos Humanos

| Desafio | Abordagem recomendada | Solução Microsoft | Complexidade |
| --- | --- | --- | --- |
| Assistente de políticas internas | Agente de conhecimento restrito às políticas oficiais | Agente de políticas no Agent Builder | Baixa |
| Onboarding inteligente | Processo orquestrado com agente de apoio | Workflow de admissão com agente de boas-vindas | Média |
| Desenvolvimento profissional | Perfil validado pela pessoa e sugestões guiadas | Aprendizagem personalizada com People Skills e Learning Agent | Média |

## 3º andar: Financeiro

| Desafio | Abordagem recomendada | Solução Microsoft | Complexidade |
| --- | --- | --- | --- |
| Análise de despesas | Extração com regra de política e exceções | Workflow de despesas com extração de documentos | Média |
| Cobrança e inadimplência | Preparação assistida de cobranças com revisão do analista | Preparação diária de cobranças com revisão humana | Média |
| Fechamento financeiro | Checklist orquestrado com conciliação assistida | Orquestração do fechamento com conciliação assistida | Alta |

## 4º andar: Marketing

| Desafio | Abordagem recomendada | Solução Microsoft | Complexidade |
| --- | --- | --- | --- |
| Produção de campanhas | Agente de redação fundamentado no guia de marca | Agente redator da marca no Agent Builder | Baixa |
| Monitoramento de campanhas | Métricas unificadas, regras de alerta e IA | Monitoramento diário com Power BI e workflow | Média |
| Inteligência competitiva | Pesquisa profunda assistida, com fontes | Pesquisa competitiva com o agente Researcher | Baixa |

## 5º andar: Pré-vendas

| Desafio | Abordagem recomendada | Solução Microsoft | Complexidade |
| --- | --- | --- | --- |
| Descoberta técnica | Agente guia com perguntas adaptáveis e registro | Agente guia de descoberta no Copilot Studio | Média |
| Assistente de arquitetura | Sistema multiagente em código, com avaliação | Assistente multiagente no Microsoft Foundry | Alta |
| Preparação de demonstrações | Biblioteca curada e criação assistida | Demonstrações com biblioteca curada e Copilot no PowerPoint | Baixa |

## 6º andar: Comercial

| Desafio | Abordagem recomendada | Solução Microsoft | Complexidade |
| --- | --- | --- | --- |
| Preparação para reuniões | Assistente de vendas integrado ao CRM e à agenda | Preparação de reunião com o agente de Vendas | Baixa |
| Atualização de oportunidades | Sugestões das conversas com aceite do vendedor | Atualização assistida do CRM com o agente de Vendas | Baixa |
| Acompanhamento de propostas | Agente proativo que propõe o próximo passo | Agente proativo de acompanhamento no Copilot Studio | Média |

## 7º andar: Diretoria Executiva

| Desafio | Abordagem recomendada | Solução Microsoft | Complexidade |
| --- | --- | --- | --- |
| Briefing executivo | Assistente pessoal agendado, com o acesso dela | Briefing diário com tarefa agendada no Copilot | Baixa |
| Acompanhamento de indicadores | Agente analítico sobre o modelo oficial de indicadores | Agente analítico no Copilot Studio sobre o Power BI | Média |
| Gestão de riscos | Agente coordenador, agentes das áreas e governança | Agentes conectados com governança pelo Agent 365 | Alta |

## Estrutura de cada desafio

Os dados ficam em `js/data/challenges-*.js`: contexto, problema, objetivo, seis pistas, três alternativas com explicação, resultado, justificativa, aprendizado e a solução Microsoft com produtos, funcionamento, complexidade, critérios, benefícios, segurança, cuidados, fluxo de seis passos e referências.
