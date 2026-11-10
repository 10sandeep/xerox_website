"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { uploadLimits } from "@/lib/config/site";
import { createUploadedFile, processFile, validateFile } from "@/lib/files";
import { defaultDocumentOptions, defaultPhotoOptions } from "@/lib/pricing";
import type { DeliveryAddress, OrderRecord, PaymentMethod, PrintOptions, UploadedFile } from "@/types/order";

export interface PickedLocation {
  lat: number;
  lng: number;
  label?: string;
}

interface OrderState {
  files: UploadedFile[];
  location: PickedLocation | null;
  address: Partial<DeliveryAddress> | null;
  paymentMethod: PaymentMethod | null;
  placedOrder: OrderRecord | null;
}

interface OrderActions {
  /** Validates and adds files. Returns a list of validation errors (if any). */
  addFiles: (files: FileList | File[], opts?: { asPhoto?: boolean; imagesOnly?: boolean }) => string[];
  replaceFile: (id: string, file: File) => string | null;
  removeFile: (id: string) => void;
  updateOptions: (id: string, patch: Partial<PrintOptions>) => void;
  setPrintMode: (id: string, mode: "document" | "photo") => void;
  setManualPageCount: (id: string, pages: number | null) => void;
  setLocation: (loc: PickedLocation | null) => void;
  setAddress: (a: Partial<DeliveryAddress> | null) => void;
  setPaymentMethod: (m: PaymentMethod | null) => void;
  setPlacedOrder: (o: OrderRecord | null) => void;
  reset: () => void;
}

const OrderContext = createContext<(OrderState & OrderActions) | null>(null);

const initialState: OrderState = {
  files: [],
  location: null,
  address: null,
  paymentMethod: null,
  placedOrder: null,
};

function revoke(f: UploadedFile) {
  if (f.previewUrl?.startsWith("blob:")) URL.revokeObjectURL(f.previewUrl);
}

export function OrderProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OrderState>(initialState);

  const patchFile = useCallback((id: string, patch: Partial<UploadedFile>) => {
    setState((s) => ({ ...s, files: s.files.map((f) => (f.id === id ? { ...f, ...patch } : f)) }));
  }, []);

  const start = useCallback(
    (uf: UploadedFile) => {
      void processFile(uf, (patch) => patchFile(uf.id, patch));
    },
    [patchFile],
  );

  const addFiles: OrderActions["addFiles"] = useCallback(
    (list, opts = {}) => {
      const errors: string[] = [];
      const accepted: UploadedFile[] = [];
      const incoming = Array.from(list);
      let room = uploadLimits.maxFilesPerOrder - state.files.length;
      for (const file of incoming) {
        if (room <= 0) {
          errors.push(`You can add up to ${uploadLimits.maxFilesPerOrder} files per order.`);
          break;
        }
        const result = validateFile(file, { imagesOnly: opts.imagesOnly });
        if (result.error !== undefined) {
          errors.push(result.error);
          continue;
        }
        accepted.push(createUploadedFile(file, result.kind, opts.asPhoto));
        room--;
      }
      if (accepted.length) {
        setState((s) => ({ ...s, files: [...s.files, ...accepted] }));
        accepted.forEach(start);
      }
      return errors;
    },
    [start, state.files.length],
  );

  const replaceFile: OrderActions["replaceFile"] = useCallback(
    (id, file) => {
      const result = validateFile(file);
      if (result.error !== undefined) return result.error;
      const fresh: UploadedFile = { ...createUploadedFile(file, result.kind), id };
      setState((s) => ({
        ...s,
        files: s.files.map((f) => {
          if (f.id !== id) return f;
          revoke(f);
          // Keep the user's chosen options where they still apply; page range resets.
          let options: PrintOptions = fresh.options;
          if (f.options.type === "document") options = { ...f.options, pageRange: "" };
          else if (result.kind === "image") options = f.options;
          return { ...fresh, options };
        }),
      }));
      start(fresh);
      return null;
    },
    [start],
  );

  const removeFile = useCallback((id: string) => {
    setState((s) => {
      const target = s.files.find((f) => f.id === id);
      if (target) revoke(target);
      return { ...s, files: s.files.filter((f) => f.id !== id) };
    });
  }, []);

  const updateOptions: OrderActions["updateOptions"] = useCallback((id, patch) => {
    setState((s) => ({
      ...s,
      files: s.files.map((f) => (f.id === id ? { ...f, options: { ...f.options, ...patch } as PrintOptions } : f)),
    }));
  }, []);

  const setPrintMode: OrderActions["setPrintMode"] = useCallback((id, mode) => {
    setState((s) => ({
      ...s,
      files: s.files.map((f) =>
        f.id === id && f.options.type !== mode
          ? { ...f, options: mode === "photo" ? { ...defaultPhotoOptions } : { ...defaultDocumentOptions } }
          : f,
      ),
    }));
  }, []);

  const setManualPageCount = useCallback(
    (id: string, pages: number | null) => patchFile(id, { pageCount: pages }),
    [patchFile],
  );

  const value = useMemo(
    () => ({
      ...state,
      addFiles,
      replaceFile,
      removeFile,
      updateOptions,
      setPrintMode,
      setManualPageCount,
      setLocation: (location: PickedLocation | null) => setState((s) => ({ ...s, location })),
      setAddress: (address: Partial<DeliveryAddress> | null) => setState((s) => ({ ...s, address })),
      setPaymentMethod: (paymentMethod: PaymentMethod | null) => setState((s) => ({ ...s, paymentMethod })),
      setPlacedOrder: (placedOrder: OrderRecord | null) => setState((s) => ({ ...s, placedOrder })),
      reset: () =>
        setState((s) => {
          s.files.forEach(revoke);
          return initialState;
        }),
    }),
    [state, addFiles, replaceFile, removeFile, updateOptions, setPrintMode, setManualPageCount],
  );

  return <OrderContext.Provider value={value}>{children}</OrderContext.Provider>;
}

export function useOrder() {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error("useOrder must be used inside <OrderProvider>");
  return ctx;
}
