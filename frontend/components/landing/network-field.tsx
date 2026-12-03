'use client';

import { useEffect, useRef } from 'react';

export function NetworkField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let raf = 0;
    let width = 0;
    let height = 0;
    const nodes = Array.from({ length: 32 }, (_, index) => ({
      x: ((index * 47) % 101) / 101,
      y: ((index * 71 + 13) % 97) / 97,
      size: index % 7 === 0 ? 2.2 : 1.1,
      speed: 0.12 + (index % 5) * 0.035,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();

    const draw = () => {
      context.clearRect(0, 0, width, height);
      const points = nodes.map((node, index) => ({
        x: node.x * width + (reduced ? 0 : Math.sin(frame * node.speed * 0.008 + index) * 10),
        y: node.y * height + (reduced ? 0 : Math.cos(frame * node.speed * 0.006 + index) * 8),
        size: node.size,
      }));
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const distance = Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
          if (distance < Math.min(width, height) * 0.22) {
            context.beginPath();
            context.moveTo(points[i].x, points[i].y);
            context.lineTo(points[j].x, points[j].y);
            context.strokeStyle = `rgba(76, 175, 255, ${Math.max(0, 0.13 - distance / 2200)})`;
            context.lineWidth = 0.65;
            context.stroke();
          }
        }
      }
      points.forEach((point, index) => {
        const gradient = context.createRadialGradient(point.x, point.y, 0, point.x, point.y, point.size * 5);
        gradient.addColorStop(0, index % 4 === 0 ? 'rgba(57,223,255,.85)' : 'rgba(96,153,255,.7)');
        gradient.addColorStop(1, 'rgba(57,223,255,0)');
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(point.x, point.y, point.size * 5, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = index % 4 === 0 ? '#8DEBFF' : '#75A9FF';
        context.beginPath();
        context.arc(point.x, point.y, point.size, 0, Math.PI * 2);
        context.fill();
      });
      if (!reduced) {
        frame += 1;
        raf = requestAnimationFrame(draw);
      }
    };
    draw();
    return () => { observer.disconnect(); cancelAnimationFrame(raf); };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 size-full opacity-70" aria-hidden="true" />;
}
