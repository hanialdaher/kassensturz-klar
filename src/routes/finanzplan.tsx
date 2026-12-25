import { createFileRoute } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import {
  GOAL_PRIORITIES,
  formatEUR,
  formatNumber,
  goalValue,
  newId,
  planSummary,
  type Entry,
  type FinanceData,
  type Goal,
  type GoalPriority,
} from "@/lib/finance";
import { AmountField, DeleteButton, EmptyRow, Section, TextField } from "@/components/finance/fields";
import { Page } from "@/components/finance/shell";
import { useFinance } from "@/components/finance/store";

export const Route = createFileRoute("/finanzplan")({
  head: () => ({
    meta: [
      { title: "Finanzplan – Finanzen" },
      { name: "description", content: "Einnahmen, geplante Ausgaben, Saldo und ein Sparplan mit prozentualer Aufteilung." },
      { property: "og:title", content: "Finanzplan – Finanzen" },
      { property: "og:description", content: "Einnahmen, geplante Ausgaben, Saldo und ein Sparplan mit prozentualer Aufteilung." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Finanzplan,
});

type Plan = FinanceData["plan"];
type ListKey = "income" | "expenses";

const priorityStyle: Record<GoalPriority, string> = {
  "sehr sehr wichtig": "bg-destructive text-destructive-foreground",
  wichtig: "bg-warn text-warn-foreground",
  "nicht so wichtig": "bg-secondary text-secondary-foreground",
};

function Finanzplan() {
  const { data, update, focusId, setFocusId } = useFinance();
  const { plan } = data;
  const summary = planSummary(plan);
  const percentTotal = plan.goals.reduce((s, g) => s + g.percent, 0);

  const change = (fn: (p: Plan) => Plan) => update((d) => ({ ...d, plan: fn(d.plan) }));

  const patchEntry = (key: ListKey, id: string, c: Partial<Entry>) =>
    change((p) => ({ ...p, [key]: p[key].map((e) => (e.id === id ? { ...e, ...c } : e)) }));

  const patchGoal = (id: string, c: Partial<Goal>) =>
    change((p) => ({ ...p, goals: p.goals.map((g) => (g.id === id ? { ...g, ...c } : g)) }));

  const list = (key: ListKey, title: string, total: number, addLabel: string, empty: string) => (
    <Section
      title={title}
      total={total}
      tone={key === "income" ? "success" : "danger"}
      addLabel={addLabel}
      onAdd={() => {
        const id = newId();
        setFocusId(id);
        change((p) => ({ ...p, [key]: [...p[key], { id, name: "", amount: 0 }] }));
      }}
    >
      {plan[key].length === 0 && <EmptyRow>{empty}</EmptyRow>}
      {plan[key].map((e) => (
        <div
          key={e.id}
          className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1 border-b border-border py-1.5 last:border-b-0"
        >
          <TextField
            value={e.name}
            onChange={(name) => patchEntry(key, e.id, { name })}
            placeholder="Bezeichnung"
            label="Bezeichnung"
            autoFocus={focusId === e.id}
          />
          <AmountField value={e.amount} onChange={(v) => patchEntry(key, e.id, { amount: v ?? 0 })} label="Betrag in Euro" />
          <DeleteButton
            label={`${e.name || "Eintrag"} löschen`}
            onClick={() => change((p) => ({ ...p, [key]: p[key].filter((x) => x.id !== e.id) }))}
          />
        </div>
      ))}
    </Section>
  );

  return (
    <Page title="Finanzplan">
      {list("income", "Einnahmen", summary.income, "Einnahme hinzufügen", "Noch keine Einnahmen.")}
      {list("expenses", "Ausgaben", summary.expenses, "Ausgabe hinzufügen", "Noch keine geplanten Ausgaben.")}

      <div className="mt-6 flex items-baseline justify-between rounded-xl bg-primary px-4 py-3 text-primary-foreground">
        <span className="text-sm font-semibold uppercase tracking-wide">Saldo</span>
        <span data-testid="saldo" className="font-mono text-2xl font-semibold tabular-nums">
          {formatEUR(summary.saldo)}
        </span>
      </div>

      <Section
        title="Sparplan"
        addLabel="Sparziel hinzufügen"
        onAdd={() => {
          const id = newId();
          setFocusId(id);
          change((p) => ({ ...p, goals: [...p.goals, { id, name: "", percent: 0, priority: "wichtig" }] }));
        }}
      >
        {plan.goals.length === 0 && <EmptyRow>Noch keine Sparziele.</EmptyRow>}
        {plan.goals.map((g) => (
          <div
            key={g.id}
            data-testid="goal-row"
            className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1 border-b border-border py-2 last:border-b-0"
          >
            <div className="min-w-0">
              <TextField
                value={g.name}
                onChange={(name) => patchGoal(g.id, { name })}
                placeholder="Sparziel"
                label="Sparziel"
                autoFocus={focusId === g.id}
                className="font-medium"
              />
              <button
                type="button"
                onClick={() => {
                  const next = GOAL_PRIORITIES[(GOAL_PRIORITIES.indexOf(g.priority) + 1) % GOAL_PRIORITIES.length];
                  if (next) patchGoal(g.id, { priority: next });
                }}
                aria-label={`Priorität: ${g.priority} – tippen zum Wechseln`}
                className={cn("ml-1.5 rounded-md px-2 py-0.5 text-xs font-semibold", priorityStyle[g.priority])}
              >
                {g.priority}
              </button>
            </div>
            <div className="text-right">
              <div className="flex items-center justify-end">
                <AmountField
                  value={g.percent}
                  onChange={(v) => patchGoal(g.id, { percent: Math.max(0, v ?? 0) })}
                  label="Anteil in Prozent"
                  placeholder="0"
                  decimals={0}
                  className="w-14"
                />
                <span className="pr-1.5 text-muted-foreground">%</span>
              </div>
              <div data-testid="goal-value" className="pr-1.5 font-mono text-sm tabular-nums text-muted-foreground">
                {formatEUR(goalValue(summary.saldo, g.percent))}
              </div>
            </div>
            <DeleteButton
              label={`${g.name || "Sparziel"} löschen`}
              onClick={() => change((p) => ({ ...p, goals: p.goals.filter((x) => x.id !== g.id) }))}
            />
          </div>
        ))}
      </Section>
      {plan.goals.length > 0 && (
        <p className={cn("mt-2 px-2 text-xs", percentTotal > 100 ? "text-destructive" : "text-muted-foreground")}>
          {formatNumber(percentTotal, 0)} % verteilt
          {percentTotal > 100
            ? " – mehr als 100 %"
            : ` · ${formatEUR(goalValue(summary.saldo, 100 - percentTotal))} noch frei`}
        </p>
      )}
    </Page>
  );
}
