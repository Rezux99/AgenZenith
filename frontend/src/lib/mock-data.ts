// Mock data + live-streaming simulator (random-walk) que imita el contrato del gateway Fastify.
// Cuando el gateway esté up, el frontend缓 switching al cliente real (lib/api.ts) sin tocar componentes.

export type Quote = {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  vol: number;
  bid: number;
  ask: number;
  high24: number;
  low24: number;
  ts: number;
  simulated?: boolean;
};

export type NewsItem = {
  id: string;
  headline: string;
  summary: string;
  source: string;
  url: string;
  imgUrl: string;
  category: 'Markets' | 'Crypto' | 'Earnings' | 'Economy' | 'Tech';
  ts: number;
  sentiment: 'pos' | 'neu' | 'neg';
};

// Precios iniciales realistas
export const SEEDS: Record<string, { name: string; price: number; vol: number; kind: 'stock' | 'crypto' | 'index' }> = {
  AAPL: { name: 'Apple Inc.', price: 229.31, vol: 48_200_000, kind: 'stock' },
  MSFT: { name: 'Microsoft Corp.', price: 421.89, vol: 21_400_000, kind: 'stock' },
  NVDA: { name: 'NVIDIA Corp.', price: 119.37, vol: 312_000_000, kind: 'stock' },
  TSLA: { name: 'Tesla, Inc.', price: 218.44, vol: 89_000_000, kind: 'stock' },
  AMZN: { name: 'Amazon.com, Inc.', price: 186.21, vol: 41_000_000, kind: 'stock' },
  GOOGL: { name: 'Alphabet, Inc.', price: 164.85, vol: 28_000_000, kind: 'stock' },
  META: { name: 'Meta Platforms', price: 502.30, vol: 17_800_000, kind: 'stock' },
  BTC: { name: 'Bitcoin', price: 67_240.55, vol: 28_400_000_000, kind: 'crypto' },
  ETH: { name: 'Ethereum', price: 3_284.12, vol: 14_200_000_000, kind: 'crypto' },
  SOL: { name: 'Solana', price: 168.43, vol: 3_900_000_000, kind: 'crypto' },
  SPX: { name: 'S&P 500', price: 5_464.32, vol: 0, kind: 'index' },
  NDX: { name: 'NASDAQ 100', price: 19_034.83, vol: 0, kind: 'index' },
  DJI: { name: 'Dow Jones', price: 39_823.11, vol: 0, kind: 'index' },
};

const symbols = Object.keys(SEEDS);

// Estado interno del random-walk
const state: Record<string, Quote> = {};
for (const s of symbols) {
  const seed = SEEDS[s];
  const change = (Math.random() - 0.48) * seed.price * 0.025;
  state[s] = {
    symbol: s,
    name: seed.name,
    price: seed.price,
    change,
    changePct: (change / seed.price) * 100,
    vol: seed.vol,
    bid: seed.price - 0.02,
    ask: seed.price + 0.02,
    high24: seed.price * (1 + Math.random() * 0.02),
    low24: seed.price * (1 - Math.random() * 0.02),
    ts: Date.now(),
    simulated: true,
  };
}

export function getSnapshot(symbol: string): Quote | null {
  return state[symbol] ?? null;
}

export function getAllSnapshots(): Quote[] {
  return Object.values(state);
}

export function step(symbol: string): Quote {
  const q = state[symbol];
  const seed = SEEDS[symbol];
  // Volatilidad calibrada por tipo
  const volPct = seed.kind === 'crypto' ? 0.008 : seed.kind === 'index' ? 0.0015 : 0.0035;
  const drift = (Math.random() - 0.5) * 2 * volPct * q.price;
  const newPrice = Math.max(0.01, q.price + drift);
  const prevClose = q.price - q.change;
  const newChange = newPrice - prevClose;
  q.price = newPrice;
  q.change = newChange;
  q.changePct = (newChange / prevClose) * 100;
  q.bid = newPrice - (seed.kind === 'crypto' ? 0.5 : 0.02);
  q.ask = newPrice + (seed.kind === 'crypto' ? 0.5 : 0.02);
  q.high24 = Math.max(q.high24, newPrice);
  q.low24 = Math.min(q.low24, newPrice);
  q.ts = Date.now();
  q.vol += Math.floor(Math.random() * (seed.kind === 'crypto' ? 5_000_000 : 100_000));
  return { ...q };
}

