/// <reference lib="webworker" />
/** The AI Web Worker (trainers-competition draft §3.2: tier 4 runs off the main thread). */
import { AgentHost } from './host';
import type { ToWorker } from './protocol';

const host = new AgentHost((msg) => self.postMessage(msg));
self.onmessage = (e: MessageEvent<ToWorker>) => host.handle(e.data);
