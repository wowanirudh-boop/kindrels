/**
 * WebGL context options for the game canvas (track PERFBAL).
 *
 * `antialiasGL: false` turns off the canvas's multisampling. The overworld is pixel art drawn
 * from nearest-filtered textures, so multisampling only smooths the edges of plain shapes, but
 * every frame paid for it: on a software renderer (and on low-end phone GPUs) the 4× sample
 * buffer and its resolve took about 5 ms of a 16.7 ms frame. Profiled on the 120 × 120 world
 * fixture at 960 × 540: GPU work 13–15 ms → about 8.3 ms per frame, 55–57 → 59.7 fps.
 * Texture filtering (`antialias`) is unchanged, so creature art still scales smoothly.
 */
export const RENDER_OPTIONS = {
  antialiasGL: false,
} as const;
