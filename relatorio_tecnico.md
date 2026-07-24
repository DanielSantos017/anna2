# Relatório Técnico: Dashboard de Análise Fatorial

## 1. Visão Geral do Projeto
Este relatório descreve a estrutura e o funcionamento do Dashboard Interativo desenvolvido para a disciplina de Administração. O objetivo da aplicação é transformar dados brutos coletados via formulário em insights estruturados, facilitando a tomada de decisão gerencial por meio de técnicas de análise multivariada.

## 2. Estrutura da Base de Dados
A aplicação processa uma base de dados contendo as respostas de 120 participantes. Os dados estão divididos em duas categorias principais:
*   **Dados Demográficos:** Informações de segmentação do público, incluindo Gênero, Faixa Etária, Renda e Escolaridade. Estas variáveis são utilizadas para filtragem e agrupamento.
*   **Variáveis de Escala Likert:** Múltiplas questões onde os respondentes atribuíram notas (ex: de 1 a 5). Estas respostas compõem a base matemática para a extração dos fatores.

## 3. Metodologia: Análise Fatorial (PCA)
O coração da aplicação é o algoritmo de Análise de Componentes Principais (PCA), executado de forma dinâmica. Em um contexto de administração, a Análise Fatorial é utilizada para reduzir a complexidade: em vez de analisar dezenas de perguntas separadamente, o modelo identifica padrões de correlação e agrupa as perguntas em **Fatores** (ou pilares de comportamento).

### 3.1. Métricas Apresentadas no Dashboard
*   **Variância Explicada:** Representa o percentual de informação (ou comportamento) original que foi retido pelos fatores extraídos. Quanto maior, mais representativo é o modelo.
*   **Cargas Fatoriais (Loadings):** Indicam a força da relação entre cada pergunta original e o novo fator criado. O aplicativo exibe essas cargas através de gráficos de barras e tabelas, permitindo ao gestor identificar quais variáveis "pesam" mais em cada pilar.

## 4. Funcionalidades e Interatividade do Aplicativo
A aplicação foi projetada com foco em usabilidade e design minimalista (Clean Design), sem distrações, ideal para apresentações executivas. 

### 4.1. Recálculo Dinâmico (Filtros Demográficos)
Diferente de relatórios estáticos, o Dashboard permite a aplicação de filtros (ex: filtrar apenas respostas do gênero feminino ou de determinada faixa de renda). Ao aplicar um filtro, a aplicação **recalcula toda a matriz matemática (PCA) em tempo real**. Isso permite aos tomadores de decisão observar como a estrutura de pensamento (os fatores) muda dependendo do segmento de mercado analisado.

### 4.2. Visualização de Dados
*   **Gráfico de Dispersão (Scatter Plot):** Plota os respondentes com base em seus *scores* nos fatores extraídos. Permite a identificação visual de *clusters* (nichos de mercado) ou perfis de clientes isolados. O usuário pode alternar quais fatores deseja comparar nos eixos X e Y.
*   **Gráfico de Barras de Loadings:** Facilita a visualização rápida de quais perguntas definem cada fator.
*   **Aba de Demografia:** Apresenta a contagem exata e a distribuição do perfil do público analisado através de gráficos de barras horizontais, garantindo que o gestor conheça a fundo a amostra populacional subjacente à análise.

## 5. Conclusão Gerencial
O aplicativo demonstra como ferramentas de estatística avançada podem ser integradas a interfaces de negócios fluidas e intuitivas. Ele permite que profissionais de administração saiam de uma gestão baseada em intuição (achismos) para uma abordagem Data-Driven, segmentando e compreendendo padrões profundos de comportamento de seus clientes ou colaboradores.
