# API de Transações de Pagamento

API REST desenvolvida com Node.js e Express para criação, consulta e gerenciamento de pagamentos, com integração ao gateway Juntos Se Faz e armazenamento local utilizando SQLite.

O projeto implementa uma arquitetura em camadas, validação de dados, controle de transições de status e comunicação com um serviço externo de pagamentos.

## Tecnologias utilizadas

- **Node.js 20+** — ambiente de execução.
- **Express** — construção da API REST.
- **JavaScript (ES Modules)** — implementação da aplicação.
- **SQLite** — persistência dos pagamentos.
- **Zod** — validação de dados.
- **Juntos Se Faz Gateway** — integração com o gateway de pagamentos.
- **Swagger / OpenAPI** — documentação interativa.
- **Docker Compose** — execução em containers.

## Requisitos

- Node.js 20 ou superior.
- npm.
- Credenciais e URL da API do gateway Juntos Se Faz.
- Docker e Docker Compose (opcional).

## Arquitetura

A aplicação utiliza uma arquitetura em camadas para separar as responsabilidades e facilitar a manutenção.

```text
Request
   |
   v
Routes
   |
   v
Middlewares
   |
   v
Controller
   |
   v
Service
   |
   +------> Gateway Juntos Se Faz
   |
   v
Repository
   |
   v
SQLite
```

**Responsabilidades:**

- **Routes:** definem os endpoints e associam middlewares e controllers.
- **Middlewares:** validam os dados recebidos e executam verificações antes dos controllers.
- **Controllers:** recebem as requisições, acionam os serviços e retornam as respostas HTTP.
- **Services:** concentram as regras de negócio, controlam as transições de status e realizam a comunicação com o gateway.
- **Repositories:** executam as operações de consulta e persistência no banco de dados.
- **Database:** gerencia a conexão e a inicialização do SQLite.
- **Utils:** reúne utilitários, incluindo o tratamento padronizado de erros.

## Funcionalidades

- Criação de pagamentos via PIX.
- Geração de referência única para identificação dos pagamentos.
- Integração com o gateway Juntos Se Faz.
- Persistência local dos registros em SQLite.
- Consulta de pagamentos por identificador interno.
- Listagem de pagamentos com suporte à paginação.
- Consulta individual do status de um pagamento.
- Solicitação de aprovação, cancelamento e recusa ao gateway.
- Recebimento de atualizações de pagamento por webhook.
- Validação de dados de entrada.
- Controle de transições permitidas entre os status.
- Tratamento centralizado de erros.

## Configuração

Crie um arquivo `.env` na raiz do projeto:

```env
PORT=3000
IP=localhost
JUNTOS_SE_FAZ_BASE_URL=https://url-do-gateway
JUNTOS_SE_FAZ_TOKEN=seu-token
JWT_SECRET=segredo-jwt
```

| Variável | Descrição |
|---|---|
| `PORT` | Porta utilizada pelo servidor |
| `IP` | Endereço utilizado na definição do servidor no Swagger |
| `JUNTOS_SE_FAZ_BASE_URL` | URL base da API do gateway |
| `JUNTOS_SE_FAZ_TOKEN` | Token de autenticação do gateway |
| `JWT_SECRET` | Segredo utilizado pela configuração de autenticação existente |

**Observações:**

- `JWT_SECRET` é lido pela configuração de autenticação, mas o middleware de autenticação não está aplicado às rotas de pagamento.
- `IP` é utilizado na configuração do endereço do servidor na documentação Swagger.
- Não compartilhe o arquivo `.env` nem versione credenciais no repositório.

## Instalação e execução

Clone o repositório:

```bash
git clone <URL_DO_REPOSITORIO>
```

Acesse a pasta do projeto:

```bash
cd <NOME_DO_PROJETO>
```

Instale as dependências:

```bash
npm install
```

Inicie a aplicação:

```bash
npm start
```

Na inicialização, a aplicação executa a migração do banco SQLite.

A documentação interativa fica disponível em:

```text
http://localhost:3000/api-docs
```

Caso a variável `PORT` tenha outro valor, ajuste o endereço.

### Execução com Docker Compose

Também é possível executar a aplicação utilizando Docker Compose:

```bash
docker compose up --build
```

O Compose expõe a porta `3000`. Configure as variáveis de ambiente do gateway no container antes de executar operações que dependem da integração externa.

## Banco de dados

Os pagamentos são armazenados localmente em SQLite.

O modelo de pagamento contempla os seguintes campos:

