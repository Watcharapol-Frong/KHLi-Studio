<script lang="ts">
  import { onMount } from 'svelte';
  import { HERO_COPY, TOKENS, TRACK_COLORS } from '$lib/data/site';
  import { layoutGlyphLines } from '$lib/utils/bitmap';
  import { easeAssemble, easeMorph, hashStr, makeRng } from '$lib/utils/rng';
  import { motionStore } from '$lib/stores/motion.svelte';

  let canvasEl: HTMLCanvasElement | undefined = $state();
  let captionText = $state<string>(HERO_COPY.cycle[0].caption);

  interface Particle {
    sx: number;
    sy: number;
    tx: number;
    ty: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    delay: number;
    color: string;
    sparkle: boolean;
  }

  onMount(() => {
    if (!canvasEl) return;
    const canvas = canvasEl;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cssW = 0;
    let cssH = 0;
    let dpr = 1;
    let isMobile = window.innerWidth < 768;
    let cycleIdx = 0;
    let particles: Particle[] = [];
    let morphStart = 0;
    let morphDuration = 1200;
    let isAssembling = true;
    let holdTimer = 0;
    let inView = true;
    let running = false;
    let pointerX = -9999;
    let pointerY = -9999;
    let prevTotalCols = 31;
    let prevTotalRows = 9;

    function getTargetLayout(idx: number) {
      const item = HERO_COPY.cycle[idx];
      const lines = isMobile ? [...item.mobile] : [item.desktop];
      const lineLayouts = lines.map((ln) => layoutGlyphLines([ln], 2, true));
      const maxLineCols = Math.max(...lineLayouts.map((l) => l.cols), 1);
      const totalCols = Math.max(isMobile ? 20 : 31, maxLineCols);
      const contentRows = lines.length * 9 + (lines.length - 1) * 2;
      const totalRows = Math.max(isMobile ? 20 : 9, contentRows);
      const offsetY = Math.floor((totalRows - contentRows) / 2);
      const cells: { x: number; y: number }[] = [];
      lineLayouts.forEach((ll, lineIdx) => {
        const lineOffsetX = Math.floor((totalCols - ll.cols) / 2);
        const lineOffsetY = offsetY + lineIdx * 11;
        for (let i = 0; i < ll.cells.length; i++) {
          cells.push({ x: ll.cells[i].x + lineOffsetX, y: ll.cells[i].y + lineOffsetY });
        }
      });
      return { totalCols, totalRows, cells };
    }

    function computeMetrics(t: { totalCols: number; totalRows: number }) {
      const cellW = Math.min(cssW / t.totalCols, (cssH / t.totalRows) * 1.25);
      const cellH = cellW / 1.25;
      const xPad = (cssW - cellW * t.totalCols) / 2;
      const yPad = (cssH - cellH * t.totalRows) / 2;
      return { cellW, cellH, xPad, yPad };
    }

    function sizeCanvas() {
      const rect = canvas.getBoundingClientRect();
      isMobile = window.innerWidth < 768;
      cssW = rect.width;
      cssH = rect.height;
      if (cssW <= 0 || cssH <= 0) return;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function buildParticlesForTarget(idx: number, assembleFromRandom: boolean) {
      const t = getTargetLayout(idx);
      const rng = makeRng(hashStr('hero-' + idx + '-' + Date.now()));
      const newParticles: Particle[] = [];
      const targetCells = t.cells;
      const oldParticles = particles;

      if (assembleFromRandom || oldParticles.length === 0) {
        for (let i = 0; i < targetCells.length; i++) {
          const tc = targetCells[i];
          newParticles.push({
            sx: assembleFromRandom ? rng() * t.totalCols : tc.x,
            sy: assembleFromRandom ? rng() * t.totalRows : tc.y,
            tx: tc.x,
            ty: tc.y,
            x: tc.x,
            y: tc.y,
            vx: 0,
            vy: 0,
            delay: assembleFromRandom ? rng() * 400 : 0,
            color: TOKENS.ink,
            sparkle: false
          });
        }
        isAssembling = assembleFromRandom;
        morphDuration = 1200;
      } else {
        const count = Math.max(oldParticles.length, targetCells.length);
        const scaleX = t.totalCols / (prevTotalCols || t.totalCols);
        const scaleY = t.totalRows / (prevTotalRows || t.totalRows);
        for (let i = 0; i < count; i++) {
          const src = oldParticles[i % oldParticles.length];
          const dst = targetCells[i % targetCells.length];
          const isSparkle = rng() < 0.12;
          const mappedX = src.x * scaleX;
          const mappedY = src.y * scaleY;
          newParticles.push({
            sx: mappedX,
            sy: mappedY,
            tx: dst.x,
            ty: dst.y,
            x: mappedX,
            y: mappedY,
            vx: 0,
            vy: 0,
            delay: (dst.x / t.totalCols) * 300,
            color: isSparkle ? TRACK_COLORS[Math.floor(rng() * 4)] : TOKENS.ink,
            sparkle: isSparkle
          });
        }
        isAssembling = false;
        morphDuration = 900;
      }
      prevTotalCols = t.totalCols;
      prevTotalRows = t.totalRows;
      particles = newParticles;
      morphStart = performance.now();
      captionText = HERO_COPY.cycle[idx].caption;
    }

    function getColors() {
      return motionStore.theme === 'dark'
        ? { bg: '#121015', fg: TOKENS.sodium }
        : { bg: TOKENS.sodium, fg: TOKENS.ink };
    }

    function drawStatic(idx = cycleIdx) {
      sizeCanvas();
      if (cssW <= 0) return;
      const { bg, fg } = getColors();
      const t = getTargetLayout(idx);
      const { cellW, cellH, xPad, yPad } = computeMetrics(t);
      ctx!.fillStyle = bg;
      ctx!.fillRect(0, 0, cssW, cssH);
      ctx!.fillStyle = fg;
      for (let i = 0; i < t.cells.length; i++) {
        const c = t.cells[i];
        const x0 = Math.round((xPad + c.x * cellW) * dpr) / dpr;
        const y0 = Math.round((yPad + c.y * cellH) * dpr) / dpr;
        const x1 = Math.round((xPad + (c.x + 1) * cellW) * dpr) / dpr;
        const y1 = Math.round((yPad + (c.y + 1) * cellH) * dpr) / dpr;
        ctx!.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      captionText = HERO_COPY.cycle[idx].caption;
    }

    function step(now: number) {
      if (!motionStore.on) {
        running = false;
        motionStore.removeFrame(step);
        drawStatic(cycleIdx);
        return;
      }
      if (cssW <= 0) sizeCanvas();
      if (cssW <= 0) return;

      const { bg, fg } = getColors();
      const t = getTargetLayout(cycleIdx);
      const { cellW, cellH, xPad, yPad } = computeMetrics(t);
      const elapsed = now - morphStart;
      const easeFn = isAssembling ? easeAssemble : easeMorph;
      const repelRadius = cellW * 3;
      const maxDisp = 1.5;

      ctx!.fillStyle = bg;
      ctx!.fillRect(0, 0, cssW, cssH);

      const buckets = new Map<string, Particle[]>();
      buckets.set(fg, []);
      let allSettled = pointerX < -5000;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const localT = Math.min(1, Math.max(0, (elapsed - p.delay) / morphDuration));
        const e = easeFn(localT);
        const baseX = p.sx + (p.tx - p.sx) * e;
        const baseY = p.sy + (p.ty - p.sy) * e;

        let targetDx = 0;
        let targetDy = 0;
        if (pointerX > -5000) {
          const px = xPad + (baseX + 0.5) * cellW;
          const py = yPad + (baseY + 0.5) * cellH;
          const dx = px - pointerX;
          const dy = py - pointerY;
          const dist = Math.hypot(dx, dy);
          if (dist > 0.001 && dist < repelRadius) {
            const push = (1 - dist / repelRadius) * maxDisp;
            targetDx = (dx / dist) * push;
            targetDy = (dy / dist) * push;
          }
        }
        if (localT >= 1 && pointerX < -5000) {
          p.vx = 0;
          p.vy = 0;
          p.x = p.tx;
          p.y = p.ty;
        } else {
          allSettled = false;
          p.vx = (p.vx + (targetDx - (p.x - baseX)) * 0.12) * 0.8;
          p.vy = (p.vy + (targetDy - (p.y - baseY)) * 0.12) * 0.8;
          p.x = baseX + (p.x - baseX) + p.vx;
          p.y = baseY + (p.y - baseY) + p.vy;
        }

        const col = p.sparkle && elapsed < 400 ? p.color : fg;
        const list = buckets.get(col);
        if (list) list.push(p);
        else buckets.set(col, [p]);
      }

      if (allSettled && elapsed >= 400) {
        ctx!.fillStyle = fg;
        const rowMap = new Map<number, number[]>();
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          const list = rowMap.get(p.ty);
          if (list) list.push(p.tx);
          else rowMap.set(p.ty, [p.tx]);
        }
        rowMap.forEach((xs, y) => {
          xs.sort((a, b) => a - b);
          let start = xs[0];
          let prev = xs[0];
          const y0 = Math.round((yPad + y * cellH) * dpr) / dpr;
          const y1 = Math.round((yPad + (y + 1) * cellH) * dpr) / dpr;
          for (let k = 1; k <= xs.length; k++) {
            if (k < xs.length && (xs[k] === prev + 1 || xs[k] === prev)) {
              prev = xs[k];
            } else {
              const x0 = Math.round((xPad + start * cellW) * dpr) / dpr;
              const x1 = Math.round((xPad + (prev + 1) * cellW) * dpr) / dpr;
              ctx!.fillRect(x0, y0, x1 - x0, y1 - y0);
              if (k < xs.length) {
                start = xs[k];
                prev = xs[k];
              }
            }
          }
        });
      } else {
        buckets.forEach((list, col) => {
          ctx!.fillStyle = col;
          for (let i = 0; i < list.length; i++) {
            const p = list[i];
            const x0 = Math.round((xPad + p.x * cellW) * dpr) / dpr;
            const y0 = Math.round((yPad + p.y * cellH) * dpr) / dpr;
            const x1 = Math.round((xPad + (p.x + 1) * cellW) * dpr) / dpr;
            const y1 = Math.round((yPad + (p.y + 1) * cellH) * dpr) / dpr;
            ctx!.fillRect(x0, y0, x1 - x0, y1 - y0);
          }
        });
      }
    }

    function scheduleNext() {
      window.clearTimeout(holdTimer);
      if (!motionStore.on || !inView) return;
      holdTimer = window.setTimeout(() => {
        if (!motionStore.on || !inView || document.hidden) return;
        cycleIdx = (cycleIdx + 1) % HERO_COPY.cycle.length;
        buildParticlesForTarget(cycleIdx, false);
        scheduleNext();
      }, 3200 + morphDuration);
    }

    function startLoop() {
      if (!motionStore.on) {
        drawStatic();
        return;
      }
      if (!running) {
        running = true;
        motionStore.addFrame(step);
      }
      scheduleNext();
    }

    function stopLoop() {
      window.clearTimeout(holdTimer);
      if (running) {
        running = false;
        motionStore.removeFrame(step);
      }
    }

    sizeCanvas();
    if (motionStore.on) {
      buildParticlesForTarget(0, true);
      startLoop();
    } else {
      drawStatic();
    }

    const onClick = () => {
      cycleIdx = (cycleIdx + 1) % HERO_COPY.cycle.length;
      if (!motionStore.on) {
        drawStatic(cycleIdx);
        return;
      }
      buildParticlesForTarget(cycleIdx, false);
      startLoop();
    };
    canvas.addEventListener('click', onClick);

    const supportsFine = window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    const onPointerMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointerX = e.clientX - r.left;
      pointerY = e.clientY - r.top;
    };
    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
    };
    if (supportsFine) {
      canvas.addEventListener('pointermove', onPointerMove, { passive: true });
      canvas.addEventListener('pointerleave', onPointerLeave);
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          inView = entry.intersectionRatio >= 0.1;
          if (inView && motionStore.on) startLoop();
          else stopLoop();
        }
      },
      { threshold: [0, 0.1] }
    );
    io.observe(canvas);

    let rTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(rTimer);
      rTimer = window.setTimeout(() => {
        const wasMob = isMobile;
        sizeCanvas();
        if (!motionStore.on) drawStatic();
        else if (wasMob !== isMobile) buildParticlesForTarget(cycleIdx, false);
      }, 150);
    });
    ro.observe(canvas);

    const onMotionChange = () => {
      if (motionStore.on) {
        cycleIdx = 0;
        buildParticlesForTarget(0, true);
        startLoop();
      } else {
        stopLoop();
        drawStatic();
      }
    };
    const onThemeChange = () => {
      if (!motionStore.on) drawStatic();
    };
    const onVisibilityChange = () => {
      if (document.hidden) {
        window.clearTimeout(holdTimer);
      } else if (motionStore.on && inView) {
        startLoop();
      }
    };
    window.addEventListener('khli:motionchange', onMotionChange);
    window.addEventListener('khli:themechange', onThemeChange);
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(rTimer);
      canvas.removeEventListener('click', onClick);
      if (supportsFine) {
        canvas.removeEventListener('pointermove', onPointerMove);
        canvas.removeEventListener('pointerleave', onPointerLeave);
      }
      window.removeEventListener('khli:motionchange', onMotionChange);
      window.removeEventListener('khli:themechange', onThemeChange);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  });
</script>

<figure class="hero-display-wrap">
  <canvas class="hero-canvas" id="hero-canvas" bind:this={canvasEl} aria-hidden="true"></canvas>
  <div class="grid hero-sub-row" style="padding-inline:0;">
    <p class="hero-caption t-micro" id="hero-cycle-caption">{captionText}</p>
  </div>
</figure>
