import { useEffect, useState } from "react";
import Modal from "../ui/Modal";
import { useToast } from "../../context/ToastContext";
import { createCustomer, updateCustomer } from "../../services/customerService";

const EMPTY_FORM = { name: "", phone: "", email: "", address: "", credit_limit: "", outstanding: "" };

export default function CustomerModal({ open, onClose, onSuccess, customer = null }) {
    const toast = useToast();
    const isEdit = !!customer;
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;
        setForm(
            customer
                ? {
                      name: customer.name ?? "",
                      phone: customer.phone ?? "",
                      email: customer.email ?? "",
                      address: customer.address ?? "",
                      credit_limit: customer.credit_limit ?? "",
                      outstanding: customer.outstanding ?? "",
                  }
                : EMPTY_FORM
        );
    }, [open, customer]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                credit_limit: Number(form.credit_limit || 0),
                outstanding: Number(form.outstanding || 0),
            };
            if (isEdit) await updateCustomer(customer.id, payload);
            else await createCustomer(payload);
            toast.success(isEdit ? "Customer updated." : "Customer created.");
            onSuccess();
            onClose();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to save customer.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={isEdit ? "Edit Customer" : "Add Customer"}
            description="Manage wholesale account details and credit terms."
            footer={
                <>
                    <button onClick={onClose} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Cancel
                    </button>
                    <button type="submit" form="customer-form" disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60">
                        {saving ? "Saving..." : isEdit ? "Update Customer" : "Save Customer"}
                    </button>
                </>
            }
        >
            <form id="customer-form" onSubmit={handleSubmit} className="space-y-3">
                <input className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                <input className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                <input className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                <input className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                <input className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Credit Limit" type="number" step="0.01" value={form.credit_limit} onChange={(e) => setForm({ ...form, credit_limit: e.target.value })} />
                <input className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Outstanding" type="number" step="0.01" value={form.outstanding} onChange={(e) => setForm({ ...form, outstanding: e.target.value })} />
            </form>
        </Modal>
    );
}
