import { v4 as uuidv4 } from 'uuid';

/**
 * Generates a unique registration code as a UUID v4 string.
 * PBT target: invariant — always matches UUID v4 format.
 */
export function generateRegistrationCode(): string {
  return uuidv4();
}

/**
 * Validates that a string is a valid UUID v4 registration code.
 * PBT target: round-trip — parse(generate()) always returns true.
 */
export function isValidRegistrationCode(code: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(code);
}
