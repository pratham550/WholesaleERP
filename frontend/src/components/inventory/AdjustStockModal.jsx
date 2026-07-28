import { useState } from "react";
import Modal from "../ui/Modal";
import { useToast } from "../../context/ToastContext";
import { adjustStock } from "../../services/inventoryService";

const REASONS = [
    { value: "adjustment", label: "Manual Adjustment" },
    { value: "damaged", label: "Damaged Stock" },
    { value: "expired", label: "Expired Stock" },
    { value: "opening_balance", label: "Opening Balance" },
];

export default function AdjustStockModal({ open, onClose, products, onSuccess }) {
    const toast = useToast();
    const [productId, setProductId] = useState("");
    const [mode, setMode] = useState("delta");
    const [value, setValue] = useState("");
    const [reason, setReason] = useState("adjustment");
    const [notes, setNotes] = useState("");
    const [saving, setSaving] = useState(false);

    const reset = () => {
        setProductId("");
        setMode("delta");
        setValue("");
        setReason("adjustment");
        setNotes("");
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!productId) {
            toast.error("Select a product.");
            return;
        }
        const num = Number(value);
        if (Number.isNaN(num)) {
            toast.error("Enter a valid quantity.");
            return;
        }
        setSaving(true);
        try {
            const payload = {
                product_id: Number(productId),
                reason,
                notes,
                ...(mode === "delta" ? { delta: num } : { new_quantity: num }),
            };
            await adjustStock(payload);
            toast.success("Stock adjusted.");
            reset();
            onSuccess();
            onClose();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to adjust stock.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Adjust Stock"
            description="Record damaged/expired stock, opening balances, or manual corrections."
            footer={
                <>
                    <button onClick={onClose} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Cancel
                    </button>
                    <button type="submit" form="adjust-stock-form" disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60">
                        {saving ? "Saving..." : "Apply"}
                    </button>
                </>
            }
        >
            <form id="adjust-stock-form" onSubmit={handleSubmit} className="space-y-3">
                <select
                    className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    value={productId}
                    onChange={(e) => setProductId(e.target.value)}
                    required
                >
                    <option value="">Select product...</option>
                    {products.map((p) => (
                        <option key={p.id} value={p.id}>
                            {p.name} (current: {p.current_stock})
                        </option>
                    ))}
                </select>

                <div className="flex gap-4 text-sm">
                    <label className="flex items-center gap-2">
                        <input type="radio" checked={mode === "delta"} onChange={() => setMode("delta")} />
                        Adjust by amount (+/-)
                    </label>
                    <label className="flex items-center gap-2">
                        <input type="radio" checked={mode === "set"} onChange={() => setMode("set")} />
                        Set exact quantity
                    </label>
                </div>

                <input
                    type="number"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={mode === "delta" ? "e.g. -5 or 20" : "e.g. 100"}
                    className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    required
                />

                <select
                    className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                >
                    {REASONS.map((r) => (
                        <option key={r.value} value={r.value}>
                            {r.label}
                        </option>
                    ))}
                </select>

                <textarea
                    className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    placeholder="Notes (optional)"
                    rows="2"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                />
            </form>
        </Modal>
    );
}
