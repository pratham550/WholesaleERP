import { useEffect, useState } from "react";
import { Paperclip } from "lucide-react";
import Modal from "../ui/Modal";
import { useToast } from "../../context/ToastContext";
import { createBill, updateBill, uploadBillFile } from "../../services/billService";
import { getCustomers } from "../../services/customerService";

const EMPTY_FORM = {
    bill_type: "supplier",
    party_name: "",
    customer_id: "",
    bill_number: "",
    amount: "",
    amount_paid: "",
    bill_date: "",
    due_date: "",
    notes: "",
};

// The model stores bill_date/due_date as datetime; the API accepts a plain YYYY-MM-DD string.
function toDateInput(value) {
    if (!value) return "";
    return String(value).slice(0, 10);
}

const inputClass =
    "w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800";

export default function BillModal({ open, onClose, onSuccess, bill = null }) {
    const toast = useToast();
    const isEdit = !!bill;
    const [form, setForm] = useState(EMPTY_FORM);
    const [file, setFile] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;
        setFile(null);
        setForm(
            bill
                ? {
                      bill_type: bill.bill_type ?? "supplier",
                      party_name: bill.party_name ?? "",
                      customer_id: bill.customer_id ?? "",
                      bill_number: bill.bill_number ?? "",
                      amount: bill.amount ?? "",
                      amount_paid: bill.amount_paid ?? "",
                      bill_date: toDateInput(bill.bill_date),
                      due_date: toDateInput(bill.due_date),
                      notes: bill.notes ?? "",
                  }
                : EMPTY_FORM
        );
    }, [open, bill]);

    // Load customers once so customer invoices can be linked to a real account.
    useEffect(() => {
        if (!open) return;
        getCustomers({ page: 1, page_size: 1000 })
            .then((data) => setCustomers(data.items || []))
            .catch(() => setCustomers([]));
    }, [open]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                bill_type: form.bill_type,
                party_name: form.party_name || "",
                customer_id: form.bill_type === "customer" && form.customer_id ? Number(form.customer_id) : null,
                bill_number: form.bill_number || "",
                amount: Number(form.amount || 0),
                amount_paid: Number(form.amount_paid || 0),
                bill_date: form.bill_date || null,
                due_date: form.due_date || null,
                notes: form.notes || "",
            };
            const saved = isEdit ? await updateBill(bill.id, payload) : await createBill(payload);
            if (file) {
                await uploadBillFile(saved.id, file);
            }
            toast.success(isEdit ? "Bill updated." : "Bill created.");
            onSuccess();
            onClose();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to save bill.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            size="lg"
            title={isEdit ? "Edit Bill" : "Add Bill"}
            description="Record a supplier bill (payable) or a customer invoice (receivable)."
            footer={
                <>
                    <button onClick={onClose} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Cancel
                    </button>
                    <button type="submit" form="bill-form" disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60">
                        {saving ? "Saving..." : isEdit ? "Update Bill" : "Save Bill"}
                    </button>
                </>
            }
        >
            <form id="bill-form" onSubmit={handleSubmit} className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm">
                        <span className="mb-1 block text-slate-500 dark:text-slate-400">Bill Type</span>
                        <select className={inputClass} value={form.bill_type} onChange={(e) => setForm({ ...form, bill_type: e.target.value })}>
                            <option value="supplier">Supplier bill (we owe)</option>
                            <option value="customer">Customer invoice (owed to us)</option>
                        </select>
                    </label>
                    {form.bill_type === "customer" ? (
                        <label className="text-sm">
                            <span className="mb-1 block text-slate-500 dark:text-slate-400">Customer</span>
                            <select className={inputClass} value={form.customer_id} onChange={(e) => setForm({ ...form, customer_id: e.target.value })}>
                                <option value="">Select customer…</option>
                                {customers.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </label>
                    ) : (
                        <label className="text-sm">
                            <span className="mb-1 block text-slate-500 dark:text-slate-400">Supplier / Party</span>
                            <input className={inputClass} placeholder="Supplier name" value={form.party_name} onChange={(e) => setForm({ ...form, party_name: e.target.value })} />
                        </label>
                    )}
                </div>

                <label className="block text-sm">
                    <span className="mb-1 block text-slate-500 dark:text-slate-400">Bill / Invoice Number</span>
                    <input className={inputClass} placeholder="e.g. INV-1001" value={form.bill_number} onChange={(e) => setForm({ ...form, bill_number: e.target.value })} />
                </label>

                <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm">
                        <span className="mb-1 block text-slate-500 dark:text-slate-400">Amount (₹)</span>
                        <input className={inputClass} type="number" step="0.01" min="0" placeholder="0.00" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
                    </label>
                    <label className="text-sm">
                        <span className="mb-1 block text-slate-500 dark:text-slate-400">Amount Paid (₹)</span>
                        <input className={inputClass} type="number" step="0.01" min="0" placeholder="0.00" value={form.amount_paid} onChange={(e) => setForm({ ...form, amount_paid: e.target.value })} />
                    </label>
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <label className="text-sm">
                        <span className="mb-1 block text-slate-500 dark:text-slate-400">Bill Date</span>
                        <input className={inputClass} type="date" value={form.bill_date} onChange={(e) => setForm({ ...form, bill_date: e.target.value })} />
                    </label>
                    <label className="text-sm">
                        <span className="mb-1 block text-slate-500 dark:text-slate-400">Due Date</span>
                        <input className={inputClass} type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
                    </label>
                </div>

                <label className="block text-sm">
                    <span className="mb-1 block text-slate-500 dark:text-slate-400">Notes</span>
                    <textarea className={inputClass} rows={2} placeholder="Optional notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
                </label>

                <label className="block text-sm">
                    <span className="mb-1 flex items-center gap-1.5 text-slate-500 dark:text-slate-400"><Paperclip size={14} /> Attach bill (PDF / image)</span>
                    <input className={inputClass} type="file" accept=".pdf,image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                    {isEdit && bill?.file_url && !file && (
                        <span className="mt-1 block text-xs text-slate-400">A file is already attached. Choosing a new one replaces it.</span>
                    )}
                </label>
            </form>
        </Modal>
    );
}
