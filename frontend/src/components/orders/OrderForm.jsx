import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import { createOrder } from "../../services/orderService";

export default function OrderForm({ customers, products, onCreated }) {
    const toast = useToast();
    const [customerId, setCustomerId] = useState("");
    const [notes, setNotes] = useState("");
    const [items, setItems] = useState([{ product_id: "", quantity: 1 }]);
    const [saving, setSaving] = useState(false);

    const productById = (id) => products.find((p) => p.id === Number(id));

    const updateItem = (index, patch) => {
        setItems((current) => current.map((item, i) => (i === index ? { ...item, ...patch } : item)));
    };

    const addRow = () => setItems((current) => [...current, { product_id: "", quantity: 1 }]);
    const removeRow = (index) => setItems((current) => current.filter((_, i) => i !== index));

    const total = items.reduce((sum, item) => {
        const product = productById(item.product_id);
        return sum + (product ? product.selling_price * Number(item.quantity || 0) : 0);
    }, 0);

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validItems = items.filter((item) => item.product_id && Number(item.quantity) > 0);
        if (validItems.length === 0) {
            toast.error("Add at least one product line.");
            return;
        }
        setSaving(true);
        try {
            await createOrder({
                customer_id: customerId ? Number(customerId) : null,
                notes,
                items: validItems.map((item) => ({ product_id: Number(item.product_id), quantity: Number(item.quantity) })),
            });
            toast.success("Order created.");
            setCustomerId("");
            setNotes("");
            setItems([{ product_id: "", quantity: 1 }]);
            onCreated();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to create order.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <select
                className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                value={customerId}
                onChange={(e) => setCustomerId(e.target.value)}
            >
                <option value="">Walk-in / no customer</option>
                {customers.map((c) => (
                    <option key={c.id} value={c.id}>
                        {c.name}
                    </option>
                ))}
            </select>

            <div className="space-y-2">
                {items.map((item, index) => {
                    const product = productById(item.product_id);
                    const lineTotal = product ? product.selling_price * Number(item.quantity || 0) : 0;
                    return (
                        <div key={index} className="flex items-center gap-2">
                            <select
                                className="flex-1 rounded-lg border border-slate-200 p-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                                value={item.product_id}
                                onChange={(e) => updateItem(index, { product_id: e.target.value })}
                            >
                                <option value="">Select product...</option>
                                {products.map((p) => (
                                    <option key={p.id} value={p.id} disabled={p.current_stock <= 0}>
                                        {p.name} (₹{p.selling_price}, stock {p.current_stock})
                                    </option>
                                ))}
                            </select>
                            <input
                                type="number"
                                min="1"
                                className="w-20 rounded-lg border border-slate-200 p-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                                value={item.quantity}
                                onChange={(e) => updateItem(index, { quantity: e.target.value })}
                            />
                            <span className="w-24 shrink-0 text-right text-sm text-slate-600 dark:text-slate-300">₹{lineTotal.toLocaleString()}</span>
                            <button
                                type="button"
                                onClick={() => removeRow(index)}
                                disabled={items.length === 1}
                                className="rounded-md p-2 text-red-500 hover:bg-red-50 disabled:opacity-30 dark:hover:bg-red-950"
                            >
                                <Trash2 size={16} />
                            </button>
                        </div>
                    );
                })}
                <button type="button" onClick={addRow} className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700">
                    <Plus size={16} /> Add line
                </button>
            </div>

            <textarea
                className="w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800"
                placeholder="Notes"
                rows="2"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
            />

            <div className="flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-700">
                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">Order Total</span>
                <span className="text-lg font-semibold text-slate-900 dark:text-slate-100">₹ {total.toLocaleString()}</span>
            </div>

            <button type="submit" disabled={saving} className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-white transition hover:bg-emerald-700 disabled:opacity-60">
                {saving ? "Creating..." : "Create Order"}
            </button>
        </form>
    );
}
