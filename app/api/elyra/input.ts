import { Problem } from "./storage";
export type Form = Record<string, unknown>;
export const badRequest = "Données invalides.";
export function check(valid: unknown, status = 400, message = badRequest): asserts valid {
  if (!valid) throw new Problem(status, message);
}
export function code(input: unknown, length: number) {
  check(
    typeof input === "string" && input.length === length && /^[0-9A-F]+$/.test(input),
    400,
    "Vérifiez le code saisi.",
  );
  return input;
}
export function counter(input: unknown) {
  check(typeof input === "number" && Number.isSafeInteger(input) && input >= 0);
  return input;
}

export function nickname(input: unknown) {
  const name = typeof input === "string" ? input.trim().normalize("NFC") : "";
  check(
    /^[\p{L}\p{N}][\p{L}\p{M}\p{N} ’'_-]{0,17}$/u.test(name),
    400,
    "Utilisez un nom de 1 à 18 lettres ou chiffres.",
  );
  return name;
}
