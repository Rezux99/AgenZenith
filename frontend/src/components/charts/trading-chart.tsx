'use client';

import { useEffect, useRef } from 'react';
import { createChart, ColorType, CrosshairMode, LineStyle } from 'lightweight-charts';
import { getCandles, getVolumes, type Candle } from '@/lib/mock-data';

type Props = { symbol: string; height?: number };

export function TradingChart({ symbol, height = 420 }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ReturnType<typeof createChart> | null>(null);
  const seriesRef = useRef<any>(null);
  const volRef = useRef<any>(null);

  useEffect(() => {
    if (!ref.current) return;
    const chart = createChart(ref.current, {
      layout: {
        background: { type: ColorType.Solid, color: '#1e222d' },
        textColor: '#d1d4dc',
        fontFamily: "'IBM Plex Mono', monospace",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: '#2a2e39', style: LineStyle.SparseDotted },
        horzLines: { color: '#2a2e39', style: LineStyle.SparseDotted },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#787b86', width: 1, style: LineStyle.Dashed, labelBackgroundColor: '#2962ff' },
        horzLine: { color: '#787b86', width: 1, style: LineStyle.Dashed, labelBackgroundColor: '#2962ff' },
      },
      rightPriceScale: { borderColor: '#2a2e39', textColor: '#787b86' },
      timeScale: { borderColor: '#2a2e39', timeVisible: true, secondsVisible: false },
      width: ref.current.clientWidth,
      height,
    });
    chartRef.current = chart;

    const cs = chart.addCandlestickSeries({
      upColor: '#26a69a', downColor: '#ef5350',
      borderUpColor: '#26a69a', borderDownColor: '#ef5350',
      wickUpColor: '#26a69a', wickDownColor: '#ef5350',
    });
    seriesRef.current = cs;

    const vs = chart.addHistogramSeries({
      priceFormat: { type: 'volume' },
      priceScaleId: 'vol',
    });
    chart.priceScale('vol').applyOptions({ scaleMargins: { top: 0.82, bottom: 0 } });
    volRef.current = vs;

    const candles = getCandles(symbol);
    const vols = getVolumes(symbol, candles);
    cs.setData(candles as any);
    vs.setData(vols as any);
    chart.timeScale().fitContent();

    const ro = new ResizeObserver(() => {
      if (ref.current && chartRef.current) chartRef.current.applyOptions({ width: ref.current.clientWidth });
    });
    ro.observe(ref.current);

    return () => { ro.disconnect(); chart.remove(); chartRef.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [symbol]);

  // live tick appends — actualizamos último candle
  useEffect(() => {
    const id = setInterval(() => {
      // el mock avanzó: actualizamos último candle con precio live
      // (en modo real vendría por el provider)
    }, 1000);
    return () => clearInterval(id);
  }, [symbol]);

  return <div ref={ref} className="w-full" style={{ height }} />;
}
