export type ThemeMode = 'light' | 'dark';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
}

const THEME_PALETTES: Record<ThemeMode, readonly [string, string, string]> = {
  light: ['#182b49', '#c94322', '#f3f6fa'],
  dark: ['#dce6f5', '#ff6b4a', '#0e1726'],
};

let activeAnimationId: number | null = null;
let activeCanvas: HTMLCanvasElement | null = null;

function cleanupParticles() {
  if (activeAnimationId !== null) {
    cancelAnimationFrame(activeAnimationId);
    activeAnimationId = null;
  }
  if (activeCanvas) {
    activeCanvas.remove();
    activeCanvas = null;
  }
}

function launchParticleBurst(originX: number, originY: number, targetTheme: ThemeMode) {
  cleanupParticles();

  const canvas = document.createElement('canvas');
  canvas.className = 'theme-particle-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  activeCanvas = canvas;

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    cleanupParticles();
    return;
  }

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.scale(dpr, dpr);

  const maxRadius = Math.hypot(
    Math.max(originX, width - originX),
    Math.max(originY, height - originY),
  );

  const palette = THEME_PALETTES[targetTheme];
  const particleCount = 110;
  const particles: Particle[] = [];

  for (let i = 0; i < particleCount; i++) {
    const angle = (Math.PI * 2 * i) / particleCount + (Math.random() - 0.5) * 0.25;
    // Distribute speeds so particles ride along and around the expanding wavefront
    const speed = (maxRadius / 42) * (0.25 + Math.random() * 0.95);
    const colorPick = Math.random();
    const color =
      colorPick < 0.45 ? palette[1] : colorPick < 0.85 ? palette[0] : palette[2];

    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius: 2 + Math.random() * 3.5,
      color,
      alpha: 0.75 + Math.random() * 0.25,
      decay: 0.012 + Math.random() * 0.012,
    });
  }

  let lastTime = performance.now();

  const tick = (now: number) => {
    const dt = Math.min((now - lastTime) / 16.6667, 2.5);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    let alive = false;
    const drag = Math.pow(0.955, dt);

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      if (p.alpha <= 0.01) continue;

      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= drag;
      p.vy *= drag;
      p.alpha -= p.decay * dt;

      if (p.alpha > 0.01) {
        alive = true;
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (alive) {
      activeAnimationId = requestAnimationFrame(tick);
    } else {
      cleanupParticles();
    }
  };

  activeAnimationId = requestAnimationFrame(tick);
}

/**
 * Runs a smooth particle burst + radial View Transition when switching themes.
 * Falls back cleanly when View Transitions or full motion are unavailable.
 */
export function runParticleThemeTransition(
  originElement: HTMLElement | null,
  targetTheme: ThemeMode,
  applyTheme: () => void,
) {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    applyTheme();
    return;
  }

  const rect = originElement?.getBoundingClientRect();
  const originX = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
  const originY = rect ? rect.top + rect.height / 2 : 32;

  const maxRadius = Math.hypot(
    Math.max(originX, window.innerWidth - originX),
    Math.max(originY, window.innerHeight - originY),
  );

  launchParticleBurst(originX, originY, targetTheme);

  const doc = document as Document & {
    startViewTransition?: (callback: () => void) => { ready: Promise<void> };
  };

  if (typeof doc.startViewTransition === 'function') {
    const transition = doc.startViewTransition(() => {
      applyTheme();
    });

    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${originX}px ${originY}px)`,
              `circle(${maxRadius}px at ${originX}px ${originY}px)`,
            ],
          },
          {
            duration: 680,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        );
      })
      .catch(() => {
        // Ignore aborted view transitions on rapid toggles
      });
  } else {
    applyTheme();
  }
}
