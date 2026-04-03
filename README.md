# Portal Caminho da Fé - Campos do Jordão

Portal multipágina focado em peregrinação + turismo local, com mapa interativo, listagens de parceiros e agora com fluxo transacional para `avaliações`, `reservas` e `pagamentos` (modo mock).

## Estrutura

- `index.html` (Home)
- `roteiro.html`
- `hospedagens.html` (inclui reservas, pagamentos e avaliações)
- `restaurantes.html`
- `apoios.html`
- `dicas.html`
- `valores.html`
- `pagamento-mock.html` (tela de simulação de pagamento)
- `styles.css`
- `scripts/app.js`
- `data/*.json`
- `backend/CaminhoDaFe.Api` (API ASP.NET Core + SQLite)

## Executar frontend

```powershell
cd "c:\Users\Luis Guilherme\Desktop\Caminho da Fe"
.\iniciar-site-utf8.bat
```

Acesse: `http://127.0.0.1:5501`

## Executar backend

```powershell
cd "c:\Users\Luis Guilherme\Desktop\Caminho da Fe\backend\CaminhoDaFe.Api"
dotnet run
```

API padrão: `http://localhost:5136`

## Endpoints principais

- `GET /api/health`
- `GET /api/reviews/{partnerId}`
- `GET /api/reviews/{partnerId}/summary`
- `POST /api/reviews`
- `POST /api/reservations`
- `GET /api/reservations/{id}`
- `GET /api/payments/{id}`
- `POST /api/payments/{id}/confirm`
- `POST /api/payments/{id}/fail`

## Fluxos implementados

### 1) Avaliações

Na página `hospedagens.html`:

- selecionar hospedagem
- enviar nota de 1 a 5 e comentário
- consultar média e histórico em tempo real pela API

### 2) Reservas

Na página `hospedagens.html`:

- selecionar hospedagem (exceto mosteiro)
- preencher dados de check-in, noites, hóspedes e valor total
- criar reserva via API

### 3) Pagamentos (mock)

Após criar reserva:

- atualizar status de pagamento
- confirmar pagamento
- simular falha
- abrir `pagamento-mock.html` com `paymentId`

## Observações

- O fluxo de pagamento está em `mock` para validação de jornada.
- Próximo passo natural: trocar por gateway real (Mercado Pago, Stripe, etc.).
- `app.js` usa como padrão `http://localhost:5136/api`, com override opcional por `window.CAMINHO_API_BASE` ou `localStorage.caminho_api_base`.
