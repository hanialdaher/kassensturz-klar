import { describe, expect, it } from "vitest";
import {
  balanceSummary,
  billSummary,
  goalValue,
  parseAmount,
  planSummary,
  wishSum,
  type Bill,
} from "@/lib/finance";

const bill = (amount: number, type: Bill["type"], done: boolean): Bill => ({
  id: String(amount),
  name: "x",
  frequency: "Monatlich",
  amount,
  type,
  done,
});

describe("finance rules", () => {
  it("counts only active bills in Summe, Nötige and Unnötige", () => {
    const s = billSummary([
      bill(650, "noetig", false),
      bill(20, "noetig", true),
      bill(14, "unnoetig", false),
      bill(45, "unnoetig", true),
    ]);
    expect(s).toEqual({ total: 664, needed: 650, unneeded: 14 });
  });

  it("Eigenkapital is Vermögenswerte minus Verbindlichkeit, with groups summing their sub-items", () => {
    const s = balanceSummary({
      updatedAt: null,
      assets: [
        { id: "a", name: "Giro", amount: 1200 },
        { id: "b", name: "Spar", amount: 3500 },
      ],
      liabilities: [
        {
          id: "p",
          name: "Paypal Schulden",
          amount: 999,
          children: [
            { id: "c1", name: "A", amount: 120 },
            { id: "c2", name: "B", amount: 80 },
          ],
        },
        { id: "k", name: "Kredit", amount: 900, children: [] },
      ],
    });
    expect(s).toEqual({ assets: 4700, liabilities: 1100, equity: 3600 });
  });

  it("Saldo is Einnahmen minus Ausgaben", () => {
    const s = planSummary({
      income: [{ id: "i", name: "Gehalt", amount: 2100 }],
      expenses: [
        { id: "e1", name: "Fix", amount: 1100 },
        { id: "e2", name: "Essen", amount: 300 },
      ],
      goals: [],
    });
    expect(s.saldo).toBe(700);
  });

  it("a saving goal gets its percentage of the Saldo", () => {
    expect(goalValue(700, 50)).toBe(350);
    expect(goalValue(700, 33)).toBe(231);
    expect(goalValue(-200, 50)).toBe(0);
  });

  it("wish list sum ignores items without a price", () => {
    expect(
      wishSum([
        { id: "1", name: "a", price: 450, priority: 1 },
        { id: "2", name: "b", price: null, priority: 2 },
        { id: "3", name: "c", price: 40, priority: 3 },
      ]),
    ).toBe(490);
  });

  it("reads German number input", () => {
    expect(parseAmount("1.234,56")).toBe(1234.56);
    expect(parseAmount("12,5")).toBe(12.5);
    expect(parseAmount("12.5")).toBe(12.5);
    expect(parseAmount("")).toBeNull();
  });
});
