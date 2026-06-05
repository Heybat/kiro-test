/**
 * Calculates remaining seats for an event.
 * PBT target: invariant — result is always >= 0 for valid inputs.
 */
export function calculateRemainingSeats(seatLimit: number, confirmedCount: number): number {
  return Math.max(0, seatLimit - confirmedCount);
}

export function isFullyBooked(seatLimit: number, confirmedCount: number): boolean {
  return confirmedCount >= seatLimit;
}
