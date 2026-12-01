import { useEffect, useRef } from 'react';

const CONFETTI_COLORS = [
  '#ff477e',
  '#ffbe0b',
  '#06d6a0',
  '#3a86ff',
  '#8338ec',
  '#fb5607',
];

export default function CelebrationOverlay({ celebration, userName }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!celebration) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 160 }, (_, idx) => {
      const originX =
        idx % 3 === 0
          ? canvas.width * 0.25
          : idx % 3 === 1
          ? canvas.width * 0.75
          : canvas.width * 0.5;
      return {
        x: originX + (Math.random() - 0.5) * 80,
        y: canvas.height * 0.55,
        vx: (Math.random() - 0.5) * 18,
        vy: Math.random() * -16 - 5,
        size: Math.random() * 9 + 5,
        isCircle: Math.random() > 0.65,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 14,
        gravity: 0.34,
        opacity: 1,
      };
    });

    let animationId;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let active = false;

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= 0.99;
        p.rotation += p.rotationSpeed;
        if (p.y > canvas.height * 0.85) {
          p.opacity -= 0.03;
        }

        if (p.opacity > 0 && p.y < canvas.height + 20) {
          active = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.opacity);
          ctx.translate(p.x, p.y);
          ctx.rotate((p.rotation * Math.PI) / 180);
          ctx.fillStyle = p.color;
          if (p.isCircle) {
            ctx.beginPath();
            ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
          }
          ctx.restore();
        }
      }

      if (active) {
        animationId = requestAnimationFrame(render);
      }
    };

    animationId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animationId);
  }, [celebration]);

  if (!celebration) return null;

  return (
    <div
      className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center p-4"
      aria-live="polite"
    >
      <canvas ref={canvasRef} className="fixed inset-0 w-full h-full" />

      <div
        key={celebration.id}
        className="animate-pop-in relative rounded-3xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-amber-500 p-1 shadow-2xl shadow-fuchsia-500/40"
      >
        <div className="rounded-[22px] bg-[#faf5ec]/95 px-9 py-7 text-center backdrop-blur-md dark:bg-slate-900/95">
          <div className="mb-3 flex items-center justify-center gap-3 text-5xl">
            <span className="animate-dance">💃</span>
            <span className="animate-dance-delayed">🎉</span>
            <span className="animate-dance">🥳</span>
            <span className="animate-dance-delayed">🕺</span>
          </div>
          <h3 className="text-2xl font-black bg-gradient-to-r from-emerald-500 via-teal-500 to-violet-600 bg-clip-text text-transparent">
            {userName ? `Well Done ${userName}, You did it!` : 'Well Done You did it!'}
          </h3>
          <p className="mt-1.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-sm font-bold text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300">
            <span>{celebration.emoji}</span>
            <span>{celebration.habitTitle}</span>
          </p>
        </div>
      </div>
    </div>
  );
}