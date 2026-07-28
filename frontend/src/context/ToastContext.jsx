import { AlertTriangle, CheckCircle2, Info, X, XCircle } from "lucide-react";
import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";

const ToastContext = createContext(null);

const VARIANTS = {
    success: {
        icon: CheckCircle2,
        classes: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
        iconClasses: "text-emerald-500",
    },
    error: {
        icon: XCircle,
        classes: "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200",
        iconClasses: "text-red-500",
    },
    warning: {
        icon: AlertTriangle,
        classes: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-200",
        iconClasses: "text-amber-500",
    },
    info: {
        icon: Info,
        classes: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200",
        iconClasses: "text-blue-500",
    },
};

export function ToastProvider({ children }) {
    const [toasts, setToasts] = useState([]);
    const idRef = useRef(0);

    const dismiss = useCallback((id) => {
        setToasts((current) => current.filter((t) => t.id !== id));
    }, []);

    const show = useCallback(
        (message, variant = "info", duration = 4000) => {
            const id = ++idRef.current;
            setToasts((current) => [...current, { id, message, variant }]);
            if (duration > 0) {
                setTimeout(() => dismiss(id), duration);
            }
            return id;
        },
        [dismiss]
    );

    const value = useMemo(
        () => ({
            show,
            dismiss,
            success: (message, duration) => show(message, "success", duration),
            error: (message, duration) => show(message, "error", duration),
            warning: (message, duration) => show(message, "warning", duration),
            info: (message, duration) => show(message, "info", duration),
        }),
        [show, dismiss]
    );

    return (
        <ToastContext.Provider value={value}>
            {children}
            <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2">
                {toasts.map((toast) => {
                    const variant = VARIANTS[toast.variant] || VARIANTS.info;
                    const Icon = variant.icon;
                    return (
                        <div
                            key={toast.id}
                            className={`pointer-events-auto flex items-start gap-3 rounded-xl border px-4 py-3 shadow-lg backdrop-blur transition-all ${variant.classes}`}
                        >
                            <Icon size={18} className={`mt-0.5 shrink-0 ${variant.iconClasses}`} />
                            <p className="flex-1 text-sm font-medium">{toast.message}</p>
                            <button
                                onClick={() => dismiss(toast.id)}
                                className="shrink-0 rounded-md p-0.5 opacity-60 transition hover:opacity-100"
                                aria-label="Dismiss"
                            >
                                <X size={16} />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
}

export function useToast() {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToast must be used within a ToastProvider");
    return ctx;
}
