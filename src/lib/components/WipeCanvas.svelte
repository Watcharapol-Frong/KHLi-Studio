<script lang="ts">
  import { onMount } from 'svelte';
  import { TRACK_COLORS } from '$lib/data/site';
  import { motionStore } from '$lib/stores/motion.svelte';

  let canvasEl: HTMLCanvasElement | undefined = $state();
  let active = $state(false);

  onMount(() => {
    let wipeRunning = false;

    const playWipe = (onFull?: () => void) => {
      if (!motionStore.on || wipeRunning || !canvasEl) {
        if (onFull) onFull();
        return;
      }
      const ctx = canvasEl.getContext('2d');
      if (!ctx) {
        if (onFull) onFull();
        return;
      }
      wipeRunning = true;
      const w = window.innerWidth;
      const h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvasEl.width = Math.round(w * dpr);
      canvasEl.height = Math.round(h * dpr);
      active = true;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const cell = w >= 768 ? 48 : 32;
      const cols = Math.ceil(w / cell);
      const rows = Math.ceil(h / cell);
      const maxDiag = cols + rows - 2 || 1;
      const start = performance.now();
      let swapped = false;

      const step = (now: number) => {
        const elapsed = now - start;
        ctx.clearRect(0, 0, w, h);
        if (elapsed < 220) {
          const prog = elapsed / 220;
          const limit = prog * (maxDiag + 1);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (c + r <= limit) {
                ctx.fillStyle = TRACK_COLORS[(c + r) % 4];
                ctx.fillRect(c * cell, r * cell, cell, cell);
              }
            }
          }
        } else {
          if (!swapped) {
            swapped = true;
            if (onFull) onFull();
          }
          const prog = Math.min(1, (elapsed - 220) / 220);
          const limit = prog * (maxDiag + 1);
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
              if (c + r > limit) {
                ctx.fillStyle = TRACK_COLORS[(c + r) % 4];
                ctx.fillRect(c * cell, r * cell, cell, cell);
              }
            }
          }
          if (prog >= 1) {
            active = false;
            wipeRunning = false;
            motionStore.removeFrame(step);
          }
        }
      };
      motionStore.addFrame(step);
    };

    motionStore.registerWipe(playWipe);
  });
</script>

<canvas id="wipe-canvas" class:is-active={active} bind:this={canvasEl} aria-hidden="true"></canvas>
