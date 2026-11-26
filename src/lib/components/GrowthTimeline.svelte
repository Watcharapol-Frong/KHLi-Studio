<script lang="ts">
  import { onMount } from 'svelte';
  import { motionStore } from '$lib/stores/motion.svelte';
  import {
    DOUBLING_FLAGS,
    JUMPS,
    MEASURES,
    PINS,
    POSTCARD,
    RATE_CALLOUTS,
    STATIONS,
    type Station
  } from '$lib/data/growth/stations';
  import {
    GDP_1960,
    GDP_2025,
    GNI_2025_ATLAS,
    HIGH_INCOME_FY27,
    INTRO,
    KOREA_GDP,
    MOBILE_SCALE,
    PX_PER_YEAR,
    RATE_BASELINE,
    RATE_RECENT,
    RATE_VISION,
    THAILAND_GDP,
    USD_PER_PX,
    WORLD_END,
    YEAR_FUTURE_END,
    YEAR_HISTORY_END,
    desktopX,
    formatUsd,
    gdp,
    growth,
    illustrate,
    mobileYFromX,
    round1,
    thresholdYear,
    yearFromDesktopX,
    yearsToThreshold
  } from '$lib/data/growth/series';

  const MOBILE_WORLD = WORLD_END * MOBILE_SCALE;
  const READ_X = 168;
  const PINK = '#F3ACF0';
  const FUTURE_BG = '#1A1022';

  let viewportW = $state(1280);
  let viewportH = $state(720);
  let mobileW = $state(390);
  let headerH = $state(64);
  let camera = $state(0);
  let osReduce = $state(false);
  let ratePct = $state(2.2);

  let trackEl: HTMLElement | undefined = $state();
  let mobileEl: HTMLElement | undefined = $state();

  interface Point {
    year: number;
    usd: number;
    x: number;
    y: number;
  }

  function toPath(points: Point[]): string {
    return points
      .map((point, index) => `${index === 0 ? 'M' : 'L'}${point.x.toFixed(1)},${point.y.toFixed(1)}`)
      .join(' ');
  }

  function series(from: number, to: number, rate: number, xOf: (year: number) => number, yOf: (usd: number) => number): Point[] {
    const points: Point[] = [];
    for (let year = from; year <= to; year += 1) {
      const usd = illustrate(rate, year);
      points.push({ year, usd, x: xOf(year), y: yOf(usd) });
    }
    return points;
  }

  const desk = $derived.by(() => {
    const plotH = Math.max(520, viewportH);
    const baseline = plotH - 86;
    const clipTop = 58;
    const yOf = (usd: number) => baseline - usd / USD_PER_PX;
    const history = THAILAND_GDP.map((row) => ({
      year: row.year,
      usd: row.usd,
      x: desktopX(row.year),
      y: yOf(row.usd)
    }));
    const korea = KOREA_GDP.map((row) => ({
      year: row.year,
      usd: row.usd,
      x: desktopX(row.year),
      y: yOf(row.usd)
    }));
    const path22 = series(YEAR_HISTORY_END, YEAR_FUTURE_END, RATE_RECENT, desktopX, yOf);
    const path54 = series(YEAR_HISTORY_END, 2037, RATE_VISION, desktopX, yOf);
    const path29 = series(YEAR_HISTORY_END, 2037, RATE_BASELINE, desktopX, yOf);
    return {
      plotH,
      baseline,
      clipTop,
      yOf,
      history,
      korea,
      historyPath: toPath(history),
      koreaPath: toPath(korea),
      path22: toPath(path22),
      path54: toPath(path54),
      path29: toPath(path29),
      y1960: yOf(GDP_1960),
      y1996: yOf(gdp(1996)),
      y2025: yOf(GDP_2025)
    };
  });

  const mobilePlot = $derived.by(() => {
    const plotW = Math.max(128, Math.min(mobileW * 0.58, 240));
    const maxUsd = 7600;
    const xOfUsd = (usd: number) => 20 + (usd / maxUsd) * plotW;
    const yOfYear = (year: number) => mobileYFromX(desktopX(year));
    const history = THAILAND_GDP.map((row) => ({
      year: row.year,
      usd: row.usd,
      x: xOfUsd(row.usd),
      y: yOfYear(row.year)
    }));
    const korea = KOREA_GDP.map((row) => ({
      year: row.year,
      usd: row.usd,
      x: xOfUsd(row.usd),
      y: yOfYear(row.year)
    }));
    const project = (rate: number, from: number, to: number): Point[] => {
      const points: Point[] = [];
      for (let year = from; year <= to; year += 1) {
        const usd = illustrate(rate, year);
        points.push({ year, usd, x: xOfUsd(usd), y: yOfYear(year) });
      }
      return points;
    };
    const path22 = project(RATE_RECENT, YEAR_HISTORY_END, YEAR_FUTURE_END);
    const path54 = project(RATE_VISION, YEAR_HISTORY_END, 2037);
    const path29 = project(RATE_BASELINE, YEAR_HISTORY_END, 2037);
    return {
      plotW,
      clipX: 20 + plotW,
      xOfUsd,
      historyPath: toPath(history),
      koreaPath: toPath(korea),
      path22: toPath(path22),
      path54: toPath(path54),
      path29: toPath(path29),
      x2025: xOfUsd(GDP_2025),
      y2025: yOfYear(YEAR_HISTORY_END),
      y1960: yOfYear(1960),
      x1960: xOfUsd(GDP_1960)
    };
  });

  const trackHeight = $derived(WORLD_END - viewportW + viewportH);
  const maxCamera = $derived(Math.max(0, WORLD_END - viewportW));
  const readX = $derived(camera + READ_X);
  const readYear = $derived.by(() => {
    if (readX < INTRO) return null;
    const year = yearFromDesktopX(readX);
    if (year > YEAR_FUTURE_END) return null;
    return year;
  });

  const counter = $derived.by(() => {
    if (readYear === null) return readX < INTRO ? 'ทางเข้า' : 'ปิดเรื่อง';
    const year = Math.min(YEAR_FUTURE_END, Math.max(1960, Math.round(readYear)));
    if (year >= 2026) return `ปี ${year} · คาดการณ์`;
    return `ปี ${year} · ${formatUsd(round1(gdp(year)), 1)} ดอลลาร์`;
  });

  const shaking = $derived(
    motionStore.on &&
      !osReduce &&
      camera < desktopX(1999) &&
      camera + viewportW > desktopX(1997)
  );

  const koreaCue = $derived.by(() => {
    if (readYear === null || readYear < 1960) return null;
    const year = Math.min(YEAR_HISTORY_END, Math.max(1960, Math.floor(readYear)));
    const row = KOREA_GDP.find((item) => item.year === year);
    if (!row) return null;
    if (desk.yOf(row.usd) >= desk.clipTop) return null;
    return { year, label: formatUsd(round1(row.usd), 1) };
  });

  const futureCues = $derived.by(() => {
    if (readYear === null || readYear < 2026) return [];
    const year = Math.floor(readYear);
    const cues = [
      { id: '54', label: 'ทาง 5.4%' },
      { id: '22', label: 'ทาง 2.2%' }
    ];
    if (year <= 2037) cues.push({ id: '29', label: 'ศักยภาพ 2.9%' });
    return cues;
  });

  const axisTicks = $derived(
    [2000, 4000, 6000]
      .map((usd) => ({ usd, y: desk.yOf(usd) }))
      .filter((tick) => tick.y > desk.clipTop + 8 && tick.y < desk.baseline - 8)
  );

  const rate = $derived(Number(ratePct));
  const sliderN = $derived(yearsToThreshold(rate / 100));
  const sliderYear = $derived(sliderN === null ? null : YEAR_HISTORY_END + sliderN);
  const sliderYearLabel = $derived(sliderYear === null ? null : Math.round(sliderYear));
  const showBankPair = $derived(Math.abs(rate - 2.2) < 0.051);

  const tryFlag = $derived.by(() => {
    if (sliderYearLabel === null || sliderYearLabel < 2026) return null;
    const x = desktopX(sliderYearLabel);
    if (x > WORLD_END - 80) return null;
    return { x, year: sliderYearLabel };
  });

  const minimap = $derived.by(() => {
    const width = 360;
    const height = 70;
    const path = THAILAND_GDP.map((row, index) => {
      const x = ((row.year - 1960) / (YEAR_HISTORY_END - 1960)) * width;
      const y = height - 6 - (row.usd / GDP_2025) * (height - 14);
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const marks = [1976, 1989, 2015, 2025].map((year) => ({
      year,
      x: ((year - 1960) / (YEAR_HISTORY_END - 1960)) * width,
      y: height - 6 - (gdp(year) / GDP_2025) * (height - 14)
    }));
    return { width, height, path, marks };
  });

  const jobDots = $derived.by(() => {
    const dots: { x: number; y: number; opacity: number }[] = [];
    const add = (from: number, to: number, count: number, opacity: number) => {
      for (let year = from; year <= to; year += 1) {
        const y = desk.yOf(gdp(year)) + 14;
        for (let index = 0; index < count; index += 1) {
          dots.push({ x: desktopX(year) + 16 + index * 9, y, opacity });
        }
      }
    };
    add(1991, 1996, 4, 0.85);
    add(1999, 2008, 2, 0.7);
    add(2012, 2018, 1, 0.55);
    add(2021, 2024, 1, 0.28);
    return dots;
  });

  function cardTop(station: Station): number {
    const plotH = desk.plotH;
    const baseline = desk.baseline;
    if (station.yFrac !== undefined) {
      return Math.max(56, Math.min(plotH - 150, station.yFrac * plotH));
    }
    const slot = station.slot ?? 'above';
    if (!station.year || station.year > YEAR_HISTORY_END) {
      if (slot === 'lower') return plotH * 0.58;
      if (slot === 'mid') return plotH * 0.32;
      if (slot === 'top') return 78;
      return plotH * 0.44;
    }
    const year = Math.min(YEAR_HISTORY_END, Math.max(1960, Math.round(station.year)));
    const y = desk.yOf(gdp(year));
    if (slot === 'top') return y > 230 ? 78 : Math.min(plotH * 0.58, y + 36);
    if (slot === 'mid') return Math.max(96, plotH * 0.3);
    if (slot === 'lower') return Math.min(plotH * 0.64, baseline - 150);
    if (slot === 'below' || y < 210) return Math.min(baseline - 140, Math.max(96, y + 28));
    return Math.max(72, y - 168);
  }

  function growthLabel(year: number): string {
    const value = growth(year);
    if (value === null) return '';
    const rounded = round1(value);
    const body = `${rounded > 0 ? '+' : ''}${rounded.toFixed(1)}%`;
    return body;
  }

  function isMobileNow(): boolean {
    return window.matchMedia('(max-width: 767px)').matches;
  }

  function measure() {
    headerH = document.getElementById('site-header')?.getBoundingClientRect().height ?? 64;
    const width = document.documentElement.clientWidth || window.innerWidth;
    viewportW = width;
    mobileW = width;
    viewportH = Math.max(480, window.innerHeight - headerH);
  }

  function sync() {
    if (!trackEl || isMobileNow()) return;
    const top = trackEl.getBoundingClientRect().top;
    const next = Math.min(Math.max(headerH - top, 0), maxCamera);
    camera = next;
  }

  function scrollToYear(year: number, behavior: ScrollBehavior = 'auto') {
    if (isMobileNow()) {
      if (!mobileEl) return;
      const y = year < 1960 ? 0 : mobileYFromX(desktopX(year));
      const top = mobileEl.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: top + y - headerH - 12, behavior });
      return;
    }
    if (!trackEl) return;
    const x = year < 1960 ? 0 : desktopX(year) - READ_X;
    const cam = Math.min(Math.max(x, 0), Math.max(0, WORLD_END - window.innerWidth));
    const top = trackEl.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top - headerH + cam, behavior });
  }

  function scrollByYear(delta: number) {
    const current =
      readYear === null ? (readX < INTRO ? 1959 : YEAR_FUTURE_END) : readYear;
    scrollToYear(current + delta, 'auto');
  }

  function onKeydown(event: KeyboardEvent) {
    if (event.altKey || event.metaKey || event.ctrlKey) return;
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const tag = target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable) return;
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollByYear(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollByYear(-1);
    }
  }

  function setRate(next: number) {
    ratePct = Math.round(next * 10) / 10;
  }

  onMount(() => {
    const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const applyReduce = () => {
      osReduce = reduceMq.matches;
    };
    applyReduce();
    reduceMq.addEventListener('change', applyReduce);
    measure();
    sync();

    const params = new URLSearchParams(window.location.search);
    const requested = params.get('year');
    if (requested) {
      const year = Number(requested);
      if (Number.isFinite(year)) {
        requestAnimationFrame(() => scrollToYear(year, 'auto'));
      }
    }

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        sync();
      });
    };
    const onResize = () => {
      measure();
      sync();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    window.addEventListener('keydown', onKeydown);
    return () => {
      reduceMq.removeEventListener('change', applyReduce);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeydown);
      if (frame) window.cancelAnimationFrame(frame);
    };
  });

  const decadeYears = Array.from({ length: 11 }, (_, index) => 1960 + index * 10);
  const labelYears = new Set([1960, 1970, 1980, 1990, 1997, 2000, 2010, 2020, 2025, 2037, 2056]);