// Genera N candles históricos del símbolo para el chart
export type Candle = { time: number; open: number; high: number; low: number; close: number };
export function getCandles(symbol: string, count = 180): Candle[] {
  const q = state[symbol];
  const out: Candle[] = [];
  const intervalMs = 5 * 60 * 1000; // 5-minute candles
  let price = q.price * (0.98 + Math.random() * 0.01);
  const now = Math.floor(Date.now() / intervalMs) * intervalMs;
  for (let i = count - 1; i >= 0; i--) {
    const t = now - i * intervalMs;
    const open = price;
    const volPct = SEEDS[symbol].kind === 'crypto' ? 0.012 : 0.004;
    const close = Math.max(0.01, open * (1 + (Math.random() - 0.5) * 2 * volPct));
    const high = Math.max(open, close) * (1 + Math.random() * volPct * 0.5);
    const low = Math.min(open, close) * (1 - Math.random() * volPct * 0.5);
    out.push({ time: t, open, high, low, close });
    price = close;
  }
  // Último candle cierra cerca del precio actual
  if (out.length) out[out.length - 1].close = q.price;
  return out;
}

// Volume series para el chart
export type VolumeBar = { time: number; value: number; color: string };
export function getVolumes(symbol: string, candles: Candle[], count = 180): VolumeBar[] {
  const base = SEEDS[symbol].vol / count;
  return candles.map((c) => ({
    time: c.time,
    value: Math.floor(base * (0.5 + Math.random())),
    color: c.close >= c.open ? '#26a69a' : '#ef5350',
  }));
}

