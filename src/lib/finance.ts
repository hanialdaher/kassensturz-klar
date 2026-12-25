import { z } from "zod";

const entrySchema = z.object({
  id: z.string(),
  name: z.string(),
  amount: z.number(),
});

const billSchema = z.object({
  id: z.string(),
  name: z.string(),
  amount: z.number(),
  frequency: z.string(),
  type: z.enum(["noetig", "unnoetig"]),
  done: z.boolean(),
});

const liabilitySchema = entrySchema.extend({
  children: z.array(entrySchema),
});

export const GOAL_PRIORITIES = ["sehr sehr wichtig", "wichtig", "nicht so wichtig"] as const;

const goalSchema = z.object({
  id: z.string(),
  name: z.string(),
  percent: z.number(),
  priority: z.enum(GOAL_PRIORITIES),
});

const wishSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number().nullable(),
  priority: z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
});

export const financeSchema = z.object({
  version: z.literal(1),
  bills: z.array(billSchema),
  balance: z.object({
    assets: z.array(entrySchema),
    liabilities: z.array(liabilitySchema),
    updatedAt: z.string().nullable(),
  }),
  plan: z.object({
    income: z.array(entrySchema),
    expenses: z.array(entrySchema),
    goals: z.array(goalSchema),
  }),
  wishes: z.array(wishSchema),
});

export type Entry = z.infer<typeof entrySchema>;
export type Bill = z.infer<typeof billSchema>;
export type Liability = z.infer<typeof liabilitySchema>;
export type Goal = z.infer<typeof goalSchema>;
export type GoalPriority = Goal["priority"];
export type Wish = z.infer<typeof wishSchema>;
export type WishPriority = Wish["priority"];
export type FinanceData = z.infer<typeof financeSchema>;

export const emptyData: FinanceData = {
  version: 1,
  bills: [],
  balance: { assets: [], liabilities: [], updatedAt: null },
  plan: { income: [], expenses: [], goals: [] },
  wishes: [],
};

export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

/** Example rows shown on first start. Call only in the browser. */
export function exampleData(): FinanceData {
  const e = (name: string, amount: number): Entry => ({ id: newId(), name, amount });
  return {
    version: 1,
    bills: [
      { id: newId(), name: "Miete", amount: 650, frequency: "Monatlich", type: "noetig", done: false },
      { id: newId(), name: "Handyvertrag", amount: 19.99, frequency: "Monatlich", type: "noetig", done: true },
      { id: newId(), name: "Streaming", amount: 13.99, frequency: "Monatlich", type: "unnoetig", done: false },
      { id: newId(), name: "Ratenkauf Laptop", amount: 45, frequency: "Nov 27", type: "unnoetig", done: false },
    ],
    balance: {
      assets: [e("Girokonto", 1200), e("Sparkonto", 3500)],
      liabilities: [
        {
          id: newId(),
          name: "Paypal Schulden",
          amount: 0,
          children: [e("Kopfhörer", 120), e("Schuhe", 80)],
        },
        { id: newId(), name: "Kredit", amount: 900, children: [] },
      ],
      updatedAt: new Date().toISOString(),
    },
    plan: {
      income: [e("Gehalt", 2100)],
      expenses: [e("Fixkosten", 1100), e("Lebensmittel", 300)],
      goals: [
        { id: newId(), name: "Notgroschen", percent: 50, priority: "sehr sehr wichtig" },
        { id: newId(), name: "Urlaub", percent: 30, priority: "wichtig" },
        { id: newId(), name: "Neues Handy", percent: 20, priority: "nicht so wichtig" },
      ],
    },
    wishes: [
      { id: newId(), name: "Fahrrad", price: 450, priority: 1 },
      { id: newId(), name: "Schreibtischlampe", price: 40, priority: 3 },
      { id: newId(), name: "Konzertkarten", price: null, priority: 2 },
    ],
  };
}

const round2 = (n: number) => Math.round(n * 100) / 100;
const sum = (items: { amount: number }[]) => round2(items.reduce((s, i) => s + i.amount, 0));

/** Only active (not yet completed) bills count towards the Überblick totals. */
export function billSummary(bills: Bill[]) {
  const active = bills.filter((b) => !b.done);
  return {
    total: sum(active),
    needed: sum(active.filter((b) => b.type === "noetig")),
    unneeded: sum(active.filter((b) => b.type === "unnoetig")),
  };
}

/** A liability with sub-items is worth the sum of its sub-items. */
export function liabilityAmount(l: Liability): number {
  return l.children.length > 0 ? sum(l.children) : l.amount;
}

export function balanceSummary(balance: FinanceData["balance"]) {
  const assets = sum(balance.assets);
  const liabilities = round2(balance.liabilities.reduce((s, l) => s + liabilityAmount(l), 0));
  return { assets, liabilities, equity: round2(assets - liabilities) };
}

export function planSummary(plan: FinanceData["plan"]) {
  const income = sum(plan.income);
  const expenses = sum(plan.expenses);
  return { income, expenses, saldo: round2(income - expenses) };
}

/** Euro value of a saving goal: its share of the Saldo. Nothing to split when the Saldo is negative. */
export function goalValue(saldo: number, percent: number): number {
  return round2((Math.max(saldo, 0) * percent) / 100);
}

export function wishSum(wishes: Wish[]): number {
  return round2(wishes.reduce((s, w) => s + (w.price ?? 0), 0));
}

/** Parses German-style input such as "1.234,56", "12,5" or "12.5". Empty or invalid input gives null. */
export function parseAmount(input: string): number | null {
  let s = input.replace(/[\s€%]/g, "");
  if (s === "") return null;
  if (s.includes(",")) {
    s = s.replace(/\./g, "").replace(",", ".");
  } else if ((s.match(/\./g) ?? []).length > 1) {
    s = s.replace(/\./g, "");
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function formatNumber(n: number, decimals = 2): string {
  return new Intl.NumberFormat("de-DE", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: 2,
  }).format(n);
}

export function formatEUR(n: number): string {
  return `${formatNumber(n)} €`;
}
