/**
 * The contract between the overworld scene and its systems: the scene builds a `WorldHost`
 * and hands it to a factory; the systems answer through `WorldSystemsHook`.
 */

import type { Direction } from '../../../contracts/area';
import type { AreaId } from '../../../contracts/ids';
import type { CompiledArea, CompiledGate, StepBlock } from '../../../engine/world/format';
import type { WorldHost } from './WorldSystems';

export interface WorldSystemsHook {
  busy(): boolean;
  onStepEnd(e: { areaId: AreaId; x: number; y: number; distance: number }): void;
  onAreaChange(e: { from: AreaId; to: AreaId }): void;
  onBlocked(e: { reason: StepBlock | 'gate-closed' | 'board'; gate?: CompiledGate; dir?: Direction }): void;
  interact(): void;
  gateOpen(gate: CompiledGate, area: CompiledArea): boolean;
  dispose(): void;
}

export type WorldSystemsFactory = (host: WorldHost) => WorldSystemsHook | Promise<WorldSystemsHook>;
