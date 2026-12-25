import { createFileRoute, Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { formatEUR, newId, wishSum, type Wish, type WishPriority } from "@/lib/finance";
import { AmountField, DeleteButton, EmptyRow, Fab, TextField } from "@/components/finance/fields";
import { Page } from "@/components/finance/shell";
import { useFinance } from "@/components/finance/store";

type Sort = "prio" | "preis";
type WishSearch = { prio?: WishPriority; sort?: Sort };

export const Route = createFileRoute("/wunschliste")({
  validateSearch: (search: Record<string, unknown>): WishSearch => {
    const out: WishSearch = {};
    const prio = Number(search["prio"]);
    if (prio === 1 || prio === 2 || prio === 3 || prio === 4) out.prio = prio;
    const sort = search["sort"];
    if (sort === "prio" || sort === "preis") out.sort = sort;
    return out;
  },
  head: () => ({
    meta: [
      { title: "Wish list – Finanzen" },
      { name: "description", content: "Wünsche mit geschätztem Preis und Priorität – samt Summe." },
      { property: "og:title", content: "Wish list – Finanzen" },
      { property: "og:description", content: "Wünsche mit geschätztem Preis und Priorität – samt Summe." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Wunschliste,
});

const PRIORITIES: WishPriority[] = [1, 2, 3, 4];

const prioStyle: Record<WishPriority, string> = {
  1: "bg-destructive text-destructive-foreground",
  2: "bg-warn text-warn-foreground",
  3: "bg-success text-success-foreground",
  4: "bg-info text-info-foreground",
};

const chip = "flex h-9 min-w-9 items-center justify-center rounded-full px-3 text-sm font-semibold";

function Wunschliste() {
  const { data, update, focusId, setFocusId } = useFinance();
  const { prio, sort } = Route.useSearch();

  let shown = prio ? data.wishes.filter((w) => w.priority === prio) : data.wishes;
  if (sort === "prio") shown = [...shown].sort((a, b) => a.priority - b.priority);
  if (sort === "preis") shown = [...shown].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));

  const patch = (id: string, c: Partial<Wish>) =>
    update((d) => ({ ...d, wishes: d.wishes.map((w) => (w.id === id ? { ...w, ...c } : w)) }));

  const add = () => {
    const id = newId();
    setFocusId(id);
    update((d) => ({ ...d, wishes: [...d.wishes, { id, name: "", price: null, priority: prio ?? 1 }] }));
  };

  const nextSort: Sort | undefined = sort === undefined ? "prio" : sort === "prio" ? "preis" : undefined;
  const sortLabel = sort === "prio" ? "Priorität" : sort === "preis" ? "Preis" : "Eingabe";

  return (
    <Page title="Wish list">
      <div className="mt-5 flex items-center gap-1.5">
        <Link
          to="/wunschliste"
          search={(prev) => {
            const { prio: _drop, ...rest } = prev;
            return rest;
          }}
          replace
          className={cn(chip, "bg-secondary text-secondary-foreground", prio !== undefined && "opacity-40")}
        >
          Alle
        </Link>
        {PRIORITIES.map((p) => (
          <Link
            key={p}
            to="/wunschliste"
            search={(prev) => ({ ...prev, prio: p })}
            replace
            aria-label={`Nur Priorität ${p}`}
            className={cn(chip, prioStyle[p], prio !== undefined && prio !== p && "opacity-40")}
          >
            {p}
          </Link>
        ))}
        <Link
          to="/wunschliste"
          search={(prev) => {
            const { sort: _drop, ...rest } = prev;
            return nextSort ? { ...rest, sort: nextSort } : rest;
          }}
          replace
          className="ml-auto flex h-9 items-center rounded-full px-2 text-sm text-muted-foreground"
        >
          Sortiert: <span className="ml-1 font-semibold text-foreground">{sortLabel}</span>
        </Link>
      </div>

      <ul className="mt-3 rounded-xl bg-card px-2">
        {shown.length === 0 && (
          <EmptyRow>{prio ? `Keine Wünsche mit Priorität ${prio}.` : "Noch keine Wünsche. Tippe auf +."}</EmptyRow>
        )}
        {shown.map((w) => (
          <li
            key={w.id}
            data-testid="wish-row"
            className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-1 border-b border-border py-1.5 last:border-b-0"
          >
            <button
              type="button"
              onClick={() => patch(w.id, { priority: ((w.priority % 4) + 1) as WishPriority })}
              aria-label={`Priorität ${w.priority} – tippen zum Wechseln`}
              className={cn("mx-1 flex size-8 items-center justify-center rounded-full text-sm font-bold", prioStyle[w.priority])}
            >
              {w.priority}
            </button>
            <TextField
              value={w.name}
              onChange={(name) => patch(w.id, { name })}
              placeholder="Wunsch"
              label="Wunsch"
              autoFocus={focusId === w.id}
            />
            <AmountField
              value={w.price}
              onChange={(price) => patch(w.id, { price })}
              label="Preis ca. in Euro"
              placeholder="ca. €"
            />
            <DeleteButton
              label={`${w.name || "Wunsch"} löschen`}
              onClick={() => update((d) => ({ ...d, wishes: d.wishes.filter((x) => x.id !== w.id) }))}
            />
          </li>
        ))}
      </ul>

      <div className="mt-4 flex items-baseline justify-between rounded-xl bg-card px-4 py-3">
        <span className="text-sm font-semibold tracking-wide text-muted-foreground">SUMME ≈</span>
        <span data-testid="wish-sum" className="font-mono text-xl font-medium tabular-nums">
          {formatEUR(wishSum(shown))}
        </span>
      </div>

      <Fab onClick={add} label="Wunsch hinzufügen" />
    </Page>
  );
}
