<script lang="ts">
  import { onMount } from 'svelte';
  import { TRAIL_COLORS } from '$lib/data/site';
  import { motionStore } from '$lib/stores/motion.svelte';

  let canvasEl: HTMLCanvasElement | undefined = $state();

  interface TrailCell {
    gx: number;
    gy: number;
    born: number;
    color: string;
  }

  onMount(() => {
    if (!canvasEl) return;
    if (!window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;

    let trailCells: TrailCell[] = [];
    let running = false;
    let colorIdx = 0;
    let lastKey = '';

    const sizeCanvas = () => {
      if (!canvasEl) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.round(w * dpr);
      canvasEl.height = Math.round(h * dpr);
      const ctx = canvasEl.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const tick = (now: number) => {
      if (!canvasEl) return;
      const ctx = canvasEl.getContext('2d');
      if (!ctx) {
        running = false;
        motionStore.removeFrame(tick);
        return;
      }
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      if (!motionStore.on) {
        trailCells = [];
        running = false;
        motionStore.removeFrame(tick);
        return;
      }
      const alive: TrailCell[] = [];
      for (let i = 0; i < trailCells.length; i++) {
        const c = trailCells[i];
        const age = now - c.born;
        if (age >= 420) continue;
        alive.push(c);
        ctx.fillStyle = c.color;
        if (age < 140) {
          ctx.fillRect(c.gx * 16, c.gy * 16, 16, 16);
        } else if (age < 280) {
          ctx.fillRect(c.gx * 16 + 4, c.gy * 16 + 4, 8, 8);
        } else {
          ctx.fillRect(c.gx * 16 + 6, c.gy * 16 + 6, 4, 4);
        }
      }
      trailCells = alive;
      if (trailCells.length === 0) {
        running = false;
        motionStore.removeFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!motionStore.on || motionStore.menuOpen) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const surfEl = el && el.closest ? el.closest('[data-surface]') : null;
      const surf = surfEl ? surfEl.getAttribute('data-surface') : 'sodium';
      if (surf === 'ink') return;
      const gx = Math.floor(e.clientX / 16);
      const gy = Math.floor(e.clientY / 16);
      const key = `${gx},${gy}`;
      if (key === lastKey) return;
      lastKey = key;
      const color = TRAIL_COLORS[colorIdx % TRAIL_COLORS.length];
      colorIdx++;
      trailCells.push({ gx, gy, born: performance.now(), color });
      if (trailCells.length > 14) trailCells.shift();
      if (!running) {
        running = true;
        motionStore.addFrame(tick);
      }
    };

    sizeCanvas();
    window.addEventListener('resize', sizeCanvas, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      window.removeEventListener('resize', sizeCanvas);
      window.removeEventListener('pointermove', onMove);
      motionStore.removeFrame(tick);
    };
  });
</script>

<canvas id="trail-canvas" bind:this={canvasEl} aria-hidden="true"></canvas>
