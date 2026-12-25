import { createFileRoute } from "@tanstack/react-router";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { billSummary, newId, type Bill } from "@/lib/finance";
import { AmountField, DeleteButton, EmptyRow, Fab, StatCard, TextField } from "@/components/finance/fields";
import { Page } from "@/components/finance/shell";
import { useFinance } from "@/components/finance/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Überblick – Finanzen" },
      { name: "description", content: "Monatliche Rechnungen im Blick: Nötige, Unnötige und was noch offen ist." },
      { property: "og:title", content: "Überblick – Finanzen" },
      { property: "og:description", content: "Monatliche Rechnungen im Blick: Nötige, Unnötige und was noch offen ist." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Ueberblick,
});

function Ueberblick() {
  const { data, update, focusId, setFocusId } = useFinance();
  const summary = billSummary(data.bills);

  const patch = (id: string, change: Partial<Bill>) =>
    update((d) => ({ ...d, bills: d.bills.map((b) => (b.id === id ? { ...b, ...change } : b)) }));

  const add = () => {
    const id = newId();
    setFocusId(id);
    update((d) => ({
      ...d,
      bills: [...d.bills, { id, name: "", amount: 0, frequency: "Monatlich", type: "noetig", done: false }],
    }));
  };

  return (
    <Page title="Überblick">
      <ul className="mt-5 rounded-xl bg-card px-2">
        {data.bills.length === 0 && <EmptyRow>Noch keine Rechnungen. Tippe auf +.</EmptyRow>}
        {data.bills.map((b) => (
          <li
            key={b.id}
            data-testid="bill-row"
            className={cn(
              "grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-1 border-b border-border py-2 last:border-b-0",
              b.done && "opacity-50",
            )}
          >
            <Checkbox
              checked={b.done}
              onCheckedChange={(v) => patch(b.id, { done: v === true })}
              aria-label={`${b.name || "Eintrag"} bezahlt`}
              className="mx-1.5 size-6 rounded-full"
            />
            <div className="min-w-0">
              <TextField
                value={b.name}
                onChange={(name) => patch(b.id, { name })}
                placeholder="Bezeichnung"
                label="Bezeichnung"
                autoFocus={focusId === b.id}
                className={cn("font-medium", b.done && "line-through")}
              />
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => patch(b.id, { type: b.type === "noetig" ? "unnoetig" : "noetig" })}
                  aria-label={`Art: ${b.type === "noetig" ? "Nötige" : "Unnötige"} – tippen zum Wechseln`}
                  className={cn(
                    "ml-1.5 shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold",
                    b.type === "noetig"
                      ? "bg-warn text-warn-foreground"
                      : "bg-destructive text-destructive-foreground",
                  )}
                >
                  {b.type === "noetig" ? "Nötige" : "Unnötige"}
                </button>
                <TextField
                  value={b.frequency}
                  onChange={(frequency) => patch(b.id, { frequency })}
                  placeholder="Monatlich / bis …"
                  label="Häufigkeit oder Enddatum"
                  className={cn("py-0.5 text-muted-foreground", b.done && "line-through")}
                />
              </div>
            </div>
            <AmountField
              value={b.amount}
              onChange={(v) => patch(b.id, { amount: v ?? 0 })}
              label="Betrag in Euro"
              className={cn(b.done && "line-through")}
            />
            <DeleteButton
              label={`${b.name || "Eintrag"} löschen`}
              onClick={() => update((d) => ({ ...d, bills: d.bills.filter((x) => x.id !== b.id) }))}
            />
          </li>
        ))}
      </ul>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <StatCard label="Summe" value={summary.total} />
        <StatCard label="Noch offen" value={summary.open} />
        <StatCard label="Nötige" value={summary.needed} tone="warn" />
        <StatCard label="Unnötige" value={summary.unneeded} tone="danger" />
      </div>

      <Fab onClick={add} label="Rechnung hinzufügen" />
    </Page>
  );
}
