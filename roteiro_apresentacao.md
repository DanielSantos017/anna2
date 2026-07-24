# Roteiro de Apresentação: Dashboard de Análise Fatorial
**Curso:** Administração de Empresas
**Tema:** Tomada de Decisão Baseada em Dados (Data-Driven)

---

## 1. Introdução (1 - 2 Minutos)
**"Bom dia/Boa noite a todos."**
Hoje vamos apresentar uma ferramenta desenvolvida para transformar dados brutos em inteligência de negócios. Construímos um **Dashboard Interativo de Análise Fatorial** utilizando tecnologias modernas de desenvolvimento web (Next.js).

**O Problema que resolvemos:**
Muitas vezes, empresas aplicam questionários enormes, mas a gestão se perde em dezenas de perguntas isoladas. Nosso objetivo com este aplicativo é simplificar a visão do administrador: transformar 120 respostas de uma pesquisa complexa em "pilares" centrais de comportamento ou opinião.

---

## 2. A Origem dos Dados (1 Minuto)
Nós partimos de um banco de dados real (uma planilha Excel) com 120 respondentes.
A pesquisa capturou duas frentes principais:
1. **Dados Demográficos:** Gênero, Renda, Escolaridade, Idade.
2. **Escalas Likert:** Múltiplas perguntas onde o usuário deu uma nota (ex: de 1 a 5).

No menu lateral do nosso aplicativo, temos a aba **Demografia**, que cruza de forma visual e interativa quem é o público que estamos analisando, permitindo que a gestão saiba exatamente "quem está falando".

---

## 3. O Que é a Análise Fatorial na Visão Gerencial? (2 - 3 Minutos)
*(Neste momento, mostre a tela "Visão Geral" do Dashboard)*

Na administração, tempo é dinheiro e foco é essencial. Em vez de o gestor analisar 15 ou 20 perguntas separadamente, o aplicativo usa um algoritmo estatístico (PCA - Análise de Componentes Principais) para **agrupar as perguntas que andam juntas**.

**Conceitos-chave traduzidos para negócios:**
- **Fatores:** São os grandes "pilares" ou "dimensões". Se várias perguntas sobre "preço" e "desconto" tiveram respostas parecidas, o aplicativo cria automaticamente um Fator chamado, por exemplo, "Sensibilidade a Preço".
- **Variância Explicada:** É a métrica de "confiança" da nossa redução. Mostra no topo da tela, em porcentagem, o quanto esses novos Pilares conseguem explicar o comportamento total dos clientes.
- **Cargas Fatoriais (Loadings):** É o peso. Mostra no gráfico de barras quais perguntas individuais mais impactaram a formação daquele pilar.

---

## 4. Dinamismo e Filtros (2 Minutos)
*(Demonstre o uso dos filtros no aplicativo)*

O grande diferencial gerencial deste Dashboard não é ser apenas um relatório estático, mas uma ferramenta de investigação.
Se quisermos saber se a estrutura de pensamento das **Mulheres** é diferente da dos **Homens**, ou se clientes de **Alta Renda** se comportam de forma diferente, nós usamos os filtros no topo.

**A Mágica da Ferramenta:**
Ao mudar o filtro, o aplicativo não apenas esconde dados; ele **recalcula toda a matriz matemática em tempo real**. Isso permite que o administrador faça simulações instantâneas de mercado para públicos segmentados.

*(Mostre o Gráfico de Dispersão)*
O gráfico de dispersão plota os indivíduos. Ele serve para o gestor identificar **Clusters (nichos de mercado)**. Podemos ver visualmente se existe um grupo de pessoas muito isolado no quadrante, o que pode representar uma oportunidade de nicho.

---

## 5. Conclusão e Encerramento (1 Minuto)
Por que uma ferramenta com UI/UX profissional, minimalista e limpa importa para a Administração?
Porque a interface limpa reduz a carga cognitiva do tomador de decisão. Sem cores distrativas e sem poluição visual, o olhar do gestor vai direto para o que importa: **os dados e a estratégia**.

Com este projeto, provamos que é possível integrar matemática estatística avançada com uma interface de negócios elegante e fluida, transformando dados brutos em ação.

**"Muito obrigado(a)!"**