| Campo | Descrição |
|---|---|
| `id` | Identificador interno do pagamento |
| `reference` | Referência única utilizada para localizar o pagamento |
| `external_id` | Identificador da transação no gateway |
| `amount` | Valor do pagamento em centavos |
| `currency` | Moeda utilizada |
| `description` | Descrição do pagamento |
| `method` | Método de pagamento |
| `status` | Situação atual do pagamento |
| `created_at` | Data de criação |
| `updated_at` | Data da última atualização |

O valor monetário é armazenado em centavos. Por exemplo, R$ 39,90 corresponde a `3990`.

### Status de pagamento

| Status | Descrição |
|---|---|
| `pending` | Pagamento aguardando confirmação |
| `approved` | Pagamento aprovado |
| `declined` | Pagamento recusado |
| `failed` | Pagamento com falha |
| `cancelled` | Pagamento cancelado |

### Regras de transição

A aplicação centraliza as regras de alteração de status no serviço de pagamentos:

- Pagamentos `pending` podem avançar para outros status válidos.
- Pagamentos `approved` só podem ser cancelados.
- Pagamentos `declined`, `failed` e `cancelled` não permitem novas transições.
- O processamento do webhook rejeita atualizações que repetem o status já registrado.
- Transições não permitidas retornam erro HTTP `409`.

## Endpoints

Considerando a montagem das rotas no caminho `/payments`, os endpoints disponíveis são:

| Método | Caminho | Descrição |
|---|---|---|
| `POST` | `/payments` | Cria um pagamento |
| `GET` | `/payments` | Lista pagamentos |
| `GET` | `/payments/:id` | Busca pagamento por ID interno |
| `GET` | `/payments/:id/status` | Consulta o status local |
| `POST` | `/payments/:id/approve` | Solicita aprovação ao gateway |
| `POST` | `/payments/:id/cancel` | Solicita cancelamento ao gateway |
| `POST` | `/payments/:id/decline` | Solicita recusa ao gateway |
| `POST` | `/webhooks/` | Recebe atualização de pagamento |

O caminho do webhook depende da montagem de `WebhookRoute` no arquivo principal da aplicação. Neste projeto, ele está documentado como `/webhooks/`.

### Criar pagamento

`POST /payments`

Exemplo de requisição:

```http
POST /payments
Content-Type: application/json
```

```json
{
  "amount": 3990,
  "currency": "BRL",
  "description": "Pagamento de um produto",
  "reference": "pedido-123",
  "method": "pix"
}
```

Os dados são validados antes de serem enviados ao gateway.

- `amount`: valor inteiro positivo em centavos.
- `currency`: moeda aceita, `BRL`.
- `description`: descrição do pagamento.
- `reference`: campo exigido pelo middleware atual.
- `method`: método aceito, `pix`.

A aplicação gera uma referência UUID internamente no serviço de pagamentos. A relação entre a referência enviada pelo cliente e a referência gerada pela API precisa ser conferida no fluxo atual de criação.

Após a resposta bem-sucedida do gateway, o pagamento é registrado localmente.

Resposta de sucesso: `201 Created`.

### Listar pagamentos

`GET /payments`

Exemplo:

```http
GET /payments?page=1&limit=10&status=pending
```

Parâmetros:

| Parâmetro | Descrição |
|---|---|
| `page` | Número da página, deve ser positivo |
| `limit` | Quantidade de registros por página, de 1 a 100 |
| `status` | Status informado para validação |

A paginação é aplicada quando `page` e `limit` são enviados juntos.

**Limitação atual:** o parâmetro `status` é validado, mas ainda não restringe os resultados retornados pelo repositório.

### Consultar pagamento

`GET /payments/:id`

Retorna os dados completos de um pagamento utilizando seu identificador interno.

### Consultar status

`GET /payments/:id/status`

Retorna exclusivamente o status registrado localmente para o pagamento.

Exemplo de resposta:

```json
{
  "status": "pending"
}
```

### Aprovar pagamento

`POST /payments/:id/approve`

Localiza o pagamento pelo ID interno, verifica se a transição é permitida e solicita a aprovação ao gateway.

Após uma resposta bem-sucedida, o status retornado pelo gateway é registrado no banco local.

### Cancelar pagamento

`POST /payments/:id/cancel`

Localiza o pagamento, verifica as regras de transição e solicita o cancelamento ao gateway.

Após uma resposta bem-sucedida, o registro local é atualizado.

### Recusar pagamento

`POST /payments/:id/decline`

Localiza o pagamento, verifica se a transição é permitida e solicita a recusa ao gateway.

Após uma resposta bem-sucedida, o registro local é atualizado.