</script>

<section class="growth" data-surface="ink" data-pager="Timeline" style:--plot-h="{desk.plotH}px">
  <p class="visually-hidden">
    เรื่องเส้นเวลาจากปี 1960 ถึงปี 2056 บนเดสก์ท็อปเลื่อนแนวนอน ทุก 300 พิกเซลคือ 1 ปี บนมือถือเลื่อนลง ทุก 240 พิกเซลคือ 1 ปี
    ลูกศรซ้ายและขวาเลื่อนทีละปี แป้นเว้นวรรคเลื่อนหน้าตามปกติ
  </p>

  <div class="h-track desktop-only" style:height="{trackHeight}px" bind:this={trackEl}>
    <div class="h-sticky" style:height="{viewportH}px" style:top="{headerH}px">
      <div class="h-frame" class:is-shaking={shaking}>
        <div class="h-world" style:transform="translate3d({-camera}px,0,0)" style:width="{WORLD_END}px">
          <svg
            class="plot"
            width={WORLD_END}
            height={desk.plotH}
            role="img"
            aria-labelledby="growth-title-d growth-desc-d"
          >
            <title id="growth-title-d">เส้น GDP ต่อหัวของไทยเทียบเวลา</title>
            <desc id="growth-desc-d">
              เส้นทึบคือ GDP ต่อหัวของไทยราคาคงที่ปี 2015 ตั้งแต่ปี 1960 ถึง 2025 เส้นจางคือเกาหลีใต้
              ตั้งแต่ปี 2026 เป็นเส้นประของฉากทัศน์ ไม่ใช่ตัวเลขรายปีทางการ
            </desc>
            <rect x="0" y="0" width={WORLD_END} height={desk.plotH} fill="#0A0A0A" />
            <rect x={desktopX(2026)} y="0" width={WORLD_END - desktopX(2026)} height={desk.plotH} fill={FUTURE_BG} />
            <line
              x1={desktopX(2026)}
              y1={desk.clipTop}
              x2={desktopX(2026)}
              y2={desk.baseline}
              stroke={PINK}
              stroke-opacity="0.45"
              stroke-dasharray="3 6"
            />
            {#each decadeYears as year (year)}
              <line
                x1={desktopX(year)}
                y1={desk.clipTop}
                x2={desktopX(year)}
                y2={desk.baseline}
                stroke="#F4F0F6"
                stroke-opacity="0.06"
              />
            {/each}
            <line
              x1={desktopX(1996)}
              y1={desk.y1996}
              x2={desktopX(2002)}
              y2={desk.y1996}
              stroke="#F4F0F6"
              stroke-opacity="0.35"
              stroke-dasharray="2 6"
            />
            <line
              x1="0"
              y1={desk.baseline}
              x2={WORLD_END}
              y2={desk.baseline}
              stroke="#F4F0F6"
              stroke-opacity="0.35"
            />
            <clipPath id="growth-clip-d">
              <rect x="0" y={desk.clipTop} width={WORLD_END} height={desk.baseline - desk.clipTop} />
            </clipPath>
            <g clip-path="url(#growth-clip-d)">
              <path d={desk.koreaPath} fill="none" stroke="#F4F0F6" stroke-opacity="0.28" stroke-width="1.25" />
              <path
                d={desk.path29}
                fill="none"
                stroke={PINK}
                stroke-opacity="0.28"
                stroke-width="8"
                stroke-dasharray="1 10"
                stroke-linecap="round"
              />
              <path
                d={desk.path22}
                fill="none"
                stroke={PINK}
                stroke-opacity="0.55"
                stroke-width="2"
                stroke-dasharray="7 8"
              />
              <path
                d={desk.path54}
                fill="none"
                stroke={PINK}
                stroke-opacity="0.9"
                stroke-width="2"
                stroke-dasharray="7 8"
              />
              <path d={desk.historyPath} fill="none" stroke={PINK} stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
              {#each jobDots as dot, index (`dot-${index}`)}
                <circle cx={dot.x} cy={dot.y} r="2.2" fill={PINK} opacity={dot.opacity} />
              {/each}
            </g>
            <circle cx="36" cy={desk.y1960} r="4.5" fill={PINK} />
            <circle cx={desktopX(2025)} cy={desk.y2025} r="6.5" fill={PINK} />
            <circle cx={desktopX(2025)} cy={desk.y2025} r="12" fill="none" stroke={PINK} stroke-width="1.5" />
            {#each RATE_CALLOUTS as year (year)}
              {@const y = desk.yOf(gdp(year))}
              {#if y > desk.clipTop + 12}
                <text class="svg-rate" x={desktopX(year) + 8} y={y - 10}>{growthLabel(year)}</text>
              {/if}
            {/each}
            {#each Array.from({ length: YEAR_FUTURE_END - 1959 }, (_, index) => 1960 + index) as year (year)}
              <line
                x1={desktopX(year)}
                y1={desk.baseline}
                x2={desktopX(year)}
                y2={desk.baseline + (labelYears.has(year) ? 8 : 4)}
                stroke={labelYears.has(year) ? PINK : '#F4F0F6'}
                stroke-opacity={labelYears.has(year) ? 0.9 : 0.35}
              />
              {#if labelYears.has(year)}
                <text
                  class="svg-year"
                  class:is-mark={year === 1997 || year === 2025 || year === 2037 || year === 2056}
                  x={desktopX(year)}
                  y={desk.baseline + 22}
                >{year}</text>
              {/if}
            {/each}
          </svg>

          {#each MEASURES as measure (measure.id)}
            <div
              class="measure"
              style:left="{desktopX(measure.from)}px"
              style:width="{desktopX(measure.to) - desktopX(measure.from)}px"
              style:top="{desk.baseline + (measure.row === 1 ? 30 : 52)}px"
            >
              <span style:background={measure.from >= 2025 ? FUTURE_BG : '#0A0A0A'}>{measure.desktop}</span>
            </div>
          {/each}

          {#each DOUBLING_FLAGS as flag (flag.id)}
            <div class="flag flag-x2" style:left="{desktopX(flag.year) - 8}px" style:top="{desk.yOf(gdp(flag.year)) - 52}px">
              <span class="flag-mark">×2</span>
              <span class="t-micro">คำนวณโดย KHLi</span>
            </div>
          {/each}

          <div class="flag flag-oecd" style:left="{desktopX(2028)}px" style:top="108px">
            <span class="flag-mark">OECD</span>
            <span class="t-micro">2028 · เป้าหมาย</span>
          </div>
          <div class="flag flag-big" style:left="{desktopX(2037)}px" style:top="92px">
            <span class="flag-mark">2037</span>
            <span class="t-micro">เป้าหมาย · ทาง 5.4%</span>
          </div>
          <div class="flag flag-late" style:left="{desktopX(2056)}px" style:top="168px">
            <span class="flag-mark">2056</span>
            <span class="t-micro">คาดการณ์ · ทาง 2.2%</span>
          </div>
          {#if tryFlag}
            <div class="flag flag-try" style:left="{tryFlag.x}px" style:top="250px">
              <span class="flag-mark">ลองเอง · {tryFlag.year}</span>
              <span class="t-micro">คำนวณโดย KHLi</span>
            </div>
          {/if}

          {#each PINS as pin (pin.id)}
            {@const year = Math.min(YEAR_HISTORY_END, Math.max(1960, Math.round(pin.year)))}
            {@const anchor = desk.yOf(gdp(year))}
            {@const below = anchor < 168}
            <div
              class="pin"
              style:left="{desktopX(pin.year)}px"
              style:top="{below ? anchor + 16 + (pin.stack ?? 0) * 22 : anchor - 20 - (pin.stack ?? 0) * 22}px"
            >
              <span>{pin.label}</span>
            </div>
          {/each}

          {#each STATIONS as station (station.id)}
            <div
              class="station"
              style:left="{station.x}px"
              style:top="{cardTop(station)}px"
              style:width="{(station.width ?? 300)}px"
            >
              {@render stationView(station, 'desktop')}
            </div>
          {/each}
        </div>

        <div class="hud">
          <div class="hud-top">
            <div class="hud-left">
              <a class="back t-micro" href="/stories">(← ดู Stories ทั้งหมด)</a>
              <span class="draft t-micro">ร่าง · ยังไม่เผยแพร่</span>
              <span class="scale t-micro">
                {#if readYear !== null && readYear >= 2026}
                  เส้นนี้ยังเป็น GDP ราคาคงที่ ไม่ใช่เส้นรายได้สูง
                {:else}
                  1 พิกเซล = 12 ดอลลาร์ · คงที่ปี 2015
                {/if}
              </span>
            </div>
            <div class="hud-cues">
              {#if koreaCue}
                <p class="cue t-micro">เกาหลีใต้ ปี {koreaCue.year} · {koreaCue.label} ดอลลาร์ ↑</p>
              {/if}
              {#each futureCues as cue (cue.id)}
                <p class="cue t-micro">{cue.label} ↑</p>
              {/each}
            </div>
            <p class="counter t-micro tnum">{counter}</p>
          </div>
          <div class="axis" aria-hidden="true">
            {#each axisTicks as tick (tick.usd)}
              <span class="t-micro tnum" style:top="{tick.y}px">{tick.usd.toLocaleString('en-US')}</span>
            {/each}
          </div>
            <nav class="jumps" aria-label="ข้ามไปยังช่วงเวลา">
            {#each JUMPS as jump (jump.id)}
              <button type="button" class="t-micro" onclick={() => scrollToYear(jump.year, motionStore.on && !osReduce ? 'smooth' : 'auto')}>
                {jump.label}
              </button>
            {/each}
          </nav>
        </div>
      </div>
    </div>
  </div>

  <div class="m-track mobile-only" style:height="{MOBILE_WORLD}px" bind:this={mobileEl}>
    <svg
      class="m-svg"
      width={mobileW}
      height={MOBILE_WORLD}
      role="img"
      aria-labelledby="growth-title-m growth-desc-m"
    >
      <title id="growth-title-m">เส้น GDP ต่อหัวของไทย เลื่อนลงตามเวลา</title>
      <desc id="growth-desc-m">
        บนมือถือเวลาคือแกนตั้ง 240 พิกเซลต่อปี เส้นของไทยอยู่ทางซ้าย เกาหลีใต้ถูกตัดที่ขอบกรอบ
      </desc>
      <rect x="0" y="0" width={mobileW} height={MOBILE_WORLD} fill="#0A0A0A" />
      <rect
        x="0"
        y={mobileYFromX(desktopX(2026))}
        width={mobileW}
        height={MOBILE_WORLD - mobileYFromX(desktopX(2026))}
        fill={FUTURE_BG}
      />
      <clipPath id="growth-clip-m">
        <rect x="0" y="0" width={mobilePlot.clipX} height={MOBILE_WORLD} />
      </clipPath>
      <g clip-path="url(#growth-clip-m)">
        <path d={mobilePlot.koreaPath} fill="none" stroke="#F4F0F6" stroke-opacity="0.28" stroke-width="1.25" />
        <path d={mobilePlot.path29} fill="none" stroke={PINK} stroke-opacity="0.28" stroke-width="7" stroke-dasharray="1 9" />
        <path d={mobilePlot.path22} fill="none" stroke={PINK} stroke-opacity="0.55" stroke-width="2" stroke-dasharray="6 7" />
        <path d={mobilePlot.path54} fill="none" stroke={PINK} stroke-opacity="0.9" stroke-width="2" stroke-dasharray="6 7" />
        <path d={mobilePlot.historyPath} fill="none" stroke={PINK} stroke-width="2.2" />
      </g>
      <circle cx={mobilePlot.x1960} cy={mobilePlot.y1960} r="4" fill={PINK} />
      <circle cx={mobilePlot.x2025} cy={mobilePlot.y2025} r="6" fill={PINK} />
      {#each RATE_CALLOUTS as year (year)}
        <text class="svg-rate" x={mobilePlot.xOfUsd(gdp(year)) + 8} y={mobileYFromX(desktopX(year)) - 8}>
          {growthLabel(year)}
        </text>
      {/each}
    </svg>

    {#each MEASURES as measure (measure.id)}
      <div
        class="m-measure"
        style:top="{mobileYFromX(desktopX(measure.from))}px"
        style:height="{mobileYFromX(desktopX(measure.to)) - mobileYFromX(desktopX(measure.from))}px"
      >
        <span>{measure.mobile}</span>
      </div>
    {/each}

    <div class="m-flag" style:top="{mobileYFromX(desktopX(1976))}px">×2 · 1976</div>
    <div class="m-flag" style:top="{mobileYFromX(desktopX(1989))}px">×2 · 1989</div>
    <div class="m-flag" style:top="{mobileYFromX(desktopX(2015))}px">×2 · 2015</div>
    <div class="m-flag is-grey" style:top="{mobileYFromX(desktopX(2028))}px">OECD · 2028</div>
    <div class="m-flag is-big" style:top="{mobileYFromX(desktopX(2037))}px">2037 · เป้าหมาย</div>
    <div class="m-flag" style:top="{mobileYFromX(desktopX(2056))}px">2056 · ทาง 2.2%</div>
    {#if tryFlag}
      <div class="m-flag is-try" style:top="{mobileYFromX(tryFlag.x)}px">ลองเอง · {tryFlag.year}</div>
    {/if}

    {#each STATIONS as station (station.id)}
      <div
        class="m-station"
        class:is-full={station.kind === 'cover' || station.kind === 'rules' || station.kind === 'slider' || station.kind === 'close'}
        style:top="{mobileYFromX(station.x) + (station.mobileNudge ?? 0)}px"
      >
        {@render stationView(station, 'mobile')}
      </div>
    {/each}

    <div class="m-hud">
      <a class="back t-micro" href="/stories">(← ดู Stories ทั้งหมด)</a>
      <span class="draft t-micro">ร่าง</span>
      <nav class="jumps" aria-label="ข้ามไปยังช่วงเวลา">
        {#each JUMPS as jump (jump.id)}
          <button type="button" class="t-micro" onclick={() => scrollToYear(jump.year, 'auto')}>{jump.label}</button>
        {/each}
      </nav>
    </div>
  </div>

  <footer class="src-foot">
    <p class="t-micro">
      ที่มา: WDI NY.GDP.PCAP.KD ไทยและเกาหลีใต้ รุ่น 11 พ.ย. 2026 · NY.GDP.PCAP.KD.ZG · NY.GNP.PCAP.CD
      · รายงานธนาคารโลก 2026 · รายละเอียดและจุดที่ยังเติมไม่ครบอยู่ท้ายหน้า
    </p>
  </footer>
</section>

{#snippet stationView(station: Station, mode: 'desktop' | 'mobile')}
  <article class="card" data-station={station.id}>
    {#if station.kind === 'cover'}
      <h1 class="title">{station.lines[0]}</h1>
      <p class="lede">{station.lines[1]}</p>
      <p class="arrow">{mode === 'desktop' ? 'เลื่อนไปทางขวา →' : 'เลื่อนลง ↓'}</p>
    {:else if station.kind === 'rules'}
      <p class="kicker t-micro">กติกาการเดินทาง</p>
      <p class="line">
        {mode === 'desktop'
          ? 'ทุก 300 พิกเซลที่คุณเลื่อน = 1 ปี เท่ากันหมด ไม่มีทางลัด'
          : 'ทุก 240 พิกเซลที่คุณเลื่อน = 1 ปี เท่ากันหมด ไม่มีทางลัด'}
      </p>
      <p class="line">{station.lines[1]}</p>
      <div class="samples" aria-hidden="true">
        <span><i class="swatch solid"></i>เส้นทึบ</span>
        <span><i class="swatch dashed"></i>เส้นประ</span>
        <span><i class="swatch flag"></i>ธง</span>
      </div>
      {#if mode === 'desktop'}
        <p class="note">ความสูงของเส้น 1 พิกเซล = 12 ดอลลาร์ ราคาคงที่ปี 2015</p>
      {:else}
        <p class="mark t-micro">
          เติมภายหลัง · แกนเวลาเป็น 240 พิกเซลต่อปี ส่วนแกนมูลค่าย่อให้เส้นของไทยพอดีความกว้างจอ
        </p>
      {/if}
      <p class="note">ลูกศรซ้าย–ขวาเลื่อนทีละปี แป้นเว้นวรรคเลื่อนหน้าตามปกติ</p>
    {:else}
      {#if station.id === 's22'}
        <p class="banner">{station.kicker}</p>
      {:else if station.kicker}
        <p class="kicker t-micro">{station.kicker}</p>
      {/if}
      {#if station.tag}
        <p class="tag t-micro">{station.tag}</p>
      {/if}
      {#each station.lines as line, index (`${station.id}-${index}`)}
        <p class="line">{line}</p>
      {/each}
      {#if station.kind === 'postcard'}
        <div class="postcard">
          {#each POSTCARD as cell (cell.label)}
            <div>
              <p class="t-micro">{cell.label}</p>
              <p class="cell">{cell.value}</p>
            </div>
          {/each}
        </div>
        <p class="note">GNI ต่อเส้นรายได้สูง 22%</p>
      {/if}
      {#if station.kind === 'here'}
        <div class="counters">
          <p><span class="t-micro">GDP ต่อหัว</span><strong class="tnum">{formatUsd(round1(GDP_2025), 1)}</strong></p>
          <p><span class="t-micro">GNI ต่อหัว</span><strong class="tnum">{GNI_2025_ATLAS.toLocaleString('en-US')}</strong></p>
          <p><span class="t-micro">เส้นรายได้สูง</span><strong class="tnum">{HIGH_INCOME_FY27.toLocaleString('en-US')}</strong></p>
        </div>
      {/if}
      {#if station.kind === 'fork'}
        <div class="fork" aria-hidden="true">
          <p><i style:width="92%"></i>5.4% · 12 ปี</p>
          <p><i class="dim" style:width="54%"></i>2.9% · ช่วง 2026–2037</p>
          <p><i class="dim" style:width="38%"></i>2.2% · 31 ปี</p>
        </div>
      {/if}
      {#if station.kind === 'close'}
        <figure class="map">
          <svg viewBox="0 0 {minimap.width} {minimap.height}" role="img" aria-label="แผนที่ย่อของเส้นที่เกิดแล้ว">
            <path d={minimap.path} fill="none" stroke={PINK} stroke-width="1.6" />
            {#each minimap.marks as mark (mark.year)}
              <circle cx={mark.x} cy={mark.y} r="2.4" fill={PINK} />
            {/each}
          </svg>
          <figcaption class="note">แผนที่ย่อของเส้นที่เกิดแล้ว ปี 1960–2025 ธงเท่าตัวสามธงกับจุดคุณอยู่ที่นี่</figcaption>
        </figure>
        <ul class="uncertain">
          <li>ฉากทัศน์ไม่ใช่พยากรณ์</li>
          <li>เส้นรายได้สูงขยับทุกปีตามเงินเฟ้อและค่าเงิน</li>
          <li>ข้อมูล GDP ถูกปรับย้อนหลังได้</li>
        </ul>
      {/if}
      {#if station.kind === 'slider'}
        <div class="slider">
          <label class="t-micro" for={mode === 'desktop' ? 'growth-rate-d' : 'growth-rate-m'}>
            ถ้าโตปีละ {rate.toFixed(1)}%
          </label>
          <input
            id={mode === 'desktop' ? 'growth-rate-d' : 'growth-rate-m'}
            type="range"
            min="0.5"
            max="8"
            step="0.1"
            bind:value={ratePct}
            aria-valuemin={0.5}
            aria-valuemax={8}
            aria-valuenow={rate}
            aria-valuetext={`โตปีละ ${rate.toFixed(1)} เปอร์เซ็นต์`}
          />
          <div class="shortcuts">
            {#each [
              { id: 'boom', label: 'ยุคบูม', rate: 7.57 },
              { id: 'post', label: 'หลังวิกฤต', rate: 3.86 },
              { id: 'slow', label: 'ทศวรรษ 2010', rate: 3.13 },
              { id: 'covid', label: 'หลังโควิด', rate: 2.2 },
              { id: 'vision', label: 'ฉากทัศน์ 5.4%', rate: 5.4 }
            ] as shortcut (shortcut.id)}
              <button
                type="button"
                class="t-micro"
                aria-pressed={Math.abs(rate - shortcut.rate) < 0.051 ? 'true' : 'false'}
                onclick={() => setRate(shortcut.rate)}
              >
                {shortcut.label}
              </button>
            {/each}
          </div>
          {#if sliderN !== null && sliderYearLabel !== null}
            <p class="result tnum">
              n = {sliderN.toFixed(1)} ปี · คำนวณโดย KHLi ได้ราวปี {sliderYearLabel}
            </p>
            <p class="note">ธนาคารโลก: ทาง 5.4% ถึงปี 2037 · ทาง 2.2% ถึงปี 2056</p>
            {#if showBankPair}
              <p class="note">ที่ 2.2% สูตรนี้ได้ราวปี {sliderYearLabel} วางคู่กับปี 2056 ของธนาคารโลก ไม่ได้ใช้แทน</p>
            {/if}
          {/if}
          <p class="formula t-micro">n = ln(14,375 ÷ 7,690) ÷ ln(1 + g)</p>
          <p class="note">ภาพประกอบ ไม่ใช่พยากรณ์ สมมติว่าเส้นรายได้สูงคงที่ในรูปมูลค่าจริง และไม่มีผลค่าเงิน</p>
        </div>
      {/if}
      {#if station.compare}
        <div class="compare">
          {#each station.compare as bar (bar.label)}
            <div>
              <span class="t-micro">{bar.label}</span>
              <i style:width="{(bar.weight / 31) * 100}%"></i>
              <span class="t-micro tnum">{mode === 'desktop' ? bar.desktop : bar.mobile}</span>
            </div>
          {/each}
        </div>
      {/if}
      {#each station.notes ?? [] as note, index (`note-${station.id}-${index}`)}
        <p class="note">{note}</p>
      {/each}
      {#if station.placeholder}
        <p class="mark t-micro">
          {station.placeholder.mark === 'เติม' ? 'เติมภายหลัง' : 'ยังไม่ยืนยัน'} · {station.placeholder.text}
        </p>
      {/if}
    {/if}
  </article>
{/snippet}

<style>
  .growth {
    background: #0a0a0a;
    color: #f4f0f6;
  }

  .desktop-only {
    display: block;
  }

  .mobile-only {
    display: none;
  }

  .h-sticky {
    position: sticky;
    overflow: hidden;
    background: #0a0a0a;
  }

  .h-frame,
  .h-world,
  .m-track {
    position: relative;
  }

  .h-frame {
    height: 100%;
  }

  .h-world {
    height: 100%;
    will-change: transform;
  }

  .plot {
    display: block;
  }

  .svg-rate,
  .svg-year {
    font-family: inherit;
    font-size: 12px;
    fill: rgba(244, 240, 246, 0.72);
  }

  .svg-rate,
  .svg-year.is-mark {
    fill: #f3acf0;
  }

  .station,
  .flag,
  .pin,
  .measure,
  .m-station,
  .m-flag,
  .m-measure {
    position: absolute;
  }

  .card {
    max-width: 100%;
  }

  .title {
    margin: 0;
    font-size: clamp(1.7rem, 2.4vw, 2.6rem);
    font-weight: 600;
    line-height: 1.35;
    letter-spacing: -0.015em;
    max-width: 14ch;
  }

  .lede,
  .line,
  .arrow {
    margin: 10px 0 0;
    font-size: 1.02rem;
    line-height: 1.55;
    max-width: 38ch;
  }

  .arrow,
  .kicker,
  .tag,
  .banner {
    color: #f3acf0;
  }

  .banner {
    margin: 0 0 8px;
    font-size: clamp(1.35rem, 2vw, 1.8rem);
    font-weight: 600;
    line-height: 1.35;
  }

  .kicker,
  .tag {
    margin: 0 0 6px;
  }

  .note,
  .formula {
    margin: 8px 0 0;
    color: rgba(244, 240, 246, 0.72);
    font-size: 0.82rem;
    line-height: 1.45;
  }

  .mark {
    margin: 8px 0 0;
    display: inline-block;
    border: 1px dashed rgba(243, 172, 240, 0.85);
    color: #f3acf0;
    padding: 2px 6px;
  }

  .samples,
  .shortcuts,
  .counters,
  .postcard,
  .jumps {
    display: flex;
    flex-wrap: wrap;
    gap: 8px 12px;
  }

  .samples {
    margin-top: 12px;
    color: rgba(244, 240, 246, 0.8);
    font-size: 0.82rem;
  }

  .swatch {
    display: inline-block;
    width: 28px;
    height: 0;
    border-top: 2px solid #f3acf0;
    margin-right: 6px;
    vertical-align: middle;
  }

  .swatch.dashed {
    border-top-style: dashed;
    opacity: 0.7;
  }

  .swatch.flag {
    width: 10px;
    height: 10px;
    border: 0;
    border-left: 2px solid #f3acf0;
    background: #f3acf0;
  }

  .postcard,
  .counters {
    margin-top: 12px;
  }

  .postcard {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 8px;
  }

  .postcard div,
  .counters p {
    margin: 0;
    border-top: 1px solid rgba(243, 172, 240, 0.4);
    padding-top: 4px;
  }

  .cell,
  .counters strong,
  .result {
    color: #f3acf0;
    font-weight: 600;
  }

  .compare {
    margin-top: 10px;
    display: grid;
    gap: 6px;
  }

  .compare div {
    display: grid;
    grid-template-columns: 72px 1fr;
    gap: 2px 8px;
    align-items: center;
  }

  .compare i,
  .fork i {
    display: block;
    height: 3px;
    background: #f3acf0;
  }

  .compare i {
    grid-column: 2;
  }

  .fork {
    margin-top: 12px;
    display: grid;
    gap: 6px;
  }

  .fork p {
    margin: 0;
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
    align-items: center;
    font-size: 0.82rem;
  }

  .fork .dim {
    opacity: 0.45;
  }

  .map {
    margin: 12px 0 0;
  }

  .map svg {
    width: 100%;
    height: auto;
    display: block;
  }

  .uncertain {
    margin: 10px 0 0;
    padding: 0;
  }

  .uncertain li {
    margin-top: 4px;
    color: rgba(244, 240, 246, 0.78);
    font-size: 0.9rem;
  }

  .slider {
    margin-top: 8px;
  }

  .slider input {
    width: 100%;
    margin-top: 8px;
    accent-color: #f3acf0;
  }

  .shortcuts {
    margin-top: 8px;
  }

  .shortcuts button,
  .jumps button {
    border: 1px solid rgba(243, 172, 240, 0.55);
    color: #f4f0f6;
    padding: 4px 8px;
    min-height: 32px;
  }

  .shortcuts button[aria-pressed='true'] {
    background: #f3acf0;
    color: #0a0a0a;
  }

  .flag {
    z-index: 2;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 4px 8px 6px;
    border-left: 2px solid currentColor;
    background: rgba(10, 10, 10, 0.82);
    color: #f3acf0;
    max-width: 160px;
  }

  .flag-oecd {
    color: #bdbdbd;
  }

  .flag-big .flag-mark,
  .flag-mark {
    font-weight: 650;
    letter-spacing: 0;
  }

  .flag-big {
    font-size: 1.35rem;
  }

  .pin {
    z-index: 2;
    transform: translateX(8px);
    color: #f3acf0;
    font-size: 0.78rem;
    white-space: nowrap;
  }

  .pin::before {
    content: '';
    display: inline-block;
    width: 6px;
    height: 6px;
    margin-right: 6px;
    border: 1.5px solid #f3acf0;
    border-radius: 50%;
  }

  .measure {
    z-index: 2;
    border-top: 1px solid rgba(243, 172, 240, 0.9);
    text-align: center;
    pointer-events: none;
  }

  .measure span {
    position: relative;
    top: 3px;
    padding: 0 6px;
    color: #f3acf0;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }

  .hud {
    position: absolute;
    inset: 0;
    pointer-events: none;
    z-index: 4;
  }

  .hud-top,
  .jumps,
  .back,
  .m-hud {
    pointer-events: auto;
  }

  .hud-top {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 10px 16px 0;
    align-items: flex-start;
  }

  .hud-left,
  .hud-cues {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
  }

  .back {
    color: #f3acf0;
  }

  .draft {
    border: 1px dashed #f3acf0;
    color: #f3acf0;
    padding: 2px 6px;
  }

  .cue,
  .counter {
    margin: 0;
    color: #f3acf0;
  }

  .counter {
    text-align: right;
  }

  .axis span {
    position: absolute;
    left: 12px;
    transform: translateY(-50%);
    color: rgba(244, 240, 246, 0.55);
  }

  .scale {
    color: rgba(244, 240, 246, 0.62);
  }

  .jumps {
    position: absolute;
    left: 0;
    bottom: 0;
    width: max-content;
    max-width: calc(100% - 72px);
    padding: 8px 12px 10px;
    background: #0a0a0a;
    border-top: 1px solid rgba(243, 172, 240, 0.28);
  }

  .src-foot {
    padding: 18px 16px 28px;
    border-top: 1px solid rgba(243, 172, 240, 0.35);
  }

  .m-svg {
    display: block;
  }

  .m-station {
    left: 12px;
    right: 12px;
    padding-left: 42%;
    z-index: 1;
  }

  .m-station.is-full {
    padding-left: 0;
  }

  .m-station .card {
    background: #0a0a0a;
    padding: 6px 0 8px 8px;
  }

  .m-station.is-full .card {
    background: transparent;
    padding-left: 0;
  }

  .m-measure {
    left: 6px;
    width: 10px;
    border-left: 1px solid #f3acf0;
    z-index: 2;
  }

  .m-measure span {
    position: absolute;
    left: 12px;
    top: 8px;
    color: #f3acf0;
    font-size: 11px;
    white-space: nowrap;
    background: #0a0a0a;
  }

  .m-flag {
    left: 18px;
    z-index: 2;
    color: #f3acf0;
    font-size: 0.78rem;
    font-weight: 650;
    background: #0a0a0a;
    padding-right: 4px;
  }

  .m-flag.is-grey {
    color: #bdbdbd;
  }

  .m-hud {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 40;
    display: flex;
    flex-wrap: nowrap;
    gap: 8px;
    align-items: center;
    padding: 8px 10px;
    background: #0a0a0a;
    border-top: 1px solid rgba(243, 172, 240, 0.35);
    overflow-x: auto;
  }

  .m-hud .jumps {
    position: static;
    flex-wrap: nowrap;
    background: transparent;
    border-top: 0;
    padding: 0;
  }

  @media (prefers-reduced-motion: no-preference) {
    .h-frame.is-shaking {
      animation: crisis-shake 0.42s linear infinite;
    }
  }

  @keyframes crisis-shake {
    0%,
    100% {
      transform: translateX(0);
    }
    25% {
      transform: translateX(-1px);
    }
    75% {
      transform: translateX(1px);
    }
  }

  @media (max-width: 767px) {
    .desktop-only {
      display: none;
    }

    .mobile-only {
      display: block;
    }

    .title {
      font-size: 1.7rem;
    }
  }
</style>
