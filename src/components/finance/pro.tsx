import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

const PRO_KEY = "finanzen:pro";

type ProStore = {
  isPro: boolean;
  /** false until the saved state is read, so the ad never flashes for ad-free users */
  ready: boolean;
  setPro: (value: boolean) => void;
};

const ProContext = createContext<ProStore | null>(null);

export function ProProvider({ children }: { children: ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      setIsPro(localStorage.getItem(PRO_KEY) === "1");
    } catch {
      // storage blocked: ads stay on for this session
    }
    setReady(true);
  }, []);

  const setPro = useCallback((value: boolean) => {
    setIsPro(value);
    try {
      localStorage.setItem(PRO_KEY, value ? "1" : "0");
    } catch {
      // storage blocked: the choice holds for this session only
    }
  }, []);

  const store = useMemo<ProStore>(() => ({ isPro, ready, setPro }), [isPro, ready, setPro]);
  return <ProContext.Provider value={store}>{children}</ProContext.Provider>;
}

export function usePro(): ProStore {
  const store = useContext(ProContext);
  if (!store) throw new Error("usePro must be used inside ProProvider");
  return store;
}

/** True while the ad banner is on screen; layout that sits above the tabs moves up by its height. */
export function useAdsVisible(): boolean {
  const { isPro, ready } = usePro();
  return ready && !isPro;
}

/** Placeholder for a real ad slot; sits directly above the bottom tabs. */
export function AdBanner() {
  const visible = useAdsVisible();
  if (!visible) return null;
  return (
    <aside
      aria-label="Werbung"
      data-testid="ad-banner"
      className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-20 border-t border-border bg-background/95 backdrop-blur-md"
    >
      <div className="mx-auto flex h-14 max-w-md items-center gap-2 px-4">
        <span className="rounded-sm border border-border px-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          Anzeige
        </span>
        <div className="flex h-10 min-w-0 flex-1 items-center justify-center rounded-md border border-dashed border-border bg-card text-xs text-muted-foreground">
          <span className="truncate px-2">Werbeplatz (Platzhalter)</span>
        </div>
      </div>
    </aside>
  );
}
