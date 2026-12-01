import React, { useEffect, useRef } from 'react';
import { HistogramData } from '../engine/types';

interface HistogramProps {
  data: HistogramData | null;
}

export const Histogram: React.FC<HistogramProps> = ({ data }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !data) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle tonal zone guide lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.lineWidth = 1;
    for (let i = 1; i <= 3; i++) {
      const gx = Math.round((w * i) / 4) + 0.5;
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }

    const maxVal = Math.max(1, data.maxVal);

    const drawChannel = (
      bins: Uint32Array,
      fillStyle: string,
      strokeStyle: string
    ) => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let i = 0; i < 256; i++) {
        const x = (i / 255) * w;
        const norm = Math.min(1, bins[i] / maxVal);
        // Gentle sqrt curve makes subtle shadow/highlight tails readable
        const y = h - Math.pow(norm, 0.72) * (h - 6);
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();

      ctx.beginPath();
      for (let i = 0; i < 256; i++) {
        const x = (i / 255) * w;
        const norm = Math.min(1, bins[i] / maxVal);
        const y = h - Math.pow(norm, 0.72) * (h - 6);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1.25;
      ctx.stroke();
    };

    ctx.globalCompositeOperation = 'screen';
    drawChannel(data.r, 'rgba(239, 68, 68, 0.24)', 'rgba(248, 113, 113, 0.75)');
    drawChannel(data.g, 'rgba(34, 197, 94, 0.24)', 'rgba(74, 222, 128, 0.75)');
    drawChannel(data.b, 'rgba(59, 130, 246, 0.26)', 'rgba(96, 165, 250, 0.75)');

    ctx.globalCompositeOperation = 'source-over';
    drawChannel(data.luma, 'rgba(255, 255, 255, 0.12)', 'rgba(255, 255, 255, 0.6)');
  }, [data]);

  return (
    <div className="histogram-box" aria-label="RGB and Luminance Histogram">
      <div className="histogram-header">
        <span className="histogram-title">HISTOGRAM</span>
        <div className="histogram-legend">
          <span className="dot dot-r" />
          <span className="dot dot-g" />
          <span className="dot dot-b" />
        </div>
      </div>
      <canvas ref={canvasRef} width={280} height={74} className="histogram-canvas" />
      <div className="histogram-zones">
        <span>Blacks</span>
        <span>Shadows</span>
        <span>Midtones</span>
        <span>Highlights</span>
      </div>
    </div>
  );
};
