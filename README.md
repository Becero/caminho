# Portal Caminho da Fé - Campos do Jordão

Portal multipágina focado em peregrinação + turismo local, com:

- Home com visão geral e mapa interativo
- Página de roteiro por trechos
- Página de hospedagens
- Página de restaurantes
- Página de dicas
- Página de valores (com simulador)
- Área pronta para Ads
- Contato direto por WhatsApp nos parceiros

## Estrutura do projeto

- `index.html` (Home)
- `roteiro.html`
- `hospedagens.html`
- `restaurantes.html`
- `apoios.html`
- `dicas.html`
- `valores.html`
- `styles.css` (estilo global)
- `scripts/app.js` (lógica das páginas)
- `data/parceiros.json`
- `data/pontos_mapa.json`
- `data/roteiros.json`
- `data/valores.json`

## Como abrir localmente

```powershell
cd "c:\Users\Luis Guilherme\Desktop\Caminho da Fe"
.\iniciar-site-utf8.bat
```

Depois acesse:

- `http://127.0.0.1:5501`

Observação:

- O script `iniciar-site-utf8.bat` usa um servidor local com `charset=utf-8` explícito para evitar textos com acentuação quebrada.

## Como atualizar conteúdo

### 1) Parceiros (hospedagem e alimentação)

Arquivo: `data/parceiros.json`

Campos principais:

- `segment`: `hospedagem`, `alimentacao` ou `apoio`
- `category`: ex. `Pousada`, `Hostel`, `Mosteiro`, `Restaurante`
- `whatsapp`: somente números com DDI/DDD (ex.: `5512999999999`)
- `mapLink`: link do Google Maps

### 2) Pontos do mapa interativo

Arquivo: `data/pontos_mapa.json`

Campos principais:

- `type`: `hospedagem`, `restaurante`, `apoio`, `espiritual`
- `lat` e `lng`
- `photo`, `contact`, `rating`, `whatsapp`, `mapLink`

### 3) Roteiros

Arquivo: `data/roteiros.json`

Campos principais:

- distância
- dificuldade
- tempo médio
- altimetria
- pontos de apoio

### 4) Valores e simulador

Arquivo: `data/valores.json`

Campos principais:

- média diária (`hospedagem`, `alimentacao`, `extras`)
- perfis de gasto por dia

## SEO recomendado (próximo passo)

- Publicar com domínio próprio
- Criar sitemap e robots.txt
- Integrar Search Console
- Publicar artigos contínuos em `dicas.html`

## Ads

A Home já possui bloco visual para anúncios.
Para produção, substitua o conteúdo da caixa pelo código oficial do Google AdSense.
