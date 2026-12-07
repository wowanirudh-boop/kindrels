/** Hall eligibility (design document §3; contract `IsHallEligible`). */
import type { RegionId } from '../../../contracts/ids';
import type { HallEligibilitySubject, IsHallEligible } from '../../../contracts/trainer';

/**
 * True when the Kindrel was captured (or given) in the hall's region. The capture region is
 * permanent and per individual, so it survives evolution.
 */
export const isHallEligible: IsHallEligible = (k: HallEligibilitySubject, regionId: RegionId) =>
  k.capture.regionId === regionId;
