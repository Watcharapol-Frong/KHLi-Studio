<script lang="ts">
  import { onMount } from 'svelte';
  import type { TeamMember } from '$lib/data/site';
  import { hashStr, makeRng } from '$lib/utils/rng';
  import { motionStore } from '$lib/stores/motion.svelte';

  interface Props {
    member: TeamMember;
    skipAssemble?: boolean;
  }

  let { member, skipAssemble = false }: Props = $props();
  let canvasEl: HTMLCanvasElement | undefined = $state();

  onMount(() => {
    if (!canvasEl) return;
    const canvas = canvasEl;
    const rows = member.portrait.rows;
    const pal = member.portrait.pal;

    let assembled = !motionStore.on || skipAssemble;
    let assembleStart = 0;
    let waveStart = 0;
    let waveDir = 0;
    let swapped = false;
    let animActive = false;
    let lastSize = 0;

    const rng = makeRng(hashStr(member.id));
    const fgIndices: number[] = [];
    for (let y = 0; y < 32; y++) {
      for (let x = 0; x < 32; x++) {
        if (rows[y][x] !== '0') fgIndices.push(y * 32 + x);
      }
    }
    for (let i = fgIndices.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = fgIndices[i];
      fgIndices[i] = fgIndices[j];
      fgIndices[j] = tmp;
    }
    const orderRank = new Int16Array(1024).fill(-1);
    fgIndices.forEach((pos, idx) => {
      orderRank[pos] = idx;
    });

    const sizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      const cssSize = Math.round(rect.width);
      if (cssSize <= 0 || cssSize === lastSize) return cssSize > 0;
      lastSize = cssSize;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(cssSize * dpr);
      canvas.height = Math.round(cssSize * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return true;
    };

    const drawFrame = (now: number) => {
      const ctx = canvas.getContext('2d');
      if (!ctx || lastSize <= 0) return;
      const size = lastSize;
      const cell = Math.floor(size / 32);
      const gridPx = cell * 32;
      const ox = Math.floor((size - gridPx) / 2);
      const oy = Math.floor((size - gridPx) / 2);

      ctx.fillStyle = pal[0];
      ctx.fillRect(0, 0, size, size);

      let assembleLimit = fgIndices.length;
      if (!assembled) {
        const elapsed = now - assembleStart;
        const p = Math.min(1, Math.max(0, elapsed / 640));
        assembleLimit = Math.floor(p * fgIndices.length);
        if (p >= 1) assembled = true;
      }

      let waveElapsed = -1;
      let waveDone = true;
      if (waveDir !== 0) {
        waveElapsed = now - waveStart;
        if (waveElapsed < 360) waveDone = false;
        else {
          swapped = waveDir === 1;
          waveDir = 0;
        }
      }

      for (let y = 0; y < 32; y++) {
        let runStart = 0;
        let runIdx = -1;
        for (let x = 0; x <= 32; x++) {
          let idx = 0;
          if (x < 32) {
            const raw = Number(rows[y][x]) || 0;
            if (!assembled && raw !== 0) {
              const rank = orderRank[y * 32 + x];
              idx = rank < assembleLimit ? raw : 0;
            } else {
              idx = raw;
            }
            let isSwapped = swapped;
            if (waveDir !== 0) {
              const threshold = ((x + y) / 62) * 360;
              isSwapped = waveDir === 1 ? waveElapsed >= threshold : waveElapsed < threshold;
            }
            if (isSwapped && (idx === 0 || idx === 1)) {
              idx = idx === 0 ? 1 : 0;
            }
          }
          if (x === 0) {
            runIdx = idx;
            runStart = 0;
          } else if (x === 32 || idx !== runIdx) {
            if (runIdx !== 0 || swapped || waveDir !== 0) {
              ctx.fillStyle = pal[runIdx];
              ctx.fillRect(ox + runStart * cell, oy + y * cell, (x - runStart) * cell, cell);
            }
            runStart = x;
            runIdx = idx;
          }
        }
      }

      if (assembled && waveDone) {
        animActive = false;
        motionStore.removeFrame(drawFrame);
      }
    };

    const startAnim = () => {
      if (!animActive) {
        animActive = true;
        motionStore.addFrame(drawFrame);
      }
    };

    const renderImmediate = () => {
      if (sizeCanvas()) drawFrame(performance.now());
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            io.disconnect();
            sizeCanvas();
            if (!motionStore.on || skipAssemble) {
              assembled = true;
              drawFrame(performance.now());
            } else {
              assembled = false;
              assembleStart = performance.now();
              startAnim();
            }
          }
        }
      },
      { threshold: 0.3 }
    );
    io.observe(canvas);

    let rTimer = 0;
    const ro = new ResizeObserver(() => {
      window.clearTimeout(rTimer);
      rTimer = window.setTimeout(() => {
        const prev = lastSize;
        sizeCanvas();
        if (lastSize !== prev) drawFrame(performance.now());
      }, 150);
    });
    ro.observe(canvas);

    const hoverTarget = canvas.closest('a') || canvas;
    const triggerSwap = (toSwapped: boolean) => {
      if (!motionStore.on) {
        swapped = toSwapped;
        waveDir = 0;
        drawFrame(performance.now());
        return;
      }
      waveDir = toSwapped ? 1 : -1;
      waveStart = performance.now();
      startAnim();
    };
    const onEnter = () => triggerSwap(true);
    const onLeave = () => triggerSwap(false);

    const supportsHover = window.matchMedia && window.matchMedia('(hover: hover)').matches;
    if (supportsHover) {
      hoverTarget.addEventListener('mouseenter', onEnter);
      hoverTarget.addEventListener('mouseleave', onLeave);
      hoverTarget.addEventListener('focusin', onEnter);
      hoverTarget.addEventListener('focusout', onLeave);
    }

    const onMotionChange = () => {
      if (!motionStore.on) {
        assembled = true;
        waveDir = 0;
        swapped = false;
        renderImmediate();
      }
    };
    window.addEventListener('khli:motionchange', onMotionChange);
    window.requestAnimationFrame(renderImmediate);

    return () => {
      io.disconnect();
      ro.disconnect();
      window.clearTimeout(rTimer);
      motionStore.removeFrame(drawFrame);
      window.removeEventListener('khli:motionchange', onMotionChange);
      if (supportsHover) {
        hoverTarget.removeEventListener('mouseenter', onEnter);
        hoverTarget.removeEventListener('mouseleave', onLeave);
        hoverTarget.removeEventListener('focusin', onEnter);
        hoverTarget.removeEventListener('focusout', onLeave);
      }
    };
  });
</script>

<canvas
  class="portrait-canvas"
  bind:this={canvasEl}
  aria-label="Pixel portrait of {member.name}"
></canvas>
