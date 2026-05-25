import { useEffect, useRef } from 'react';

export default function LobbyGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const angleRef = useRef(0);
  const animRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;

    const COLORS = {
      ocean: ['#1a3a6e', '#1e4a8a', '#2255aa'],
      land: ['#2d6a1e', '#3a8a28', '#4aaa35', '#236018'],
      desert: ['#c8a850', '#d4b860'],
      snow: ['#ddeeff', '#eef8ff'],
      mountain: ['#776655', '#998877'],
      cloud: 'rgba(255,255,255,0.5)',
    };

    // Simple "continents" as blobs
    const landMasses = [
      { cx: 0.22, cy: 0.35, rx: 0.18, ry: 0.22, type: 'land' },
      { cx: 0.65, cy: 0.3, rx: 0.15, ry: 0.18, type: 'land' },
      { cx: 0.45, cy: 0.6, rx: 0.2, ry: 0.15, type: 'desert' },
      { cx: 0.15, cy: 0.7, rx: 0.12, ry: 0.1, type: 'land' },
      { cx: 0.8, cy: 0.65, rx: 0.1, ry: 0.12, type: 'land' },
      { cx: 0.5, cy: 0.92, rx: 0.35, ry: 0.07, type: 'snow' },
      { cx: 0.5, cy: 0.06, rx: 0.4, ry: 0.06, type: 'snow' },
    ];

    // Pixel cloud positions
    const clouds = Array.from({ length: 8 }, (_) => ({
      x: Math.random(),
      y: 0.15 + Math.random() * 0.7,
      w: 0.04 + Math.random() * 0.08,
      h: 0.02 + Math.random() * 0.03,
    }));

    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(W, H) / 2 - 4;

    function drawGlobe(angle: number) {
      ctx.clearRect(0, 0, W, H);

      // Clip to circle
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.clip();

      // Ocean gradient background
      const gradient = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
      gradient.addColorStop(0, '#2a5ab0');
      gradient.addColorStop(0.5, '#1a3a7a');
      gradient.addColorStop(1, '#0a1a40');
      ctx.fillStyle = gradient;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Draw pixel-style land masses
      for (const land of landMasses) {
        // Apply rotation offset
        const rotated_cx = ((land.cx + angle / (Math.PI * 2)) % 1.0);

        const lx = cx + (rotated_cx - 0.5) * R * 2;
        const ly = cy + (land.cy - 0.5) * R * 2;
        const lrx = land.rx * R * 1.5;
        const lry = land.ry * R * 1.5;

        // Check if visible on globe face (simple check)
        const dx = rotated_cx - 0.5;
        const visibilityFade = Math.max(0, 1 - Math.abs(dx) * 2.5);
        if (visibilityFade < 0.05) continue;

        const colorArr = land.type === 'snow' ? COLORS.snow
          : land.type === 'desert' ? COLORS.desert
          : land.type === 'mountain' ? COLORS.mountain
          : COLORS.land;

        ctx.globalAlpha = visibilityFade;

        // Ellipse-based land
        ctx.beginPath();
        ctx.ellipse(lx, ly, lrx * visibilityFade, lry, 0, 0, Math.PI * 2);
        ctx.fillStyle = colorArr[0];
        ctx.fill();

        // Pixel texture dots
        for (let px = -lrx | 0; px < lrx; px += 3) {
          for (let py = -lry | 0; py < lry; py += 3) {
            const dist = (px / lrx) ** 2 + (py / lry) ** 2;
            if (dist > 1) continue;
            const col = colorArr[Math.floor((Math.sin(px * 0.4 + py * 0.3) + 1) * colorArr.length / 2) % colorArr.length];
            ctx.fillStyle = col;
            ctx.fillRect(lx + px * visibilityFade - 1, ly + py - 1, 2, 2);
          }
        }

        ctx.globalAlpha = 1;
      }

      // Cloud layer
      for (const cloud of clouds) {
        const rotated_cx = ((cloud.x + angle / (Math.PI * 2) * 0.6) % 1.0);
        const clx = cx + (rotated_cx - 0.5) * R * 2;
        const cly = cy + (cloud.y - 0.5) * R * 2;
        const dx = rotated_cx - 0.5;
        const fade = Math.max(0, 1 - Math.abs(dx) * 2.8);
        if (fade < 0.05) continue;

        ctx.globalAlpha = fade * 0.4;
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(clx, cly, cloud.w * R * 2 * fade, cloud.h * R * 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // Globe atmosphere glow
      const atmosGrad = ctx.createRadialGradient(cx, cy, R * 0.75, cx, cy, R);
      atmosGrad.addColorStop(0, 'rgba(0,0,0,0)');
      atmosGrad.addColorStop(0.7, 'rgba(0,30,80,0.3)');
      atmosGrad.addColorStop(1, 'rgba(0,60,160,0.5)');
      ctx.fillStyle = atmosGrad;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      // Light reflection
      const lightGrad = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, 0, cx, cy, R);
      lightGrad.addColorStop(0, 'rgba(255,255,255,0.12)');
      lightGrad.addColorStop(0.5, 'rgba(255,255,255,0.02)');
      lightGrad.addColorStop(1, 'rgba(0,0,0,0.4)');
      ctx.fillStyle = lightGrad;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);

      ctx.restore();

      // Outer glow / atmosphere ring
      const outerGlow = ctx.createRadialGradient(cx, cy, R * 0.92, cx, cy, R * 1.15);
      outerGlow.addColorStop(0, 'rgba(60,120,255,0.35)');
      outerGlow.addColorStop(0.5, 'rgba(30,80,200,0.12)');
      outerGlow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = outerGlow;
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Globe border
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(80,150,255,0.4)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    function animate() {
      angleRef.current += 0.003;
      drawGlobe(angleRef.current);
      animRef.current = requestAnimationFrame(animate);
    }

    animate();

    return () => cancelAnimationFrame(animRef.current);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      width={220}
      height={220}
      style={{
        imageRendering: 'pixelated',
        filter: 'drop-shadow(0 0 20px rgba(60,120,255,0.5))',
      }}
    />
  );
}
