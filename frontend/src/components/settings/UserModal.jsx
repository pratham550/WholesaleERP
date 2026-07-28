import { useEffect, useState } from "react";
import Modal from "../ui/Modal";
import { useToast } from "../../context/ToastContext";
import { createUser, updateUser } from "../../services/userService";

const ROLES = ["admin", "manager", "sales", "warehouse"];
const EMPTY_FORM = { username: "", password: "", full_name: "", email: "", role: "sales", is_active: true };

export default function UserModal({ open, onClose, onSuccess, user = null }) {
    const toast = useToast();
    const isEdit = !!user;
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;
        setForm(
            user
                ? { username: user.username, password: "", full_name: user.full_name || "", email: user.email || "", role: user.role, is_active: user.is_active }
                : EMPTY_FORM
        );
    }, [open, user]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            if (isEdit) {
                const payload = { full_name: form.full_name, email: form.email, role: form.role, is_active: form.is_active };
                if (form.password) payload.password = form.password;
                await updateUser(user.id, payload);
                toast.success("User updated.");
            } else {
                await createUser({ username: form.username, password: form.password, full_name: form.full_name, email: form.email, role: form.role });
                toast.success("Staff account created.");
            }
            onSuccess();
            onClose();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to save user.");
        } finally {
            setSaving(false);
        }
    };

    const inputClass = "w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={isEdit ? "Edit Staff Account" : "Add Staff Account"}
            footer={
                <>
                    <button onClick={onClose} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Cancel
                    </button>
                    <button type="submit" form="user-form" disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60">
                        {saving ? "Saving..." : isEdit ? "Update" : "Create"}
                    </button>
                </>
            }
        >
            <form id="user-form" onSubmit={handleSubmit} className="space-y-3">
                <input
                    className={inputClass}
                    placeholder="Username"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    required
                    disabled={isEdit}
                    minLength={3}
                />
                <input
                    type="password"
                    className={inputClass}
                    placeholder={isEdit ? "New password (leave blank to keep current)" : "Password"}
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required={!isEdit}
                    minLength={6}
                />
                <input
                    className={inputClass}
                    placeholder="Full name"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                />
                <input
                    type="email"
                    className={inputClass}
                    placeholder="Email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
                <select className={inputClass} value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                    {ROLES.map((r) => (
                        <option key={r} value={r}>
                            {r.charAt(0).toUpperCase() + r.slice(1)}
                        </option>
                    ))}
                </select>
                {isEdit && (
                    <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
                        <input type="checkbox" checked={form.is_active} onChange={(e) => setForm({ ...form, is_active: e.target.checked })} />
                        Account active
                    </label>
                )}
            </form>
        </Modal>
    );
}
