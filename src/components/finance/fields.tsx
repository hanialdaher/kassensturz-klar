import { useState, type ReactNode } from "react";
import { Plus, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatEUR, formatNumber, parseAmount } from "@/lib/finance";
import { useAdsVisible } from "./pro";

const fieldBase =
  "min-w-0 rounded-md bg-transparent px-1.5 py-1 text-base text-foreground outline-hidden transition-colors placeholder:text-ellipsis placeholder:text-muted-foreground/50 focus:bg-secondary";

export function TextField({
  value,
  onChange,
  placeholder,
  label,
  autoFocus,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  label: string;
  autoFocus?: boolean;
  className?: string;
}) {
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      placeholder={placeholder}
      aria-label={label}
      autoFocus={autoFocus ?? false}
      autoComplete="off"
      enterKeyHint="done"
      className={cn(fieldBase, "w-full", className)}
    />
  );
}

export function AmountField({
  value,
  onChange,
  label,
  placeholder = "0,00",
  decimals = 2,
  className,
}: {
  value: number | null;
  onChange: (v: number | null) => void;
  label: string;
  placeholder?: string;
  decimals?: number;
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? (value ? formatNumber(value, decimals) : "");

  return (
    <input
      type="text"
      inputMode="decimal"
      value={shown}
      onFocus={(e) => {
        setDraft(value ? String(value).replace(".", ",") : "");
        const el = e.currentTarget;
        requestAnimationFrame(() => el.select());
      }}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(parseAmount(e.target.value));
      }}
      onBlur={() => setDraft(null)}
      onKeyDown={(e) => {
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      placeholder={placeholder}
      aria-label={label}
      autoComplete="off"
      enterKeyHint="done"
      className={cn(fieldBase, "w-24 text-right font-mono tabular-nums", className)}
    />
  );
}

export function DeleteButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground/60 transition-colors active:bg-secondary active:text-foreground"
    >
      <X className="size-4" />
    </button>
  );
}

type Tone = "neutral" | "success" | "danger" | "warn";

const toneBadge: Record<Tone, string> = {
  neutral: "bg-secondary text-secondary-foreground",
  success: "bg-success text-success-foreground",
  danger: "bg-destructive text-destructive-foreground",
  warn: "bg-warn text-warn-foreground",
};

export function Section({
  title,
  tone = "neutral",
  total,
  onAdd,
  addLabel,
  children,
}: {
  title: string;
  tone?: Tone;
  total?: number;
  onAdd: () => void;
  addLabel: string;
  children: ReactNode;
}) {
  return (
    <section className="mt-6">
      <div className="flex items-center gap-2">
        <h2 className={cn("rounded-md px-2 py-0.5 text-sm font-semibold", toneBadge[tone])}>{title}</h2>
        <span className="ml-auto font-mono text-sm tabular-nums text-muted-foreground">
          {total === undefined ? "" : formatEUR(total)}
        </span>
        <button
          type="button"
          onClick={onAdd}
          aria-label={addLabel}
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground transition-transform active:scale-95"
        >
          <Plus className="size-5" />
        </button>
      </div>
      <div className="mt-2 rounded-xl bg-card px-2">{children}</div>
    </section>
  );
}

export function EmptyRow({ children }: { children: ReactNode }) {
  return <p className="px-1.5 py-4 text-sm text-muted-foreground">{children}</p>;
}

export function Fab({ onClick, label }: { onClick: () => void; label: string }) {
  const ads = useAdsVisible();
  return (
    <div
      className={cn(
        "pointer-events-none fixed inset-x-0 z-20 mx-auto flex max-w-md justify-end px-4",
        ads
          ? "bottom-[calc(8.25rem+env(safe-area-inset-bottom))]"
          : "bottom-[calc(4.75rem+env(safe-area-inset-bottom))]",
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-label={label}
        className="pointer-events-auto flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-fab transition-transform active:scale-95"
      >
        <Plus className="size-7" />
      </button>
    </div>
  );
}

export function StatCard({
  label,
  value,
  tone = "neutral",
  className,
}: {
  label: string;
  value: number;
  tone?: Tone;
  className?: string;
}) {
  const dot: Record<Tone, string> = {
    neutral: "bg-muted-foreground",
    success: "bg-success",
    danger: "bg-destructive",
    warn: "bg-warn",
  };
  return (
    <div className={cn("rounded-xl bg-card p-3", className)}>
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span className={cn("size-2 rounded-full", dot[tone])} />
        {label}
      </div>
      <div className="mt-1 truncate font-mono text-lg font-medium tabular-nums">{formatEUR(value)}</div>
    </div>
  );
}
