export function springStep(
    x: number,
    v: number,
    target: number,
    dt: number,
    k = 170,
    c = 24
  ): [number, number] {
    const nv = v + ((target - x) * k - v * c) * dt;
    return [x + nv * dt, nv];
  }
  
  export function loopOffset(i: number, pos: number, n: number): number {
    return ((((i - pos) % n) + n + n / 2) % n) - n / 2;
  }
  
  export function cardPose(d: number, gap1: number, gap2: number) {
    const a = Math.abs(d);
    const s = d < 0 ? -1 : 1;
    const x = s * (gap1 * Math.min(a, 1) + gap2 * Math.max(a - 1, 0));
    const scale =
      1 - 0.14 * Math.min(a, 1) - 0.11 * Math.min(Math.max(a - 1, 0), 1.5);
    const rotate =
      s * (15 * Math.min(a, 1) + 5 * Math.min(Math.max(a - 1, 0), 1.5));
    const z = -a * 10;
    const opacity = a <= 2.05 ? 1 : Math.max(0, 1 - (a - 2.05) / 0.35);
    return { x, scale, rotate, z, opacity };
  }