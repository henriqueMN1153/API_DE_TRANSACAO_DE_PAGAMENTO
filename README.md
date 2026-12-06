# Rookie Fox — API de transações de pagamento

API REST para criar e acompanhar pagamentos de teste por PIX. O backend usa Stripe Checkout hospedado, associa cada pagamento a um usuário e mantém o estado local em SQLite. A integração está configurada para sandbox/test mode; este projeto não deve ser usado para cobranças reais sem uma revisão e configuração de produção.

## Objetivo

O projeto demonstra uma API organizada em camadas para autenticação, criação de sessões de checkout, persistência de pagamentos e confirmação de status por webhooks assinados da Stripe.

No momento, o fluxo implementado é de pagamento único em BRL, somente PIX. Stripe Invoicing não faz parte do escopo atual.

## Tecnologias

- Node.js 20 ou superior e JavaScript ES Modules
- Express 5 para a API HTTP
- Stripe Node SDK para Checkout Sessions
- SQLite (`sqlite3` e `sqlite`) para persistência local
- Zod para validação de entradas
- bcrypt e jsonwebtoken para senha e autenticação JWT
- Swagger UI / OpenAPI para consulta da documentação
- Helmet, CORS e express-rate-limit para configurações de segurança e limite de requisições
- dotenv para carregar variáveis de ambiente

## Arquitetura

```text
Cliente
  └─ Rotas Express
      ├─ Middlewares (JWT e validação Zod)
      └─ Controllers
          └─ Services
              ├─ Stripe Checkout / eventos Stripe
              └─ Repositories
                  └─ SQLite

Stripe
  └─ Webhook com corpo bruto
      └─ Verificação de assinatura
          └─ Controller e serviço de pagamentos
              └─ Atualização idempotente no SQLite
```

As rotas recebem as requisições; middlewares autenticam e validam; controllers coordenam entrada e resposta HTTP; services implementam o fluxo de negócio e a comunicação com Stripe; repositories persistem usuários, pagamentos e eventos processados.

## Requisitos

- Node.js 20+
- npm
- Uma conta Stripe em sandbox/test mode para obter as chaves de teste
- Stripe CLI para encaminhar webhooks ao servidor local (recomendado para testar a confirmação)

## Instalação e execução local

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Copie `.env.example` para `.env` e preencha as variáveis com os valores do seu ambiente Stripe de teste. Nunca publique nem versione `.env`.

   PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

   macOS/Linux:

   ```bash
   cp .env.example .env
   ```

3. Inicie a API:

   ```bash
   npm start
   ```

O servidor usa a porta definida em `PORT` (3000 no exemplo). Na inicialização, cria as tabelas `usuarios`, `payments` e `stripe_events` no arquivo `src/database/db.sqlite`; não é necessário instalar um servidor de banco de dados separado.

## Variáveis de ambiente

O arquivo `.env.example` contém nomes e valores de exemplo, não credenciais válidas.

| Variável | Uso |
|---|---|
| `PORT` | Porta HTTP local da API. |
| `IP` | Host usado nas URLs de retorno do Checkout, na configuração do Swagger e na mensagem de inicialização; use `localhost` no desenvolvimento local. |
| `JWT_SECRET` | Segredo local usado para assinar e validar tokens JWT. Gere um valor próprio e não o compartilhe. |
| `STRIPE_SECRET_KEY` | Chave secreta da conta Stripe de teste (`sk_test_...`), usada somente no backend. |
| `STRIPE_PUBLISHABLE_KEY` | Chave publicável (`pk_test_...`). O Checkout hospedado atual não a utiliza; fica disponível caso uma interface Stripe.js seja adicionada depois. |
| `STRIPE_WEBHOOK_SECRET` | Segredo de assinatura (`whsec_...`) fornecido pelo Stripe CLI para validar webhooks locais. |

Para o fluxo local, a configuração dinâmica aceita PIX e a sessão filtra os métodos para apresentar somente PIX. A variável `STRIPE_PIX_CONFIGURATION_ID`, usada em uma configuração anterior, não é necessária no fluxo atual.

## Fluxo de pagamento

1. O cliente cria uma conta ou entra para receber um token JWT.
2. O cliente autenticado envia um pedido para `POST /payments`.
3. A API valida o valor, gera uma referência UUID interna, registra o pagamento como `pending` e cria uma Checkout Session no Stripe em modo de teste.
4. A API devolve `checkout_url`. O cliente pode abrir essa URL para ver o Checkout hospedado; não conclua o pagamento se quiser apenas testar a criação da sessão.
5. O Stripe envia eventos ao webhook. A API valida a assinatura usando o corpo bruto da requisição antes de processar o evento e atualiza o estado local uma única vez.

A criação da Checkout Session não confirma que o pagamento foi concluído. O status local só muda quando um evento válido do Stripe confirma o resultado. A página de retorno do Checkout não substitui o webhook.

### Status locais

- `pending`: sessão criada, aguardando resultado do pagamento.
- `paid`: pagamento confirmado pelo Stripe.
- `failed`: tentativa de pagamento falhou.
- `expired`: sessão expirou sem confirmação.

## Endpoints da API

As rotas de autenticação e pagamentos usam JSON. As rotas de pagamento exigem `Authorization: Bearer <token>`. O webhook não usa JWT; autentica a origem pela assinatura Stripe.

| Método | Caminho | Autenticação | Descrição |
|---|---|---|---|
| `POST` | `/auth/register` | Não | Cria usuário e retorna token JWT. |
| `POST` | `/auth/login` | Não | Autentica usuário e retorna token JWT. |
| `PUT` | `/auth/update` | JWT | Atualiza os dados do usuário autenticado. |
| `POST` | `/payments` | JWT | Cria pagamento PIX e retorna os dados locais e `checkout_url`. |
| `GET` | `/payments/:id` | JWT | Consulta pagamento do usuário autenticado. |
| `GET` | `/payments/:id/status` | JWT | Consulta o status local do pagamento. |
| `POST` | `/webhooks/` | Assinatura Stripe | Recebe e processa eventos Stripe. |

