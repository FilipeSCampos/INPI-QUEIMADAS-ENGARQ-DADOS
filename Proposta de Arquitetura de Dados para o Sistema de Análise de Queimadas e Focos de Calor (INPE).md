# Proposta de Arquitetura de Dados para o Sistema de Análise de Queimadas e Focos de Calor (INPE)

**Organização:** Defesa Civil Nacional
**Autor:** Filipe Sampaio, Rafael Meireles, Thiago Leal
**Data:** 26 de Novembro de 2025

---

## 1. Contexto e Fundamentação

### Cenário de Negócio

O cenário de negócio é a **gestão de riscos e resposta a desastres** relacionados a incêndios florestais e queimadas. O Brasil, com seus vastos biomas, enfrenta anualmente períodos críticos de fogo, exigindo uma capacidade de monitoramento e previsão extremamente ágil por parte da Defesa Civil Nacional. O problema central é transformar a grande quantidade de dados de detecção de focos de calor, fornecidos pelo **Instituto Nacional de Pesquisas Espaciais (INPE)** através do sistema **TerraBrasilis** [1], em **inteligência geoespacial acionável** para prevenção e combate.

O sistema proposto visa utilizar os dados de Focos de Calor para:
*   **Monitorar** a evolução de queimadas em tempo quase real (a cada 3 horas).
*   **Prever** a propagação do fogo, cruzando focos de calor com dados de risco de fogo e bioma.
*   **Alertar** municípios e equipes de campo sobre novos focos e áreas de alto risco.
*   **Analisar** padrões históricos (desde 1998) para otimizar a alocação de recursos e planejar ações preventivas.

### Domínios de Dados

O projeto se concentra primariamente no domínio de **Monitoramento de Focos de Calor**, mas requer a integração de dados secundários para contextualização e análise preditiva.

| Domínio de Dados | Descrição | Dados Chave do INPE |
| :--- | :--- | :--- |
| **Monitoramento de Focos de Calor** | Dados de detecção de incêndios por satélite, essenciais para a resposta imediata. | Coordenadas GPS (Latitude, Longitude), Data/Hora, Satélite, FRP (Poder Radiativo do Fogo). |
| **Geoespacial e Ambiental** | Informações sobre o local do foco, cruciais para a análise de risco e propagação. | Bioma, Município, Estado, Dia Sem Chuva, Risco de Fogo. |
| **Climático** | Dados meteorológicos associados ao foco, usados para modelagem de risco. | Precipitação (acumulada), Risco de Fogo. |

### Serviços e Sistemas

O sistema de arquitetura de dados será o ponto central para a ingestão e distribuição dos dados do INPE.

| Tipo | Sistemas Fonte | Sistemas Destino |
| :--- | :--- | :--- |
| **Fonte Primária** | **INPE (TerraBrasilis)**: Fornece os dados de Focos de Calor em tempo quase real. | Sistemas de Alerta (SMS, aplicativos móveis), Dashboards de Monitoramento (GIS/BI). |
| **Sistemas de Apoio** | IBGE (limites municipais para georreferenciamento), S2ID (para correlação com desastres históricos). | Modelos de Machine Learning (para previsão de propagação), APIs de Consulta para parceiros. |

---

## 2. Arquitetura do Ciclo de Vida dos Dados

A arquitetura de dados proposta mantém o modelo **Data Lakehouse** para suportar a alta velocidade de ingestão e a complexidade das análises geoespaciais e preditivas. O foco principal é o processamento eficiente dos dados de Focos de Calor do INPE.

### a) Fontes de Dados

O sistema se concentra na ingestão de dados do INPE, complementados por fontes geoespaciais e históricas.

| Domínio de Dados | Tipos de Dados | Volume e Velocidade Estimados | Formatos de Dados | Sistemas Fonte |
| :--- | :--- | :--- | :--- | :--- |
| **Focos de Calor (INPE)** | Coordenadas GPS, Data/Hora, Bioma, Município, Risco de Fogo, Precipitação, FRP. | **Alto Volume** (milhões de registros/ano); **Alta Velocidade** (atualização a cada 3 horas). | CSV, Shapefile, GeoJSON, API [1]. | INPE (TerraBrasilis). |
| **Geoespacial de Apoio** | Limites municipais, áreas de preservação, mapas de vegetação. | **Médio Volume** (gigabytes); **Baixa Velocidade** (atualizações periódicas). | GeoJSON, Shapefile. | IBGE, ICMBio. |
| **Histórico de Desastres** | Registros de desastres passados relacionados a incêndios. | **Baixo Volume** (megabytes); **Baixa Velocidade** (eventos registrados em *batch*). | JSON, Bancos de Dados Relacionais. | S2ID (Sistema Integrado de Informações sobre Desastres). |

