import { describe, expect, it } from "vitest";
import { hasPermission } from "../middlewares/permissions";

describe("suppression conditionnelle d’un membre fournisseur", () => {
  it("autorise le Responsable traçabilité, mais pas le Comptable", () => {
    expect(hasPermission("responsable_tracabilite", "membres", "supprimer")).toBe(true);
    expect(hasPermission("comptable", "membres", "supprimer")).toBe(false);
  });
});
