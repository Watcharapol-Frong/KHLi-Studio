import type { Topic } from '$lib/data/site';

export type WeaveType = Topic['weaveType'];
export type WeaveFn = (x: number, y: number, phase: number) => number;

export const WEAVES: Record<WeaveType, WeaveFn> = {
  plus: (x, y, phase) => {
    const px = (x + phase) % 6;
    const py = (y + phase) % 6;
    const inA = (px === 1 && py <= 2) || (py === 1 && px <= 2);
    const inB = (px === 4 && py >= 3) || (py === 4 && px >= 3);
    return inA || inB ? 1 : 0;
  },
  cross: (x, y, phase) => {
    const px = (x + phase) % 4;
    const py = (y + phase) % 4;
    return px === 1 || py === 1 ? 1 : 0;
  },
  tartan: (x, y, phase) => {
    const px = (x + phase) % 4;
    const py = (y + phase) % 4;
    return (px < 2) !== (py < 2) || (px === 1 && py === 1) ? 1 : 0;
  },
  basket: (x, y, phase) => {
    const px = (x + phase) % 4;
    const py = (y + phase) % 4;
    const block = (Math.floor((x + phase) / 4) + Math.floor((y + phase) / 4)) % 2 === 0;
    return block ? (py % 2 === 0 ? 1 : 0) : px % 2 === 0 ? 1 : 0;
  }
};

export function buildWeaveSvg(
  weaveType: WeaveType,
  colA: string,
  colB: string,
  phase: number,
  cols = 20,
  rows = 18
): string {
  const weave = WEAVES[weaveType];
  const cell = 4;
  let out = `<rect x="0" y="0" width="${cols * cell}" height="${rows * cell}" fill="${colA}"/>`;
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      if (weave(x, y, phase) === 1) {
        out += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="${colB}"/>`;
      }
    }
  }
  return out;
}
