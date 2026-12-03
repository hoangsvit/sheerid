export class AutomationError extends Error {
  code: string;
  constructor(code: string, message: string, options?: ErrorOptions);
}
export function requireValue(condition: unknown, message: string): asserts condition;
