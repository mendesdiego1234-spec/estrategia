# Estrategista de Tráfego Pago 🚀

Gere estratégias completas de tráfego pago (Meta Ads e Google Ads) com IA para MEIs e pequenos negócios.

## Como rodar localmente

```bash
# 1. Instale as dependências
npm install

# 2. Configure a API key
cp .env.example .env
# Edite .env e coloque sua chave da Anthropic

# 3. Rode o projeto
npm run dev
```

## Como fazer deploy

### Vercel (recomendado)
1. Suba o projeto para o GitHub
2. Acesse vercel.com e importe o repositório
3. Em **Environment Variables**, adicione:
   - `VITE_ANTHROPIC_API_KEY` = sua chave
4. Clique em Deploy ✅

### Netlify
1. Rode `npm run build`
2. Arraste a pasta `dist/` para netlify.com/drop
3. Em Site Settings > Environment Variables, adicione a chave

## Estrutura
```
src/
  App.jsx      # Componente principal
  index.css    # Todos os estilos
  main.jsx     # Entry point React
index.html
vite.config.js
```
