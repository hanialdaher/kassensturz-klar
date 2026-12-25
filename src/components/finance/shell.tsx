import { useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Download,
  Heart,
  ListChecks,
  PiggyBank,
  RotateCcw,
  Scale,
  Settings,
  Sparkles,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { emptyData, financeSchema } from "@/lib/finance";
import { useAdsVisible, usePro } from "./pro";
import { useFinance } from "./store";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}

async function deliverFile(blob: Blob, filename: string) {
  const file = new File([blob], filename, { type: blob.type });
  const touch = matchMedia("(pointer: coarse)").matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: filename });
      return;
    } catch (e) {
      if ((e as DOMException).name === "AbortError") return;
    }
  }
  downloadBlob(blob, filename);
}

function AppMenu() {
  const { data, replace } = useFinance();
  const { isPro, setPro } = usePro();
  const [open, setOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmClear, setConfirmClear] = useState(false);

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const date = new Date().toISOString().slice(0, 10);
    void deliverFile(blob, `finanzen-backup-${date}.json`);
  };

  const importBackup = async (file: File) => {
    try {
      const parsed = financeSchema.safeParse(JSON.parse(await file.text()));
      if (!parsed.success) {
        toast.error("Diese Datei ist kein gültiges Backup.");
        return;
      }
      replace(parsed.data);
      setOpen(false);
      toast.success("Backup importiert.");
    } catch {
      toast.error("Die Datei konnte nicht gelesen werden.");
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger
          aria-label="Einstellungen"
          className="flex size-10 items-center justify-center rounded-full text-muted-foreground outline-hidden active:bg-secondary"
        >
          <Settings className="size-5" />
        </SheetTrigger>
        <SheetContent
          side="bottom"
          className="mx-auto max-h-[90dvh] max-w-md gap-0 overflow-y-auto rounded-t-2xl border-border px-4 pb-[calc(env(safe-area-inset-bottom)+1.25rem)]"
        >
          <SheetHeader className="px-0 text-left">
            <SheetTitle className="text-xl">Einstellungen</SheetTitle>
            <SheetDescription className="sr-only">Werbung, Käufe und Backup</SheetDescription>
          </SheetHeader>

          <section data-testid="pro-card" className="rounded-xl bg-card p-4">
            {isPro ? (
              <div className="flex items-center gap-3">
                <BadgeCheck className="size-6 shrink-0 text-success" />
                <div className="min-w-0">
                  <p className="font-semibold">Werbefrei aktiv</p>
                  <p className="text-sm text-muted-foreground">Es wird keine Werbung mehr angezeigt.</p>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 size-5 shrink-0 text-warn" />
                  <div className="min-w-0">
                    <p className="font-semibold">Werbung entfernen – 4,99 € (einmalig)</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      Einmal zahlen, kein Abo. Das Banner über der Leiste verschwindet dauerhaft.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => toast.info("Der Kauf ist in dieser Testversion noch nicht verfügbar.")}
                  className="mt-3 flex h-11 w-full items-center justify-center rounded-lg bg-primary text-base font-semibold text-primary-foreground transition-transform active:scale-[0.98]"
                >
                  Werbung entfernen
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => toast.info("Keine früheren Käufe gefunden.")}
              className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-lg text-sm font-medium text-muted-foreground active:bg-secondary"
            >
              <RotateCcw className="size-4" /> Käufe wiederherstellen
            </button>
          </section>

          <label className="mt-3 flex items-center gap-3 rounded-xl bg-card p-4">
            <span className="min-w-0 flex-1">
              <span className="block font-medium">Werbefrei-Vorschau</span>
              <span className="block text-sm text-muted-foreground">Nur zum Testen: blendet die Werbung aus.</span>
            </span>
            <Switch checked={isPro} onCheckedChange={setPro} aria-label="Werbefrei-Vorschau" />
          </label>

          <h2 className="mt-5 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Daten</h2>
          <div className="mt-2 rounded-xl bg-card px-2 [&>button]:flex [&>button]:h-12 [&>button]:w-full [&>button]:items-center [&>button]:gap-3 [&>button]:border-b [&>button]:border-border [&>button]:px-2 [&>button]:text-left [&>button]:text-base [&>button:last-child]:border-b-0 [&_svg]:size-4.5 [&_svg]:shrink-0">
            <button type="button" onClick={exportBackup}>
              <Download /> Backup exportieren
            </button>
            <button type="button" onClick={() => fileInput.current?.click()}>
              <Upload /> Backup importieren
            </button>
            <button type="button" onClick={() => setConfirmClear(true)} className="text-destructive">
              <Trash2 /> Alles löschen
            </button>
          </div>
        </SheetContent>
      </Sheet>

      <input
        ref={fileInput}
        type="file"
        accept="application/json,.json"
        aria-label="Backup-Datei auswählen"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void importBackup(file);
        }}
      />

      <AlertDialog open={confirmClear} onOpenChange={setConfirmClear}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Alles löschen?</AlertDialogTitle>
            <AlertDialogDescription>
              Alle Einträge in allen vier Bereichen werden von diesem Gerät entfernt. Ohne Backup lässt sich
              das nicht rückgängig machen.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Abbrechen</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                replace(emptyData);
                toast.success("Alle Daten gelöscht.");
              }}
            >
              Löschen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

export function Page({ title, children }: { title: string; children: ReactNode }) {
  const { ready } = useFinance();
  const ads = useAdsVisible();
  return (
    <main
      className={cn(
        "mx-auto min-h-dvh max-w-md px-4 pt-[calc(env(safe-area-inset-top)+1.25rem)]",
        ads ? "pb-60" : "pb-44",
      )}
    >
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
        <AppMenu />
      </header>
      {ready ? children : null}
    </main>
  );
}

const tabs = [
  { to: "/", label: "Überblick", icon: ListChecks },
  { to: "/bilanz", label: "Bilanz", icon: Scale },
  { to: "/finanzplan", label: "Finanzplan", icon: PiggyBank },
  { to: "/wunschliste", label: "Wish list", icon: Heart },
] as const;

export function BottomNav() {
  return (
    <nav
      aria-label="Bereiche"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md"
    >
      <div className="mx-auto grid h-16 max-w-md grid-cols-4">
        {tabs.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: true, includeSearch: false }}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors"
            activeProps={{ className: "text-foreground" }}
            inactiveProps={{ className: "text-muted-foreground/70" }}
          >
            <Icon className="size-5" />
            {label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
