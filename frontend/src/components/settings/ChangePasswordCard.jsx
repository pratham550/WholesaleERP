import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import { changePassword } from "../../services/authService";

export default function ChangePasswordCard() {
    const toast = useToast();
    const [form, setForm] = useState({ current_password: "", new_password: "", confirm: "" });
    const [saving, setSaving] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (form.new_password !== form.confirm) {
            toast.error("New passwords do not match.");
            return;
        }
        setSaving(true);
        try {
            await changePassword(form.current_password, form.new_password);
            toast.success("Password changed successfully.");
            setForm({ current_password: "", new_password: "", confirm: "" });
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to change password.");
        } finally {
            setSaving(false);
        }
    };

    const inputClass =
        "w-full rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100";

    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">Change Password</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Update the password for your own account.</p>
            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
                <input
                    type="password"
                    className={inputClass}
                    placeholder="Current password"
                    value={form.current_password}
                    onChange={(e) => setForm({ ...form, current_password: e.target.value })}
                    required
                />
                <input
                    type="password"
                    className={inputClass}
                    placeholder="New password"
                    value={form.new_password}
                    onChange={(e) => setForm({ ...form, new_password: e.target.value })}
                    required
                    minLength={6}
                />
                <input
                    type="password"
                    className={inputClass}
                    placeholder="Confirm new password"
                    value={form.confirm}
                    onChange={(e) => setForm({ ...form, confirm: e.target.value })}
                    required
                    minLength={6}
                />
                <button
                    type="submit"
                    disabled={saving}
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                    {saving ? "Saving..." : "Change Password"}
                </button>
            </form>
        </div>
    );
}
