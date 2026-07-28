import { createContext, useCallback, useContext, useRef, useState } from "react";
import Modal from "../components/ui/Modal";

const ConfirmContext = createContext(null);

const DEFAULTS = {
    title: "Are you sure?",
    message: "This action cannot be undone.",
    confirmLabel: "Confirm",
    cancelLabel: "Cancel",
    danger: false,
};

export function ConfirmProvider({ children }) {
    const [options, setOptions] = useState(null);
    const resolverRef = useRef(null);

    const confirm = useCallback((opts) => {
        const resolved = typeof opts === "string" ? { message: opts } : opts || {};
        setOptions({ ...DEFAULTS, ...resolved });
        return new Promise((resolve) => {
            resolverRef.current = resolve;
        });
    }, []);

    const handleClose = (result) => {
        setOptions(null);
        resolverRef.current?.(result);
        resolverRef.current = null;
    };

    return (
        <ConfirmContext.Provider value={confirm}>
            {children}
            <Modal
                open={!!options}
                onClose={() => handleClose(false)}
                title={options?.title}
                size="sm"
                footer={
                    <>
                        <button
                            onClick={() => handleClose(false)}
                            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                        >
                            {options?.cancelLabel}
                        </button>
                        <button
                            onClick={() => handleClose(true)}
                            className={`rounded-lg px-4 py-2 text-sm font-medium text-white transition ${
                                options?.danger ? "bg-red-600 hover:bg-red-700" : "bg-emerald-600 hover:bg-emerald-700"
                            }`}
                        >
                            {options?.confirmLabel}
                        </button>
                    </>
                }
            >
                <p className="text-sm text-slate-600 dark:text-slate-300">{options?.message}</p>
            </Modal>
        </ConfirmContext.Provider>
    );
}

export function useConfirm() {
    const ctx = useContext(ConfirmContext);
    if (!ctx) throw new Error("useConfirm must be used within a ConfirmProvider");
    return ctx;
}
