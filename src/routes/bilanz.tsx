import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  balanceSummary,
  formatEUR,
  liabilityAmount,
  newId,
  type Entry,
  type FinanceData,
  type Liability,
} from "@/lib/finance";
import { AmountField, DeleteButton, EmptyRow, Section, TextField } from "@/components/finance/fields";
import { Page } from "@/components/finance/shell";
import { useFinance } from "@/components/finance/store";

export const Route = createFileRoute("/bilanz")({
  head: () => ({
    meta: [
      { title: "Bilanz – Finanzen" },
      { name: "description", content: "Vermögenswerte, Verbindlichkeiten und dein Eigenkapital auf einen Blick." },
      { property: "og:title", content: "Bilanz – Finanzen" },
      { property: "og:description", content: "Vermögenswerte, Verbindlichkeiten und dein Eigenkapital auf einen Blick." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Bilanz,
});

type Balance = FinanceData["balance"];

const row = "grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1 border-b border-border py-1.5 last:border-b-0";

function Bilanz() {
  const { data, update, focusId, setFocusId } = useFinance();
  const { balance } = data;
  const summary = balanceSummary(balance);

  const change = (fn: (b: Balance) => Balance) =>
    update((d) => ({ ...d, balance: { ...fn(d.balance), updatedAt: new Date().toISOString() } }));

  const patchAsset = (id: string, c: Partial<Entry>) =>
    change((b) => ({ ...b, assets: b.assets.map((a) => (a.id === id ? { ...a, ...c } : a)) }));

  const patchLiability = (id: string, fn: (l: Liability) => Liability) =>
    change((b) => ({ ...b, liabilities: b.liabilities.map((l) => (l.id === id ? fn(l) : l)) }));

  const fresh = (): Entry => {
    const id = newId();
    setFocusId(id);
    return { id, name: "", amount: 0 };
  };

  return (
    <Page title="Bilanz">
      <div className="mt-5 rounded-xl bg-card p-4">
        <div className="text-sm text-muted-foreground">Eigenkapital</div>
        <div
          data-testid="eigenkapital"
          className={cn(
            "mt-1 font-mono text-3xl font-medium tabular-nums",
            summary.equity < 0 ? "text-destructive" : "text-success",
          )}
        >
          {formatEUR(summary.equity)}
        </div>
        <div className="mt-2 text-xs text-muted-foreground">
          {balance.updatedAt
            ? `Zuletzt aktualisiert: ${new Date(balance.updatedAt).toLocaleDateString("de-DE", {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}`
            : "Noch nicht aktualisiert"}
        </div>
      </div>

      <Section
        title="Vermögenswerte"
        tone="success"
        total={summary.assets}
        addLabel="Vermögenswert hinzufügen"
        onAdd={() => {
          const entry = fresh();
          change((b) => ({ ...b, assets: [...b.assets, entry] }));
        }}
      >
        {balance.assets.length === 0 && <EmptyRow>Noch keine Vermögenswerte.</EmptyRow>}
        {balance.assets.map((a) => (
          <div key={a.id} className={row}>
            <TextField
              value={a.name}
              onChange={(name) => patchAsset(a.id, { name })}
              placeholder="Bezeichnung"
              label="Bezeichnung"
              autoFocus={focusId === a.id}
            />
            <AmountField value={a.amount} onChange={(v) => patchAsset(a.id, { amount: v ?? 0 })} label="Betrag in Euro" />
            <DeleteButton
              label={`${a.name || "Eintrag"} löschen`}
              onClick={() => change((b) => ({ ...b, assets: b.assets.filter((x) => x.id !== a.id) }))}
            />
          </div>
        ))}
      </Section>

      <Section
        title="Verbindlichkeit"
        tone="danger"
        total={summary.liabilities}
        addLabel="Verbindlichkeit hinzufügen"
        onAdd={() => {
          const entry = fresh();
          change((b) => ({ ...b, liabilities: [...b.liabilities, { ...entry, children: [] }] }));
        }}
      >
        {balance.liabilities.length === 0 && <EmptyRow>Noch keine Verbindlichkeiten.</EmptyRow>}
        {balance.liabilities.map((l) => {
          const grouped = l.children.length > 0;
          return (
            <div key={l.id} className="border-b border-border py-1.5 last:border-b-0">
              <div className="grid grid-cols-[minmax(0,1fr)_auto_auto_auto] items-center gap-1">
                <TextField
                  value={l.name}
                  onChange={(name) => patchLiability(l.id, (x) => ({ ...x, name }))}
                  placeholder="Bezeichnung"
                  label="Bezeichnung"
                  autoFocus={focusId === l.id}
                  className={cn(grouped && "font-semibold")}
                />
                {grouped ? (
                  <span
                    data-testid="group-total"
                    className="w-24 px-1.5 text-right font-mono font-semibold tabular-nums"
                  >
                    {formatEUR(liabilityAmount(l))}
                  </span>
                ) : (
                  <AmountField
                    value={l.amount}
                    onChange={(v) => patchLiability(l.id, (x) => ({ ...x, amount: v ?? 0 }))}
                    label="Betrag in Euro"
                  />
                )}
                <button
                  type="button"
                  aria-label={`Unterpunkt zu ${l.name || "Eintrag"} hinzufügen`}
                  onClick={() => {
                    const entry = fresh();
                    patchLiability(l.id, (x) => ({ ...x, children: [...x.children, entry] }));
                  }}
                  className="flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground active:bg-secondary active:text-foreground"
                >
                  <Plus className="size-4" />
                </button>
                <DeleteButton
                  label={`${l.name || "Eintrag"} löschen`}
                  onClick={() => change((b) => ({ ...b, liabilities: b.liabilities.filter((x) => x.id !== l.id) }))}
                />
              </div>
              {grouped && (
                <div className="ml-2 border-l-2 border-border pl-2">
                  {l.children.map((c) => (
                    <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-1 pr-10">
                      <TextField
                        value={c.name}
                        onChange={(name) =>
                          patchLiability(l.id, (x) => ({
                            ...x,
                            children: x.children.map((k) => (k.id === c.id ? { ...k, name } : k)),
                          }))
                        }
                        placeholder="Unterpunkt"
                        label="Unterpunkt"
                        autoFocus={focusId === c.id}
                        className="text-muted-foreground"
                      />
                      <AmountField
                        value={c.amount}
                        onChange={(v) =>
                          patchLiability(l.id, (x) => ({
                            ...x,
                            children: x.children.map((k) => (k.id === c.id ? { ...k, amount: v ?? 0 } : k)),
                          }))
                        }
                        label="Betrag in Euro"
                        className="text-muted-foreground"
                      />
                      <DeleteButton
                        label={`${c.name || "Unterpunkt"} löschen`}
                        onClick={() =>
                          patchLiability(l.id, (x) => ({
                            ...x,
                            children: x.children.filter((k) => k.id !== c.id),
                          }))
                        }
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </Section>
    </Page>
  );
}