### Criar usuário

`POST /auth/register`

```json
{
  "nome": "Usuário de teste",
  "email": "teste@example.com",
  "password": "Teste123"
}
```

A senha deve ter entre 8 e 12 caracteres conforme a validação atual. A resposta inclui um token. Use esse token nas requisições protegidas.

### Criar pagamento

`POST /payments`

Cabeçalho:

```text
Authorization: Bearer <token retornado pelo login ou cadastro>
Content-Type: application/json
```

Corpo:

```json
{
  "amount": 3990,
  "description": "Pagamento de teste"
}
```

`amount` é um inteiro em centavos; `3990` representa R$ 39,90. O mínimo aceito para PIX é 50 centavos. A moeda (`brl`) e o método (`pix`) são definidos pelo servidor, não pelo cliente.

Resposta de criação: `201 Created`, incluindo o registro local e `checkout_url`. A URL abre o Checkout Stripe de teste.

### Consultar pagamento

Use `GET /payments/:id` ou `GET /payments/:id/status` com o mesmo cabeçalho JWT. O pagamento só é visível para o usuário associado a ele.

## Swagger UI e testes locais da API

Com o servidor iniciado, abra:

```text
http://localhost:3000/api-docs
```

Se `PORT` tiver outro valor, use essa porta. No Swagger UI, autorize as rotas protegidas com o token recebido em `/auth/register` ou `/auth/login`. A documentação OpenAPI por endpoint pode estar incompleta; a tabela de endpoints e exemplos deste README descrevem o fluxo disponível.

Também é possível usar Postman, Insomnia ou `curl`: registre/entre, copie o token e envie o pedido autenticado para `/payments`. A API cria a sessão, mas não inicia nem conclui automaticamente o pagamento.

### Webhooks no ambiente local

Com o servidor em execução, abra outro terminal e encaminhe eventos usando a Stripe CLI:

```bash
stripe listen --events checkout.session.completed,checkout.session.async_payment_succeeded,checkout.session.async_payment_failed,checkout.session.expired --forward-to localhost:3000/webhooks/
```

A CLI imprime um segredo `whsec_...`. Configure esse valor em `STRIPE_WEBHOOK_SECRET` no `.env` e reinicie a API. Não use um segredo de endpoint diferente do que a CLI está usando.

### Teste local dos webhooks

Inicie a API e, em outro terminal, rode o listener acima antes de criar um novo Checkout. A CLI encaminha eventos recebidos enquanto está conectada; ela não reenvia eventos anteriores automaticamente. Para outra porta, substitua `3000` pela porta configurada em `PORT`. Se necessário, use `127.0.0.1` no endereço de encaminhamento em vez de `localhost`.

A CLI mostra um segredo `whsec_...` para a sessão atual. Configure-o em `STRIPE_WEBHOOK_SECRET` no `.env` e reinicie a API. Não compartilhe nem versione esse segredo. A página de sucesso do Checkout não atualiza o banco: consulte `GET /payments/{id}/status` usando o ID local retornado pela API. O pagamento permanece `pending` até um evento confirmar o resultado.

O Workbench registra eventos Stripe. A página **Developers → Workbench → Webhooks** não precisa ter um destino permanente cadastrado para o teste local via CLI. Procure o evento em **Workbench → Events** e compare seu horário com o início do listener.

## Testes automatizados

A suíte usa o test runner nativo do Node.js e cobre validações de pagamento, o serviço de pagamentos e o mapeamento dos eventos Stripe, rotas HTTP e `AppError`. Os testes automatizados usam dublês para dependências externas e não realizam cobranças reais.

Para executar os testes sem gerar relatório:

```bash
npm test
```

### Relatórios Allure

O comando abaixo executa a suíte e grava os resultados do Allure em `allure-results/`:

```bash
npm run test:allure
```

Gere e abra o relatório HTML localmente:

```bash
npm run allure:report
npm run allure:open
```

As pastas `allure-results/` e `allure-report/` são arquivos gerados e estão no `.gitignore`.

### Integração contínua com GitHub Actions

O workflow `.github/workflows/ci.yml` executa em cada push e pull request. Ele configura Node.js 20, instala as dependências com `npm ci`, executa os testes com Allure, gera o relatório HTML e publica o artefato `relatorio-allure` por 14 dias. Para baixar o artefato de uma execução, abra **GitHub → Actions** e selecione-o na seção **Artifacts**.

Após uma execução bem-sucedida de push na branch `main`, o workflow também publica o relatório no GitHub Pages. [Abrir relatório Allure](https://henriquemn1153.github.io/API_DE_TRANSACAO_DE_PAGAMENTO/). A publicação requer **GitHub Actions** como origem em **Settings → Pages** e fica disponível após o primeiro deploy.

No PowerShell do Windows, use `npm.cmd` no lugar de `npm` se a política de execução bloquear `npm.ps1`.

## Uso de inteligência artificial

ChatGPT e OpenAI Codex foram usados como apoio para analisar a arquitetura, explicar conceitos da integração Stripe, revisar fluxos, sugerir alterações e ajudar na documentação. A IA é uma ferramenta de apoio: decisões técnicas e validação do resultado permanecem responsabilidade de quem mantém o projeto.

## API hospedada

Não encontrei uma URL de implantação hospedada configurada ou documentada neste repositório. O endereço indicado neste momento é o ambiente local (`http://localhost:<PORT>`).