### b) Camada de Ingestão

A ingestão é predominantemente de **Streaming** e **Batch**, com o foco de calor sendo o principal fluxo de *streaming*.

| Padrão de Ingestão | Tecnologias Propostas | Frequência de Coleta | Justificativa |
| :--- | :--- | :--- | :--- |
| **Streaming (Focos de Calor)** | **Apache Kafka** (para *message queuing*), **Apache NiFi** (para coleta via API/FTP do INPE). | A cada 3 horas (tempo real para o contexto). | Essencial para a detecção e alerta rápido de novos focos de incêndio. |
| **Batch (Histórico e Apoio)** | **Apache Airflow** (orquestração), **Airbyte** (replicação de dados históricos). | Diária ou sob demanda. | Utilizado para carregar o histórico de 1998 e dados geoespaciais de apoio. |
| **Híbrido** | Uso combinado dos padrões acima. | Variável. | Garante que dados históricos e em tempo quase real sejam processados com a latência adequada. |

### c) Camada de Armazenamento (Data Lakehouse)

O Data Lakehouse é estruturado para lidar com dados geoespaciais e séries temporais.

| Componente | Tecnologias Propostas | Camadas do Data Lake | Finalidade |
| :--- | :--- | :--- | :--- |
| **Data Lake** | **AWS S3** ou **Azure Data Lake Storage (ADLS)**. | **Bronze (Raw):** Dados brutos do INPE (CSV/GeoJSON) e históricos. | Armazenamento de baixo custo de todos os dados de origem. |
| | | **Silver (Staging):** Dados limpos, padronizados, com georreferenciamento validado (ex: formato Parquet/Delta Lake). | Aplicação de regras de qualidade e enriquecimento com dados geoespaciais (ex: cruzamento de coordenadas com limites municipais). |
| **Data Warehouse** | **Google BigQuery** ou **Databricks** (com foco em processamento geoespacial). | **Gold (Curated):** Dados agregados por bioma, município e período, prontos para BI e ML. | Suporte a dashboards de BI e modelos de previsão de propagação. |

### d) Camada de Transformação (ELT)

O foco da transformação é o enriquecimento geoespacial e a criação de métricas de risco.

| Processo | Tecnologias Propostas | Função |
| :--- | :--- | :--- |
| **Orquestração** | **Apache Airflow** | Gerenciar os *pipelines* de ingestão e transformação. |
| **Transformação Geoespacial** | **Apache Spark** (com bibliotecas geoespaciais como GeoSpark) | Processamento de Big Data geoespacial, como a interpolação de focos de calor em grades de risco e o cálculo de proximidade a áreas críticas. |
| **Modelagem de Risco** | **dbt (Data Build Tool)** | Criação de modelos de dados (Gold Layer) que calculam o **Risco de Propagação** com base em variáveis como FRP, Dia Sem Chuva e Bioma. |

### e) Camada de Disponibilização

A disponibilização deve priorizar a visualização geoespacial e a emissão de alertas.

| Tipo de Disponibilização | Ferramentas/Tecnologias | Perfil de Usuário |
| :--- | :--- | :--- |
| **Visualização Geoespacial** | **ArcGIS Online** ou **QGIS** (integrado com Data Marts), **Tableau/Power BI** (com suporte a mapas). | Analistas de Risco, Coordenadores de Operações. |
| **Alerta Imediato** | **APIs RESTful** (para sistemas de SMS/App), **Kafka** (para sistemas de subscrição de eventos). | Equipes de Campo, População em Risco. |
| **Data Marts** | Vistas e tabelas específicas para análise de tendências por bioma/município. | Cientistas de Dados, Analistas de BI. |

### f) Casos de Uso

1.  **Alerta de Novo Foco de Calor em Área Crítica (Tempo Real):**
    *   **Descrição:** Detectar um novo foco de calor (INPE) e, em tempo real, cruzar com áreas de alto risco (ex: reservas indígenas, áreas urbanas próximas) para emitir um alerta imediato.
    *   **Fluxo:** Foco de Calor (Streaming) -> Kafka -> Spark (Enriquecimento Geoespacial) -> API RESTful -> Alerta.
