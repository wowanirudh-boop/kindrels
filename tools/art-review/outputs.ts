/** Maps a review command to the files it writes (HTML, and whether to screenshot it). */
import { catalogSheets } from './catalog';
import { packet, sheets } from './packet';
import { lintReport, preview } from './pages';
import { pilotBSheets } from './pilotb';
import { finalTsv, stageSheet, stageTsv } from './stage-report';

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
  if (page === 'stages') return [{ name: 'stages', html: stageTsv(), png: false, text: true }];
  if (page === 'finals') return [{ name: 'finals', html: finalTsv(), png: false, text: true }];
  if (page === 'stage-sheet')
    return [{ name: `stages-${arg.split(',')[0]}`, html: stageSheet(arg), png: true, width: 1100 }];
  if (page === 'packet')
    return [
      { name: 'review', html: packet(), png: false },
      ...sheets().map((s) => ({ ...s, png: true, width: 1100 })),
    ];
  if (page === 'catalog') return catalogSheets().map((s) => ({ ...s, png: true, width: 1100 }));
  if (page === 'pilot-b') return pilotBSheets().map((s) => ({ ...s, png: true, width: s.width ?? 1100 }));
  throw new Error(`unknown page ${page}`);
}
