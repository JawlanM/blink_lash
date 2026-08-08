"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import Button from "./Button";

interface ConfirmOptions {
  title: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const confirm = useCallback<ConfirmFn>((opts) => {
    setOptions(opts);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = (result: boolean) => {
    setOptions(null);
    resolver.current?.(result);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      {options && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-[70] px-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-sm">
            <h2 className="font-semibold text-lg text-gray-900 mb-1">{options.title}</h2>
            {options.message && <p className="text-sm text-gray-500 mb-5">{options.message}</p>}
            <div className="flex gap-3">
              <Button variant="secondary" fullWidth onClick={() => close(false)}>
                {options.cancelLabel ?? "Cancel"}
              </Button>
              <Button variant={options.danger ? "danger" : "primary"} fullWidth onClick={() => close(true)}>
                {options.confirmLabel ?? "Confirm"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error("useConfirm must be used within a ConfirmProvider");
  return ctx;
}