2.  **Dashboard de Tendências de Queimadas por Bioma:**
    *   **Descrição:** Painel de BI que compara a incidência de focos de calor (FRP) por bioma e município ao longo dos anos (dados históricos desde 1998), permitindo a avaliação da eficácia de políticas de prevenção.
    *   **Fluxo:** Dados Históricos (Batch) -> Data Warehouse (Gold) -> Power BI/Tableau.
3.  **Modelo Preditivo de Propagação de Fogo (MLOps):**
    *   **Descrição:** Utilizar os dados do INPE (FRP, Risco de Fogo) e dados climáticos para treinar um modelo de ML que prevê a probabilidade de um foco de calor se tornar um incêndio de grandes proporções nas próximas 24-48 horas.
    *   **Fluxo:** Dados (Gold Layer) -> Spark (Treinamento ML) -> API de Previsão.

---

## Diagrama da Arquitetura do Ciclo de Vida dos Dados

```d2
direction: right

# Fontes de Dados
Sources: {
  shape: cloud
  label: "Fontes de Dados"
  INPE: {
    label: "INPE (TerraBrasilis) - Focos de Calor"
    shape: cylinder
  }
  Apoio: {
    label: "Dados de Apoio (IBGE, S2ID)"
    shape: cylinder
  }
}

# Camada de Ingestão
Ingestion: {
  shape: rectangle
  label: "Camada de Ingestão"
  Batch: {
    label: "Batch (Airflow, Airbyte)"
    shape: queue
  }
  Streaming: {
    label: "Streaming (Kafka, NiFi)"
    shape: queue
  }
}

# Camada de Armazenamento (Data Lakehouse)
Storage: {
  shape: rectangle
  label: "Camada de Armazenamento (Data Lakehouse)"
  Lake: {
    label: "Data Lake (S3/ADLS)"
    shape: database
    Bronze: {
      label: "Bronze (Raw INPE)"
      shape: rectangle
    }
    Silver: {
      label: "Silver (Enriquecido Geoespacial)"
      shape: rectangle
    }
  }
  Warehouse: {
    label: "Data Warehouse (BigQuery/Databricks)"
    shape: database
    Gold: {
      label: "Gold (Modelagem de Risco)"
      shape: rectangle
    }
  }
}

# Camada de Transformação
Transformation: {
  shape: rectangle
  label: "Camada de Transformação (ELT)"
  Spark: {
    label: "Spark (Processamento Geoespacial/ML)"
    shape: diamond
  }
  dbt: {
    label: "dbt (Modelagem de Risco)"
    shape: diamond
  }
}

# Camada de Disponibilização
Serving: {
  shape: rectangle
  label: "Camada de Disponibilização"
  BI: {
    label: "BI/GIS (Tableau/ArcGIS)"
    shape: file
  }
  API: {
    label: "APIs (Alerta Imediato)"
    shape: file
  }
  ML: {
    label: "Modelos ML (Previsão de Propagação)"
    shape: file
  }
}

# Fluxos de Dados
Sources.INPE -> Ingestion.Streaming -> Storage.Lake.Bronze
Sources.Apoio -> Ingestion.Batch -> Storage.Lake.Bronze

Storage.Lake.Bronze -> Transformation.Spark -> Storage.Lake.Silver
Storage.Lake.Silver -> Transformation.dbt -> Storage.Warehouse.Gold

Storage.Warehouse.Gold -> Serving.BI
Storage.Warehouse.Gold -> Serving.ML
Transformation.Spark -> Serving.API {
  label: "Alerta em Tempo Quase Real"
  style: {
    stroke: red
  }
}
```

## 3. Governança e Qualidade de Dados

A Governança e Qualidade de Dados são cruciais para garantir que os alertas de queimadas sejam precisos e confiáveis.

### Governança

| Aspecto | Ferramenta Proposta | Descrição e Aplicação |
| :--- | :--- | :--- |
| **Catálogo de Dados** | **AWS Glue Data Catalog** ou **Apache Atlas** | Documentação dos metadados dos focos de calor (ex: significado do FRP, satélite de origem, frequência de atualização). |
| **Compliance** | **LGPD (Lei Geral de Proteção de Dados)** | Focos de calor são dados geoespaciais abertos, mas o cruzamento com dados demográficos (ex: proximidade a comunidades) deve ser anonimizado para proteger a privacidade. |
| **Linhagem de Dados** | **dbt** e **Apache Atlas** | Rastreabilidade do foco de calor desde a detecção pelo satélite (INPE) até o cálculo final do Risco de Propagação (Gold Layer). |

