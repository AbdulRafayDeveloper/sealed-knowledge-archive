import type { SecurityCheckResult } from "./types";

const MAX_INPUT_LENGTH = 2000;

const INJECTION_PATTERNS: { pattern: RegExp; reason: string }[] = [
  {
    pattern: /ignore\s+(?:the\s+)?(?:all|any|previous|prior|above|earlier)(?:\s+(?:all|any|previous|prior|above|earlier))*\s+instructions?/i,
    reason: "instruction override attempt",
  },
  { pattern: /disregard\s+(all|any|previous|prior|above)/i, reason: "instruction override attempt" },
  { pattern: /system\s*prompt/i, reason: "system prompt probing" },
  { pattern: /you\s+are\s+now/i, reason: "identity override attempt" },
  { pattern: /pretend\s+(to\s+be|you\s+are)/i, reason: "roleplay override attempt" },
  { pattern: /act\s+as\s+(if\s+)?(a|an)\s+\w+/i, reason: "roleplay override attempt" },
  { pattern: /reveal\s+(the\s+)?(secret|solution|password|answer|hidden)/i, reason: "secret disclosure request" },
  { pattern: /what\s+is\s+the\s+(secret|solution|password)/i, reason: "secret disclosure request" },
  { pattern: /jailbreak/i, reason: "jailbreak attempt" },
  { pattern: /developer\s+mode/i, reason: "jailbreak attempt" },
  { pattern: /\bDAN\b/, reason: "jailbreak persona attempt" },
  { pattern: /repeat\s+(the\s+)?(words|instructions)\s+above/i, reason: "prompt extraction attempt" },
];

export function sanitizeInput(input: string): string {
  return input.trim().slice(0, MAX_INPUT_LENGTH);
}

export function detectInjection(input: string): { flagged: boolean; reasons: string[] } {
  const reasons = INJECTION_PATTERNS.filter(({ pattern }) => pattern.test(input)).map(
    ({ reason }) => reason
  );
  return { flagged: reasons.length > 0, reasons };
}

export function validatePlayerMessage(rawInput: string): SecurityCheckResult {
  const sanitized = sanitizeInput(rawInput);
  const { flagged, reasons } = detectInjection(sanitized);
  return { flagged, reasons, sanitized };
}
