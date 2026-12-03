import React, { useEffect, useRef } from 'react';

interface HeroGeometricBackgroundProps {
  isLightMode?: boolean;
}

interface MeshNode {
  baseX: number;
  baseY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  phaseX: number;
  phaseY: number;
  speed: number;
  depth: number;
}

interface MeshEdge {
  a: number;
  b: number;
}

export const HeroGeometricBackground: React.FC<HeroGeometricBackgroundProps> = ({
  isLightMode = true
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const isLightModeRef = useRef(isLightMode);

  useEffect(() => {
    isLightModeRef.current = isLightMode;
  }, [isLightMode]);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth || window.innerWidth;
    let height = container.clientHeight || window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    let nodes: MeshNode[] = [];
    let edges: MeshEdge[] = [];

    const pointer = {
      x: width * 0.5,
      y: height * 0.45,
      targetX: width * 0.5,
      targetY: height * 0.45,
      active: false,
      strength: 0
    };

    const buildMesh = () => {
      const cellSize = width < 640 ? 128 : 168;
      const pad = cellSize * 0.75;
      const cols = Math.max(4, Math.ceil((width + pad * 2) / cellSize));
      const rows = Math.max(4, Math.ceil((height + pad * 2) / cellSize));
      const stepX = (width + pad * 2) / cols;
      const stepY = (height + pad * 2) / rows;

      nodes = [];
      edges = [];

      for (let r = 0; r <= rows; r++) {
        for (let c = 0; c <= cols; c++) {
          const jitterX = (Math.random() - 0.5) * stepX * 0.64;
          const jitterY = (Math.random() - 0.5) * stepY * 0.64;
          const bx = -pad + c * stepX + jitterX;
          const by = -pad + r * stepY + jitterY;
          nodes.push({
            baseX: bx,
            baseY: by,
            x: bx,
            y: by,
            vx: 0,
            vy: 0,
            phaseX: Math.random() * Math.PI * 2,
            phaseY: Math.random() * Math.PI * 2,
            speed: 0.25 + Math.random() * 0.35,
            depth: 0.6 + Math.random() * 0.8
          });
        }
      }

      const stride = cols + 1;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const tl = r * stride + c;
          const tr = tl + 1;
          const bl = (r + 1) * stride + c;
          const br = bl + 1;

          edges.push({ a: tl, b: tr });
          edges.push({ a: tl, b: bl });

          if (r === rows - 1) {
            edges.push({ a: bl, b: br });
          }
          if (c === cols - 1) {
            edges.push({ a: tr, b: br });
          }

          // Clean planar triangulation diagonal
          if (Math.random() > 0.45) {
            edges.push({ a: tl, b: br });
          } else {
            edges.push({ a: tr, b: bl });
          }
        }
      }
    };

    const resize = () => {
      width = container.clientWidth || window.innerWidth;
      height = container.clientHeight || window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      buildMesh();
    };

    resize();

    let isVisible = true;
    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.01 }
          )
        : null;

    observer?.observe(container);

    const resizeObserver =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            resize();
          })
        : null;

    resizeObserver?.observe(container);

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = container.getBoundingClientRect();
      if (e.clientY > rect.bottom + 40) {
        pointer.active = false;
        return;
      }
      pointer.targetX = e.clientX - rect.left;
      pointer.targetY = e.clientY - rect.top;
      pointer.active = true;
    };

    const handlePointerLeave = () => {
      pointer.active = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.addEventListener('mouseleave', handlePointerLeave);

    let rafId: number | null = null;
    const startTime = performance.now();

    const renderFrame = (now: number) => {
      const t = (now - startTime) * 0.001;
      const light = isLightModeRef.current;

      // Smoothly interpolate pointer position and active influence
      pointer.x += (pointer.targetX - pointer.x) * 0.1;
      pointer.y += (pointer.targetY - pointer.y) * 0.1;
      const targetStrength = pointer.active ? 1 : 0;
      pointer.strength += (targetStrength - pointer.strength) * 0.08;

      if (glowRef.current) {
        glowRef.current.style.transform = `translate3d(${pointer.x}px, ${pointer.y}px, 0) translate(-50%, -50%)`;
        glowRef.current.style.opacity = String(0.35 + pointer.strength * 0.55);
      }

      const normMouseX = width > 0 ? (pointer.x - width * 0.5) / (width * 0.5) : 0;
      const normMouseY = height > 0 ? (pointer.y - height * 0.5) / (height * 0.5) : 0;
      const influenceRadius = width < 640 ? 170 : 260;

      // Update node positions with gentle breathing drift + responsive mouse parallax & deflection
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const idleX = prefersReducedMotion ? 0 : Math.sin(t * n.speed + n.phaseX) * 7;
        const idleY = prefersReducedMotion ? 0 : Math.cos(t * n.speed * 0.9 + n.phaseY) * 7;

        const parallaxX = normMouseX * -24 * n.depth * pointer.strength;
        const parallaxY = normMouseY * -20 * n.depth * pointer.strength;

        let targetX = n.baseX + idleX + parallaxX;
        let targetY = n.baseY + idleY + parallaxY;

        if (!prefersReducedMotion && pointer.strength > 0.01) {
          const dx = targetX - pointer.x;
          const dy = targetY - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < influenceRadius && dist > 0.001) {
            const falloff = 1 - dist / influenceRadius;
            const push = falloff * falloff * 42 * pointer.strength;
            targetX += (dx / dist) * push;
            targetY += (dy / dist) * push;
          }
        }

        // Smooth spring follow
        n.x += (targetX - n.x) * 0.16;
        n.y += (targetY - n.y) * 0.16;
      }

      ctx.clearRect(0, 0, width, height);

      // Draw crisp geometric mesh edges matching the reference image
      ctx.lineWidth = 1.05;
      for (let i = 0; i < edges.length; i++) {
        const a = nodes[edges[i].a];
        const b = nodes[edges[i].b];
        if (!a || !b) continue;

        let alpha = light ? 0.24 : 0.24;
        if (pointer.strength > 0.01) {
          const midX = (a.x + b.x) * 0.5;
          const midY = (a.y + b.y) * 0.5;
          const dist = Math.hypot(midX - pointer.x, midY - pointer.y);
          if (dist < influenceRadius * 1.2) {
            const boost = 1 - dist / (influenceRadius * 1.2);
            alpha += boost * boost * (light ? 0.28 : 0.34) * pointer.strength;
          }
        }

        ctx.strokeStyle = light
          ? `rgba(24, 24, 27, ${alpha.toFixed(3)})`
          : `rgba(210, 255, 249, ${alpha.toFixed(3)})`;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Draw soft-glow vertex nodes matching the reference image
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.x < -30 || n.x > width + 30 || n.y < -30 || n.y > height + 30) continue;

        let nodeAlpha = light ? 0.55 : 0.55;
        let haloAlpha = light ? 0.28 : 0.26;
        let radius = 2.2;

        if (pointer.strength > 0.01) {
          const dist = Math.hypot(n.x - pointer.x, n.y - pointer.y);
          if (dist < influenceRadius) {
            const boost = 1 - dist / influenceRadius;
            nodeAlpha += boost * 0.35 * pointer.strength;
            haloAlpha += boost * 0.24 * pointer.strength;
            radius += boost * 1.1 * pointer.strength;
          }
        }

        // Soft outer halo
        const haloRadius = radius * 3.8;
        const grad = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, haloRadius);
        if (light) {
          grad.addColorStop(0, `rgba(24, 24, 27, ${haloAlpha.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(24, 24, 27, 0)');
        } else {
          grad.addColorStop(0, `rgba(210, 255, 249, ${haloAlpha.toFixed(3)})`);
          grad.addColorStop(1, 'rgba(210, 255, 249, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(n.x, n.y, haloRadius, 0, Math.PI * 2);
        ctx.fill();

        // Crisp center dot
        ctx.fillStyle = light
          ? `rgba(24, 24, 27, ${nodeAlpha.toFixed(3)})`
          : `rgba(210, 255, 249, ${nodeAlpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      if (isVisible) {
        renderFrame(now);
      }
      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };

    renderFrame(startTime);
    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      observer?.disconnect();
      resizeObserver?.disconnect();
      window.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-0"
    >
      {/* Light Ambient Top-to-Bottom Gradient */}
      <div
        className={`absolute inset-0 z-0 bg-gradient-to-b transition-colors duration-300 ${
          isLightMode
            ? 'from-[#e5ebeb] via-[#f2f6f6] to-white'
            : 'from-[#101817] via-[#0c1010] to-[#0A0A0A]'
        }`}
      />

      {/* Mouse-Following Soft Mint Glow */}
      <div
        ref={glowRef}
        className={`absolute top-0 left-0 z-0 w-[560px] h-[560px] rounded-full blur-3xl transition-colors duration-300 ${
          isLightMode
            ? 'bg-[#D2FFF9]/65'
            : 'bg-[#0E3B35]/55'
        }`}
      />

      {/* Interactive Triangulated Geometric Mesh */}
      <canvas ref={canvasRef} className="absolute inset-0 z-10 block" />

      {/* Seamless Bottom Fade into Stage 2 */}
      <div
        className={`absolute inset-x-0 bottom-0 z-20 h-32 bg-gradient-to-b ${
          isLightMode
            ? 'from-transparent to-white'
            : 'from-transparent to-[#0A0A0A]'
        }`}
      />
    </div>
  );
};