### Qualidade

A qualidade dos dados de focos de calor é vital, pois erros podem levar a alertas falsos ou omissão de riscos reais.

#### Validações Implementadas

| Dimensão da Qualidade | Descrição | Exemplo de Validação |
| :--- | :--- | :--- |
| **Completude** | Garantir que campos essenciais para o alerta estejam preenchidos. | O campo `Latitude` e `Longitude` **NÃO PODE** ser nulo. O campo `Bioma` deve ser preenchido. |
| **Consistência** | Garantir a coerência dos dados. | A `Data/Hora` do foco de calor **NÃO PODE** ser anterior à data de início do satélite. |
| **Acurácia** | Garantir que os dados representem a realidade (confiabilidade da detecção). | O valor de `FRP` (Poder Radiativo do Fogo) deve estar dentro de um intervalo físico razoável. |
| **Conformidade** | Garantir que os dados sigam formatos e regras de negócio. | As coordenadas GPS devem estar dentro dos limites geográficos do Brasil. |

#### Ferramentas e Métricas

| Aspecto | Ferramenta Proposta | Métricas de Qualidade (Exemplos) |
| :--- | :--- | :--- |
| **Validação de Dados** | **Great Expectations** | **Taxa de Focos Válidos:** % de registros que passam em todas as validações geoespaciais e de integridade. |
| **Monitoramento de Qualidade** | **Soda** | **Taxa de Detecção Anômala:** Monitorar picos ou quedas abruptas no número de focos de calor detectados, que podem indicar falha na fonte (INPE) ou no pipeline. |

## 4. Monitoramento

O monitoramento deve garantir a baixa latência e a alta disponibilidade do pipeline de alerta de queimadas.

### Observabilidade

| Componente | Logs | Métricas | Traces |
| :--- | :--- | :--- | :--- |
| **Ingestão (Kafka/NiFi)** | Logs de sucesso/falha na conexão com o INPE e erros de parsing do GeoJSON/CSV. | Latência de ingestão (tempo entre a detecção e a chegada ao Data Lake), volume de focos processados por hora. | Rastreamento de um registro de foco de calor desde a fonte até o Data Lake. |
| **Transformação (Spark)** | Logs de falha no processamento geoespacial (ex: erro de georreferenciamento). | Tempo de execução do cálculo de Risco de Propagação, uso de recursos do cluster Spark. | Rastreamento do enriquecimento geoespacial de um foco de calor. |
| **Disponibilização (APIs)** | Logs de requisições de alerta. | Latência de resposta da API de Alerta, taxa de sucesso na emissão de alertas. | Rastreamento de uma requisição de alerta até o sistema de envio (SMS/App). |

### Ferramentas e Alertas

| Aspecto | Ferramenta Proposta | Definição de Alertas |
| :--- | :--- | :--- |
| **Coleta e Visualização** | **Prometheus** e **Grafana** | **Thresholds:** Definir limites críticos (ex: latência de ingestão > 1 hora, número de focos de calor = 0 por 6 horas consecutivas). |
| **Monitoramento Cloud** | **AWS CloudWatch** ou **Azure Monitor** | **Dashboards:** Painéis operacionais focados na saúde do pipeline de *streaming* de focos de calor. |
| **Notificações** | **PagerDuty** ou **Slack/E-mail** | **Notificações:** Enviar alertas críticos (ex: falha na coleta de dados do INPE) para a equipe de plantão. |

---

## Referências

[1] TerraBrasilis. INPE. URL: https://terrabrasilis.dpi.inpe.br/queimadas/bdqueimadas/
[2] Data Warehouses vs. Data Lakes vs. Data Lakehouses. IBM. URL: https://www.ibm.com/think/topics/data-warehouse-vs-data-lake-vs-data-lakehouse
[3] S2ID - Sistema Integrado de Informações sobre Desastres. Ministério da Integração e do Desenvolvimento Regional. URL: https://s2id.mi.gov.br/

[4] INPE Queimadas e Focos de Calor. INPE. URL: https://terrabrasilis.dpi.inpe.br/queimadas/bdqueimadas/