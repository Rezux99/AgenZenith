# Portal Financiero Definitivo

Portal de inteligencia financiera en tiempo real, con calidad visual AAA y datos de mercado en vivo.

## Stack

- **Frontend**: Next.js 14 + TypeScript + Tailwind CSS + Lightweight Charts + shadcn/ui
- **Backend (planificado)**: FastAPI (IA / análisis de noticias) + Fastify (gateway de datos en vivo)
- **Datos**: Alpha Vantage + Finnhub (tier gratuito) con fallback simulado en streaming

## Funcionalidades

- **Dashboard**: watchlist, overview de mercado, top movers, gráficos interactivos
- **Markets**: cotizaciones en tiempo real (simuladas mientras no haya claves de API)
- **News**: noticias financieras traducidas al español, enlazadas a sus fuentes originales
- **Reports**: síntesis y análisis automático de noticias (markdown)
- **Chat**: asistente de análisis con búsqueda web (motor LLM mostrado en cada respuesta)

## Puesta en marcha

```bash
cd frontend
npm install

# Desarrollo con recarga en caliente
npm run dev

# Producción
npm run build
npm run start
```

La app corre en `http://localhost:3000`.

## Estructura

```
frontend/
├── src/
│   ├── app/          # Rutas (dashboard, markets, news, reports, chat)
│   ├── components/   # Paneles y UI (chart, watchlist, sidebar, topbar, ticker…)
│   └── lib/          # Datos (mock), proveedor de cotizaciones, utilidades
scripts/
backend/              # (pendiente) FastAPI + Fastify
```

## Notas

- Los datos se simulan con un *random-walk* realista hasta que se configuran las claves de Alpha Vantage/Finnhub.
- Listo para empujar: los archivos sensibles y de build (`node_modules`, `.next`, `.env`) están fuera de git.