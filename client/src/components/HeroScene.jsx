import { useEffect, useRef } from "react";

const seededValue = (index, seed) => {
  const x = Math.sin(index * 12.9898 + seed * 78.233) * 43758.5453;
  return x - Math.floor(x);
};

const createParticles = (count, width, height) =>
  Array.from({ length: count }, (_, index) => ({
    x: seededValue(index, 1) * width,
    y: seededValue(index, 2) * height,
    z: 0.35 + seededValue(index, 3) * 0.9,
    vx: (seededValue(index, 4) - 0.5) * 0.16,
    vy: (seededValue(index, 5) - 0.5) * 0.1,
    hue: seededValue(index, 6) > 0.65 ? "#7C7FFF" : "#00E676",
  }));

export default function HeroScene() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const ctx = canvas.getContext("2d");
    let frameId;
    let particles = [];

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const { clientWidth, clientHeight } = canvas;
      canvas.width = Math.floor(clientWidth * ratio);
      canvas.height = Math.floor(clientHeight * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = createParticles(180, clientWidth, clientHeight);
    };

    const draw = (time) => {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      ctx.clearRect(0, 0, width, height);

      const centerX = width / 2;
      const centerY = height / 2;

      particles.forEach((particle, index) => {
        const orbit = time * 0.00004 * particle.z;
        const offsetX = Math.cos(orbit + index) * 18 * particle.z;
        const offsetY = Math.sin(orbit + index * 0.7) * 14 * particle.z;
        const x = particle.x + offsetX;
        const y = particle.y + offsetY;

        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < -20) particle.x = width + 20;
        if (particle.x > width + 20) particle.x = -20;
        if (particle.y < -20) particle.y = height + 20;
        if (particle.y > height + 20) particle.y = -20;

        const distance = Math.hypot(x - centerX, y - centerY);
        const fade = Math.max(0.12, 1 - distance / Math.max(width, height));

        ctx.beginPath();
        ctx.arc(x, y, 1.1 + particle.z * 1.3, 0, Math.PI * 2);
        ctx.fillStyle = particle.hue;
        ctx.globalAlpha = fade * 0.62;
        ctx.fill();
      });

      ctx.globalAlpha = 0.18;
      ctx.strokeStyle = "#5C9EFF";
      ctx.lineWidth = 1;
      for (let i = 0; i < particles.length; i += 1) {
        for (let j = i + 1; j < particles.length; j += 17) {
          const a = particles[i];
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distance = Math.hypot(dx, dy);
          if (distance < 115) {
            ctx.globalAlpha = (1 - distance / 115) * 0.13;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }
      ctx.globalAlpha = 1;

      frameId = window.requestAnimationFrame(draw);
    };

    resize();
    frameId = window.requestAnimationFrame(draw);
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
      window.cancelAnimationFrame(frameId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 0,
        pointerEvents: "none",
      }}
    />
  );
}
