import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { emptyData, exampleData, financeSchema, type FinanceData } from "@/lib/finance";

const STORAGE_KEY = "finanzen:v1";

type Store = {
  data: FinanceData;
  ready: boolean;
  update: (fn: (d: FinanceData) => FinanceData) => void;
  replace: (d: FinanceData) => void;
  /** id of the row added last, so its name field takes the cursor */
  focusId: string | null;
  setFocusId: (id: string | null) => void;
};

const FinanceContext = createContext<Store | null>(null);

export function FinanceProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<FinanceData>(emptyData);
  const [ready, setReady] = useState(false);
  const [focusId, setFocusId] = useState<string | null>(null);

  useEffect(() => {
    let loaded: FinanceData | null = null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = financeSchema.safeParse(JSON.parse(raw));
        if (parsed.success) loaded = parsed.data;
      }
    } catch {
      loaded = null;
    }
    setData(loaded ?? exampleData());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // storage full or blocked: the app keeps working for this session
    }
  }, [data, ready]);

  const update = useCallback((fn: (d: FinanceData) => FinanceData) => setData(fn), []);
  const replace = useCallback((d: FinanceData) => setData(d), []);

  const store = useMemo<Store>(
    () => ({ data, ready, update, replace, focusId, setFocusId }),
    [data, ready, update, replace, focusId],
  );

  return <FinanceContext.Provider value={store}>{children}</FinanceContext.Provider>;
}

export function useFinance(): Store {
  const store = useContext(FinanceContext);
  if (!store) throw new Error("useFinance must be used inside FinanceProvider");
  return store;
}
