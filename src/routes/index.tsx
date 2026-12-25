import { createFileRoute, Link } from "@tanstack/react-router";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { billSummary, newId, type Bill } from "@/lib/finance";
import { AmountField, DeleteButton, EmptyRow, Fab, StatCard, TextField } from "@/components/finance/fields";
import { Page } from "@/components/finance/shell";
import { useFinance } from "@/components/finance/store";

type BillSearch = { ansicht?: "erledigt" };

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): BillSearch =>
    search["ansicht"] === "erledigt" ? { ansicht: "erledigt" } : {},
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
  const { ansicht } = Route.useSearch();
  const navigate = Route.useNavigate();
  const showDone = ansicht === "erledigt";
  const summary = billSummary(data.bills);
  const doneCount = data.bills.filter((b) => b.done).length;
  const shown = data.bills.filter((b) => b.done === showDone);

  const patch = (id: string, change: Partial<Bill>) =>
    update((d) => ({ ...d, bills: d.bills.map((b) => (b.id === id ? { ...b, ...change } : b)) }));

  const add = () => {
    const id = newId();
    setFocusId(id);
    update((d) => ({
      ...d,
      bills: [...d.bills, { id, name: "", amount: 0, frequency: "Monatlich", type: "noetig", done: false }],
    }));
    if (showDone) void navigate({ to: "/", search: {}, replace: true });
  };

  const toggle = "flex h-9 items-center justify-center gap-1.5 rounded-lg text-sm font-semibold";
  const on = "bg-secondary text-foreground";
  const off = "text-muted-foreground";

  return (
    <Page title="Überblick">
      <div className="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-card p-1">
        <Link to="/" search={{}} replace className={cn(toggle, showDone ? off : on)}>
          Aktiv
          <span className="font-mono text-xs font-normal text-muted-foreground">
            {data.bills.length - doneCount}
          </span>
        </Link>
        <Link to="/" search={{ ansicht: "erledigt" }} replace className={cn(toggle, showDone ? on : off)}>
          Erledigte Raten
          <span className="font-mono text-xs font-normal text-muted-foreground">{doneCount}</span>
        </Link>
      </div>

      <ul className="mt-3 rounded-xl bg-card px-2">
        {shown.length === 0 && (
          <EmptyRow>
            {showDone
              ? "Noch keine erledigten Raten. Hake einen Eintrag unter „Aktiv“ ab."
              : "Keine aktiven Einträge. Tippe auf + – z. B. Handy-Rate, SIM-Karte, Strom, Netflix."}
          </EmptyRow>
        )}
        {shown.map((b) => (
          <li
            key={b.id}
            data-testid="bill-row"
            className={cn(
              "grid grid-cols-[auto_minmax(0,1fr)] items-center gap-1 border-b border-border py-2 last:border-b-0",
              b.done && "opacity-60",
            )}
          >
            <Checkbox
              checked={b.done}
              onCheckedChange={(v) => patch(b.id, { done: v === true })}
              aria-label={`${b.name || "Eintrag"} erledigt`}
              className="mx-1.5 size-6 rounded-full"
            />
            <div className="min-w-0">
              <div className="flex items-center">
                <TextField
                  value={b.name}
                  onChange={(name) => patch(b.id, { name })}
                  placeholder="Handy-Rate, SIM-Karte, Strom, Netflix"
                  label="Bezeichnung"
                  autoFocus={focusId === b.id}
                  className={cn("font-medium placeholder:text-[13px] placeholder:font-normal", b.done && "line-through")}
                />
                <DeleteButton
                  label={`${b.name || "Eintrag"} löschen`}
                  onClick={() => update((d) => ({ ...d, bills: d.bills.filter((x) => x.id !== b.id) }))}
                />
              </div>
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
                  placeholder="Monatlich"
                  label="Häufigkeit oder Enddatum"
                  className={cn("py-0.5 text-sm text-muted-foreground", b.done && "line-through")}
                />
                <AmountField
                  value={b.amount}
                  onChange={(v) => patch(b.id, { amount: v ?? 0 })}
                  label="Betrag in Euro"
                  className={cn("mr-1 shrink-0", b.done && "line-through")}
                />
              </div>
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <StatCard label="Summe" value={summary.total} className="col-span-2" />
        <StatCard label="Nötige" value={summary.needed} tone="warn" />
        <StatCard label="Unnötige" value={summary.unneeded} tone="danger" />
      </div>

      <Fab onClick={add} label="Rechnung hinzufügen" />
    </Page>
  );
}