// News mock realistas (con imágenes picsum deterministas)
const NEWS_TEMPLATES: Omit<NewsItem, 'id' | 'ts' | 'imgUrl'>[] = [
  { headline: "La Fed insinúa un posible recorte de tipos al enfriarse la inflación al 2,4%", summary: "Powell sugiere un ajuste en septiembre; los mercados suben ante el tono conciliador.", source: "Bloomberg", url: "https://www.bloomberg.com/markets", category: "Economy", sentiment: "pos" },
  { headline: "NVIDIA vuelve a superar estimaciones: ingresos +122% interanual", summary: "La demanda de centros de datos sigue superando la oferta; elevan las previsiones.", source: "Reuters", url: "https://www.reuters.com/markets/", category: "Earnings", sentiment: "pos" },
  { headline: "Bitcoin recupera los $67.000 a la vez que las entradas a ETFs marcan récord", summary: "Los ETFs spot de BTC registran $1.200M semanales, la cifra más alta desde su lanzamiento.", source: "CoinDesk", url: "https://www.coindesk.com", category: "Crypto", sentiment: "pos" },
  { headline: "Apple presenta funciones de IA para iOS 19 en la WWDC", summary: "Se anuncia una alianza de LLM local con OpenAI; foco en privacidad.", source: "The Verge", url: "https://www.theverge.com", category: "Tech", sentiment: "pos" },
  { headline: "Tesla incumple previsiones de entregas y sus acciones caen un 4%", summary: "Q3: 462k entregas frente a 470k esperadas; se cita la competencia china.", source: "CNBC", url: "https://www.cnbc.com", category: "Earnings", sentiment: "neg" },
  { headline: "El S&P 500 marca nuevo máximo histórico por el optimismo del aterrizaje suave", summary: "El índice rompe los 5.500 mientras mejora la amplitud entre sectores.", source: "MarketWatch", url: "https://www.marketwatch.com", category: "Markets", sentiment: "pos" },
  { headline: "La activación EIP-7702 de Ethereum abarata las comisiones de gas un 30%", summary: "La actualización de abstracción de wallets llega a mainnet; las L2 son las más beneficiadas.", source: "The Block", url: "https://www.theblock.co", category: "Crypto", sentiment: "pos" },
  { headline: "Azure de Microsoft frena su crecimiento al 29% y su dominio en la nube se discute", summary: "AWS y GCP ganan cuota; las cargas de IA se desplazan a silicio a medida.", source: "FT", url: "https://www.ft.com/markets", category: "Earnings", sentiment: "neg" },
  { headline: "Informe de empleo de EE.UU.: 175k puestos, el paro sube al 4,1%", summary: "El mercado laboral se enfría y refuerza las expectativas de recorte de tipos.", source: "Bloomberg", url: "https://www.bloomberg.com/markets", category: "Economy", sentiment: "neu" },
  { headline: "El TVL DeFi de Solana supera los $6.000 millones y el volumen de meme coins se dispara", summary: "La actividad de Pump.fun eleva las comisiones de la red a máximos históricos.", source: "CoinDesk", url: "https://www.coindesk.com", category: "Crypto", sentiment: "pos" },
  { headline: "Prime Day de Amazon bate récord con $14.000 en ventas y promete descuentos en AWS", summary: "El evento anual supera expectativas; se expanden los márgenes minoristas.", source: "Reuters", url: "https://www.reuters.com/markets/", category: "Earnings", sentiment: "pos" },
  { headline: "Llama 4 de Meta, próxima a salir: se filtran 405B de parámetros", summary: "Un modelo de frontera de pesos abiertos desafía el dominio de GPT-5.", source: "The Information", url: "https://www.theinformation.com", category: "Tech", sentiment: "pos" },
  { headline: "El petróleo cae por la señal de aumento de producción de la OPEP+", summary: "El Brent baja un 3% por la perspectiva de oferta; las energéticas sufren.", source: "WSJ", url: "https://www.wsj.com/markets", category: "Markets", sentiment: "neg" },
  { headline: "Gemini 2.0 de Alphabet impulsa el nuevo modo de búsqueda con IA", summary: "Los resúmenes conversacionales con IA se despliegan para todos los usuarios de EE.UU.", source: "The Verge", url: "https://www.theverge.com", category: "Tech", sentiment: "pos" },
  { headline: "El Dow Jones cae 300 puntos por la preocupación del sector bancario", summary: "Los bancos regionales lideran las caídas; se cita la exposición a inmobiliario comercial.", source: "CNBC", url: "https://www.cnbc.com", category: "Markets", sentiment: "neg" },
  { headline: "La ley de stablecoins pasa el comité del Senado y la industria celebra", summary: "La GENIUS Act aporta claridad regulatoria a los emisores de USDC y USDT.", source: "Bloomberg", url: "https://www.bloomberg.com/markets", category: "Crypto", sentiment: "pos" },
  { headline: "El rebalanceo del Nasdaq 100 reduce la concentración del Magnificent 7", summary: "Se ajustan los pesos del índice; se espera un giro de los flujos pasivos.", source: "Reuters", url: "https://www.reuters.com/markets/", category: "Markets", sentiment: "neu" },
  { headline: "TSMC supera la previsión de ingresos del Q4 y la demanda de chips de IA no cesa", summary: "El nodo de 3nm está completo hasta 2025; los márgenes suben al 57%.", source: "FT", url: "https://www.ft.com/markets", category: "Earnings", sentiment: "pos" },
];

export function getNews(count = 18): NewsItem[] {
  const now = Date.now();
  return NEWS_TEMPLATES.slice(0, count).map((n, i) => ({
    ...n,
    id: `news-${i}-${n.source.toLowerCase()}`,
    ts: now - i * (1800_000 + Math.floor(Math.random() * 3600_000)),
    imgUrl: `https://picsum.photos/seed/${encodeURIComponent(n.headline.slice(0, 40))}-${i}/600/360`,
  }));
}

// Movers
export function getMovers() {
  const all = Object.values(state).filter((q) => SEEDS[q.symbol].kind !== 'index');
  const sorted = [...sortedCopy(all)];
  const gainers = sorted.sort((a, b) => b.changePct - a.changePct).slice(0, 5);
  const losers = sortedCopy(all).sort((a, b) => a.changePct - b.changePct).slice(0, 5);
  return { gainers, losers };
}
function sortedCopy<T>(arr: T[]): T[] { return arr.map((x) => ({ ...x } as any)); }

