# Relatório Técnico: Dashboard Avançado de Análise Fatorial

## 1. Visão Geral do Projeto
Este relatório descreve a estrutura e o funcionamento do Dashboard Interativo, concebido como uma ferramenta de apoio à decisão gerencial para o campo da Administração. A aplicação processa dados brutos oriundos de pesquisas (pesquisa de clima, satisfação de clientes, etc.) e extrai "fatores ocultos" de comportamento que facilitam a criação de estratégias orientadas por dados (Data-Driven).

## 2. Estrutura da Base de Dados
A aplicação processa uma amostra de 120 participantes. A base de dados é subdividida em dois blocos:
*   **Dados Demográficos:** Atributos descritivos (Gênero, Faixa Etária, Renda, Escolaridade) utilizados para filtragem dinâmica.
*   **Variáveis em Escala Likert:** Múltiplas perguntas onde os respondentes conferiram notas de 1 a 5. Este bloco forma a matriz matemática sobre a qual as rotinas estatísticas operam.

## 3. Metodologia: Validação e Análise Fatorial
Diferente de painéis de visualização simples (BI tradicional), este sistema aplica métodos estatísticos multivariados rigorosos em tempo real.

### 3.1. Testes de Adequação da Amostra (Validação)
Antes de extrair fatores, o sistema avalia se a base de dados possui correlações fortes o suficiente:
*   **Índice KMO (Kaiser-Meyer-Olkin):** Mede a proporção de variância que pode ser variância comum. O aplicativo classifica e alerta o gestor: valores acima de 0.8 são excelentes, acima de 0.6 são aceitáveis.
*   **Teste de Esfericidade de Bartlett:** Testa a hipótese nula de que a matriz de correlação é uma matriz identidade (ou seja, variáveis 100% independentes). Um *P-Valor* significativo (< 0.05) indica que a Análise Fatorial é válida.

### 3.2. Análise de Componentes Principais (PCA) e Rotação Varimax
O núcleo da inteligência artificial:
*   **Extração PCA:** Agrupa as variáveis altamente correlacionadas em um número menor de variáveis complexas chamadas "Fatores". O Dashboard exibe a % de *Variância Explicada* por estes fatores.
*   **Rotação Ortogonal (Varimax):** Algoritmo iterativo de Kaiser aplicado às cargas fatoriais. Ele maximiza as correlações altas e minimiza as baixas, tornando a matriz "limpa". Para o administrador, o Varimax permite dar "nomes" ou "rótulos" claríssimos para cada Fator (ex: "Fator 1 = Qualidade do Produto", "Fator 2 = Atendimento").

## 4. Funcionalidades de Negócios e Usabilidade
A interface (UI) adota o paradigma *Clean Design* e *Dark Mode*, ideal para apresentações executivas. Todo o processamento estatístico (Matrizes, SVD, Qui-Quadrado) ocorre em Node.js (JavaScript), sem depender de linguagens legadas.

### 4.1. Filtros Demográficos Dinâmicos
A grande inovação gerencial da ferramenta é o seu motor reativo. Ao aplicar um filtro (ex: "apenas pessoas de Alta Renda" e do "Gênero Feminino"), **toda a matemática é recalculada**:
O KMO, Bartlett, Cargas de PCA e Rotação Varimax mudam instantaneamente. Isso evidencia ao tomador de decisão se diferentes nichos de mercado estruturam seus pensamentos (Fatores) da mesma forma ou se possuem prioridades distintas.

### 4.2. Gráficos Interativos
*   **Gráfico de Dispersão (Scatter Plot):** Mapa de posicionamento. Exibe cada respondente no "espaço" formado pelos fatores escolhidos, revelando *clusters* (nichos de clientes com comportamentos parecidos).
*   **Matriz e Barras (Varimax vs Normal):** Permitem ao analista comparar rapidamente a carga de cada pergunta nos pilares da empresa.
*   **Módulo Demográfico:** Uma visão clara da distribuição de frequência da amostra, garantindo que o gestor conheça o perfil do público selecionado antes de inferir estratégias.

## 5. Conclusão Gerencial
O aplicativo elimina a complexidade do uso de softwares estatísticos pesados (como SPSS ou R) e leva a Análise Fatorial direto para a nuvem. Ele aproxima administradores da estatística avançada, viabilizando uma micro-segmentação do público baseada não em "achismos", mas na mais rigorosa álgebra linear e modelagem comportamental.
