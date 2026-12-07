export const BUDGETS: { initialGzip: number; lazyChunkGzip: number; manifestGzip: number };
export interface Row {
  file: string;
  raw: number;
  gzip: number;
  initial: boolean;
}
export function staticImports(code: string): string[];
export function dynamicImports(code: string): string[];
export function artSignatures(root: string): { family: string; hook: string }[];
export function analysePage(
  outDir: string,
  htmlFile: string,
  root: string,
): {
  rows: Row[];
  initialGzip: number;
  largestLazy: Row | undefined;
  artSignatures: number;
  artFound: number;
  artInInitial: { family: string; hook: string }[];
};
export function artPlacement(outDir: string): {
  bootChunks: string[];
  artInBoot: string[];
  artLazy: string[];
  manifestInBoot: boolean;
  areas: Record<string, number>;
};
export function kb(n: number): string;