### Webhook

`POST /webhooks/`

O receptor de webhook recebe uma referência e um status para localizar o pagamento correspondente e processar a atualização local.

Exemplo do payload esperado pelo handler:

```json
{
  "reference": "550e8400-e29b-41d4-a716-446655440000",
  "status": "approved"
}
```

**Limitação atual:** a rota utiliza o middleware de validação de criação, que exige `amount`, `currency`, `description`, `reference` e `method`, enquanto o handler também exige `status`.

Consequentemente, o payload acima, isoladamente, não passa pelo middleware atual. O middleware de webhook precisa de uma validação própria para receber somente os campos necessários.

A documentação disponível do ambiente de staging do gateway também não especifica a entrega automática de notificações, o formato oficial do payload, a autenticação por assinatura ou as regras de retentativa. Portanto, a existência do receptor não significa que a entrega automática pelo gateway esteja configurada.

## Integração com o gateway Juntos Se Faz

A comunicação com o gateway é realizada por requisições HTTP autenticadas utilizando Bearer Token.

O serviço responsável pela integração concentra as operações de:

- Criação de pagamentos.
- Aprovação de pagamentos.
- Cancelamento de pagamentos.
- Recusa de pagamentos.

O identificador retornado pelo gateway é armazenado em `external_id`, enquanto a API mantém sua própria identificação local.

**Ambiente de staging:** as operações do simulador não representam transações financeiras reais e não garantem persistência do estado no gateway. O banco SQLite da aplicação mantém os registros locais.

## Tratamento de erros

A aplicação utiliza uma classe `AppError` para representar erros de negócio e encaminhá-los ao middleware geral de tratamento de erros.

Principais códigos de resposta:

| Código HTTP | Descrição |
|---|---|
| `200` | Operação de consulta ou atualização concluída |
| `201` | Pagamento criado |
| `400` | Dados inválidos ou atualização rejeitada |
| `404` | Pagamento não encontrado |
| `409` | Transição de status não permitida |
| `502` | Falha na comunicação com o gateway |
| `500` | Erro interno do servidor |

Os erros tratados pelo middleware geral utilizam o formato:

```json
{
  "error": "Payment not found"
}
```

Os erros de validação utilizam o formato:

```json
{
  "errors": [
    {
      "field": "amount",
      "message": "Invalid amount"
    }
  ]
}
```

A aplicação também utiliza um limite global de 100 requisições por janela de 15 minutos.

## Pontos de atenção

Existem algumas inconsistências identificadas na implementação atual que precisam ser corrigidas para garantir o funcionamento completo da aplicação:

1. **Referência do pagamento:** o middleware atual exige `reference` na criação, mas o serviço gera uma referência UUID internamente e substitui o valor recebido. É necessário definir se a referência será fornecida pelo cliente ou gerada exclusivamente pela API.

2. **Coluna de referência no SQLite:** há uma divergência entre o nome da coluna criada pela migração (`reference_id`) e o nome utilizado pelo repositório (`reference`). A migração e o repositório precisam utilizar o mesmo nome para que a criação e a busca por referência funcionem corretamente.

3. **Validação do webhook:** a rota utiliza o middleware de criação de pagamento, que exige campos desnecessários para uma atualização de status. O ideal é implementar um middleware específico para o payload do webhook.

4. **Filtro por status:** o parâmetro `status` é validado, mas ainda não é aplicado na consulta do repositório.

## Objetivo do projeto

O projeto tem como objetivo desenvolver uma API REST para gerenciamento de transações de pagamento, aplicando conceitos de arquitetura em camadas, integração com serviços externos, persistência relacional, validação de dados, tratamento de erros e controle de regras de negócio.

## Uso de Inteligência Artificial

Durante o desenvolvimento, foram utilizadas ferramentas de inteligência artificial como apoio técnico:

- **ChatGPT (OpenAI):** utilizado para auxiliar na análise e revisão do código, esclarecer conceitos de arquitetura em camadas, discutir regras de negócio, apoiar a integração com o gateway Juntos Se Faz, revisar rotas, middlewares, tratamento de erros e documentação Swagger, além de auxiliar na organização do README.
- **OpenAI Codex:** utilizado como ferramenta de apoio ao desenvolvimento, à criação e execução de testes automatizados e à padronização das mensagens de commit, seguindo a convenção Conventional Commits.

As ferramentas foram utilizadas como apoio ao processo de desenvolvimento. As decisões técnicas, a implementação, os ajustes e a validação dos resultados foram acompanhados durante a construção do projeto.