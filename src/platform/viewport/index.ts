/** The page's viewport service; `getViewport()` creates it on first use. */
import { browserViewportHost, WindowViewport } from './service';

export * from './compute';
export { browserViewportHost, type ViewportHost, WindowViewport } from './service';

let shared: WindowViewport | undefined;

export function getViewport(): WindowViewport {
  shared ??= new WindowViewport(browserViewportHost());
  return shared;
}
