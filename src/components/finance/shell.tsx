import { useRef, useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Download, Heart, ListChecks, MoreVertical, PiggyBank, Scale, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
import { emptyData, financeSchema } from "@/lib/finance";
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
      toast.success("Backup importiert.");
    } catch {
      toast.error("Die Datei konnte nicht gelesen werden.");
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Menü"
          className="flex size-10 items-center justify-center rounded-full text-muted-foreground outline-hidden active:bg-secondary"
        >
          <MoreVertical className="size-5" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuItem onSelect={exportBackup} className="py-2.5 text-base">
            <Download /> Backup exportieren
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => fileInput.current?.click()} className="py-2.5 text-base">
            <Upload /> Backup importieren
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => setConfirmClear(true)}
            className="py-2.5 text-base text-destructive focus:text-destructive"
          >
            <Trash2 /> Alles löschen
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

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
  return (
    <main className="mx-auto min-h-dvh max-w-md px-4 pb-44 pt-[calc(env(safe-area-inset-top)+1.25rem)]">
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
