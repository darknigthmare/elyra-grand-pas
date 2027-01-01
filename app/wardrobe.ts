import type { GameSave } from "./gameEngine";

export const slots = ["jacket", "scarf", "hair", "hat"] as const;
export type Garment = (typeof slots)[number];
export type Wardrobe = Record<Garment, number>;
type Swatch = { name: string; color: string; steps: number };

// Indices are stored in V2 saves. The first item keeps the original walk cycle.
export const collection: Record<Garment, Swatch[]> = {
  jacket: [
    { name: "Sous-bois", color: "#309e8b", steps: 0 },
    { name: "Azuré", color: "#559dfa", steps: 0 },
    { name: "Grenat", color: "#db475f", steps: 0 },
    { name: "Miel", color: "#ffb139", steps: 750 },
    { name: "Orchidée", color: "#a679e7", steps: 6000 },
    { name: "Givre", color: "#d0fff8", steps: 14400 },
  ],
  scarf: [
    { name: "Coquelicot", color: "#f44b24", steps: 0 },
    { name: "Citron", color: "#ffe04d", steps: 0 },
    { name: "Jade", color: "#49f3af", steps: 0 },
    { name: "Aurore", color: "#ef7dd1", steps: 1500 },
    { name: "Ionique", color: "#53edff", steps: 9600 },
    { name: "Comète", color: "#fff4df", steps: 19600 },
  ],
  hair: [
    { name: "Châtain", color: "#783f26", steps: 0 },
    { name: "Jais", color: "#414267", steps: 0 },
    { name: "Cuivre", color: "#fa6f2a", steps: 0 },
    { name: "Blé", color: "#ffcb61", steps: 0 },
    { name: "Argent", color: "#e4f2ff", steps: 0 },
    { name: "Lavande", color: "#c4a0ff", steps: 0 },
  ],
  hat: [
    { name: "Tête nue", color: "#a3b6c1", steps: 0 },
    { name: "Bandeau", color: "#ffc766", steps: 0 },
    { name: "Béret", color: "#ce586c", steps: 300 },
    { name: "Sylvestre", color: "#59cb91", steps: 2400 },
    { name: "Visière", color: "#53d9ff", steps: 10200 },
    { name: "Astre", color: "#ffe182", steps: 25600 },
  ],
};
export const original: Wardrobe = { jacket: 0, scarf: 0, hair: 0, hat: 0 };
export const outfitKey = (look: Wardrobe) => slots.map((slot) => look[slot]).join("-");

export function normalizeWardrobe(raw: unknown, totalSteps: number): Wardrobe {
  const clean = { ...original };
  if (!raw || typeof raw !== "object") return clean;
  for (const slot of slots) {
    const index = (raw as Partial<Wardrobe>)[slot];
    if (
      typeof index === "number" &&
      Number.isSafeInteger(index) &&
      collection[slot][index]?.steps <= totalSteps
    )
      clean[slot] = index;
  }
  return clean;
}

export function dress(save: GameSave, look: Wardrobe): GameSave {
  const wardrobe = normalizeWardrobe(look, save.totalSteps);
  if (
    slots.some((slot) => wardrobe[slot] !== look[slot]) ||
    slots.every((slot) => save.wardrobe[slot] === wardrobe[slot])
  )
    return save;
  return { ...save, wardrobe };
}
