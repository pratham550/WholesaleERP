import { useState } from "react";
import Modal from "../ui/Modal";
import { useToast } from "../../context/ToastContext";
import { bulkUpdate } from "../../services/productService";

export default function BulkPriceModal({ open, onClose, selectedIds, onSuccess }) {
    const toast = useToast();
    const [mode, setMode] = useState("percent");
    const [value, setValue] = useState("");
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const num = Number(value);
        if (Number.isNaN(num)) {
            toast.error("Enter a valid number.");
            return;
        }
        setSaving(true);
        try {
            const res =
                mode === "percent"
                    ? await bulkUpdate(selectedIds, {}, num)
                    : await bulkUpdate(selectedIds, { selling_price: num });
            toast.success(`Updated ${res.updated} product(s).`);
            onSuccess();
            onClose();
            setValue("");
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Bulk update failed.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Bulk Update Selling Price"
            description={`Applies to ${selectedIds.length} selected product(s).`}
            size="sm"
            footer={
                <>
                    <button onClick={onClose} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Cancel
                    </button>
                    <button type="submit" form="bulk-price-form" disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60">
                        {saving ? "Applying..." : "Apply"}
                    </button>
                </>
            }
        >
            <form id="bulk-price-form" onSubmit={handleSubmit} className="space-y-4">
                <div className="flex gap-4 text-sm">
                    <label className="flex items-center gap-2">
                        <input type="radio" checked={mode === "percent"} onChange={() => setMode("percent")} />
                        Percentage change
                    </label>
                    <label className="flex items-center gap-2">
                        <input type="radio" checked={mode === "fixed"} onChange={() => setMode("fixed")} />
                        Fixed selling price
                    </label>
                </div>
                <input
                    type="number"
                    step="0.01"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    placeholder={mode === "percent" ? "e.g. 10 or -5" : "e.g. 120"}
                    className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                    required
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                    {mode === "percent"
                        ? "Positive increases price, negative decreases it, e.g. -5 lowers selling price by 5%."
                        : "Sets the selling price to this exact value for all selected products."}
                </p>
            </form>
        </Modal>
    );
}
