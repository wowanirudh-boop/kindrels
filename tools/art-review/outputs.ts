/** Maps a review command to the files it writes (HTML, and whether to screenshot it). */
import { lintReport, preview } from './pages';

export interface Output {
  name: string;
  html: string;
  png: boolean;
  width?: number;
  dpr?: number;
  /** Print the content to the console instead of rendering it. */
  text?: boolean;
}

export function outputs(page: string, arg: string): Output[] {
  if (page === 'preview') return [{ name: `preview-${arg}`, html: preview(arg), png: true }];
  if (page === 'lint') return [{ name: 'lint', html: lintReport(arg), png: false, text: true }];
  throw new Error(`unknown page ${page}`);
}