// Reports mock (markdown)
export type Report = { id: string; title: string; summary_markdown: string; ts: number; tags: string[]; sources: string[] };
export function getReports(): Report[] {
  const now = Date.now();
  return [
    {
      id: 'rpt-fed-2025',
      title: 'Reunión del FOMC de septiembre: la senda de recortes de tipos por delante',
      summary_markdown: `## Resumen ejecutivo

La reunión del FOMC de septiembre aplicó un recorte de **25 pb** hasta el 4,75–5,00%, el primero desde 2020.

### Puntos clave

- **Inflación a la baja**: el PCE subyacente se enfrió hasta el 2,4% interanual, cerca del objetivo del 2%.
- **Mercado laboral en desaceleración**: el paro subió al 4,1%, con un crecimiento salarial moderándose.
- **Dot plot**: la proyección mediana para 2025 cayó al 3,9%, lo que implica dos recortes más.

### Sentimiento
Positivo para los activos de riesgo. El S&P 500 subió un 1,4% con el anuncio; el bono a 10 años bajó 8 pb.

### Fuentes
- Bloomberg, Reuters, transcripción de la Reserva Federal`,
      ts: now - 3600_000,
      tags: ['Fed', 'Tipos', 'Macro'],
      sources: ['Bloomberg', 'Reuters'],
    },
    {
      id: 'rpt-btc-etf',
      title: 'Entradas en ETFs de Bitcoin: cambio estructural en los mercados cripto',
      summary_markdown: `## Resumen ejecutivo

Los ETFs spot de Bitcoin absorbieron **$1.200M** en entradas semanales, la cifra más alta desde su lanzamiento en enero.

### Puntos clave

- **IBIT** (BlackRock) lidera con un 38% de cuota de AUM.
- **GBTC**: las salidas por fin se estabilizan tras el sangrado de inicios de año.
- **Implicación**: demanda estructural que sostiene el precio de BTC por encima de $60K.

### Sentimiento
Alcista a medio plazo. La demanda de ETFs ya supera la nueva oferta minera en ~3x a diario.

### Fuentes
- CoinDesk, The Block, BitMEX Research`,
      ts: now - 7200_000,
      tags: ['Crypto', 'BTC', 'ETF'],
      sources: ['CoinDesk', 'The Block'],
    },
    {
      id: 'rpt-earnings-s3',
      title: 'Temporada de resultados del Q3: el superciclo de capex de IA intacto',
      summary_markdown: `## Resumen ejecutivo

Con el 84% del S&P 500 ya reportado, el **78% superó las estimaciones de BPA**; las previsiones de capex ligado a IA subieron en los hyperscalers.

### Puntos clave

- **NVDA**: ingresos +122% interanual, previsiones por encima del consenso.
- **MSFT**: Azure +29%, los servicios de IA ya son el 8% de los ingresos de la nube.
- **META**: previsiones de capex elevadas a $37–40B para 2025.
- **AMZN**: AWS reacelera al +19%.

### Sentimiento
Positivo. El gasto en infraestructura de IA sigue siendo el tema dominante, sin señales de digestión.

### Fuentes
- Presentaciones de las empresas, Bloomberg, FactSet`,
      ts: now - 14_400_000,
      tags: ['Resultados', 'IA', 'Capex'],
      sources: ['Bloomberg', 'FactSet'],
    },
  ];
}

// Indices snapshot + mini-history para sparklines
export type IndexCard = { symbol: string; name: string; price: number; changePct: number; spark: number[] };
export function getIndices(): IndexCard[] {
  const idx = ['SPX', 'NDX', 'DJI', 'BTC', 'ETH'];
  return idx.map((s) => {
    const q = state[s];
    const spark = Array.from({ length: 32 }, (_, i) => {
      const vol = SEEDS[s].kind === 'crypto' ? 0.008 : 0.002;
      const t = (i - 31) / 31;
      const wave = Math.sin(t * 6 + hashSeed(s)) * vol * 0.4;
      return q.price * (1 + wave + (Math.random() - 0.5) * vol * 0.5);
    });
    spark[spark.length - 1] = q.price;
    return { symbol: s, name: q.name, price: q.price, changePct: q.changePct, spark };
  });
}
function hashSeed(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; }

// Watchlist default
export const WATCHLIST = ['AAPL', 'MSFT', 'NVDA', 'TSLA', 'AMZN', 'GOOGL', 'META', 'BTC', 'ETH', 'SOL'];
export const TICKER_SYMBOLS = ['SPX', 'NDX', 'DJI', 'AAPL', 'MSFT', 'NVDA', 'TSLA', 'AMZN', 'GOOGL', 'META', 'BTC', 'ETH', 'SOL'];
