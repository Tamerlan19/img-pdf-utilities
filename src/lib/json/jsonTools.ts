export type JsonValidationResult =
  | {
      valid: true;
      value: unknown;
    }
  | {
      valid: false;
      message: string;
      position?: number;
      line?: number;
      column?: number;
    };

function getLocation(input: string, position: number) {
  const before = input.slice(0, position);
  const lines = before.split(/\r?\n/);
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

export function validateJson(input: string): JsonValidationResult {
  try {
    return {
      valid: true,
      value: JSON.parse(input),
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Invalid JSON.';
    const match = message.match(/position\s+(\d+)/i);
    const position = match ? Number(match[1]) : undefined;
    const location = typeof position === 'number' ? getLocation(input, position) : undefined;

    return {
      valid: false,
      message,
      position,
      line: location?.line,
      column: location?.column,
    };
  }
}

export function formatJson(input: string): string {
  return JSON.stringify(JSON.parse(input), null, 2);
}

export function minifyJson(input: string): string {
  return JSON.stringify(JSON.parse(input));
}

