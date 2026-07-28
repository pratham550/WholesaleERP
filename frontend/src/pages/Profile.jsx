import { useEffect, useState } from "react";
import { useToast } from "../context/ToastContext";
import { changePassword } from "../services/authService";
import { getMyProfile, updateMyProfile } from "../services/customerService";

export default function Profile() {
    const toast = useToast();
    const [profile, setProfile] = useState(null);
    const [form, setForm] = useState({ name: "", phone: "", email: "", address: "" });
    const [pwForm, setPwForm] = useState({ current_password: "", new_password: "", confirm: "" });
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    useEffect(() => {
        getMyProfile().then((data) => {
            setProfile(data);
            setForm({ name: data.name, phone: data.phone || "", email: data.email || "", address: data.address || "" });
        });
    }, []);

    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setSavingProfile(true);
        try {
            await updateMyProfile(form);
            toast.success("Profile updated.");
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to update profile.");
        } finally {
            setSavingProfile(false);
        }
    };

    const handlePasswordSubmit = async (e) => {
        e.preventDefault();
        if (pwForm.new_password !== pwForm.confirm) {
            toast.error("New passwords do not match.");
            return;
        }
        setSavingPassword(true);
        try {
            await changePassword(pwForm.current_password, pwForm.new_password);
            toast.success("Password changed.");
            setPwForm({ current_password: "", new_password: "", confirm: "" });
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to change password.");
        } finally {
            setSavingPassword(false);
        }
    };

    if (!profile) {
        return <div className="text-slate-500">Loading profile...</div>;
    }

    const cardClass = "rounded-2xl border border-slate-100 bg-white p-6 shadow-[0_1px_3px_rgba(15,42,30,0.06)]";
    const inputClass = "w-full rounded-lg border border-slate-200 bg-white p-2.5 text-slate-800 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30";
    const buttonClass = "w-full rounded-lg bg-brand-700 py-2.5 font-bold text-white transition hover:bg-brand-800 active:scale-[0.99] disabled:opacity-60";

    return (
        <div className="space-y-6">
            <div className="flex items-center gap-3">
                <h1 className="text-2xl font-extrabold text-slate-900">My Profile</h1>
                <span className="h-1 w-10 rounded-full bg-gold-500" />
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                <div className={cardClass}>
                    <h2 className="mb-4 text-lg font-bold text-slate-900">Profile Details</h2>
                    <form onSubmit={handleProfileSubmit} className="space-y-3">
                        <input className={inputClass} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Name" required />
                        <input className={inputClass} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" />
                        <input className={inputClass} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" />
                        <input className={inputClass} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Address" />
                        <button type="submit" disabled={savingProfile} className={buttonClass}>
                            {savingProfile ? "Saving..." : "Save Profile"}
                        </button>
                    </form>
                </div>
                <div className={cardClass}>
                    <h2 className="mb-4 text-lg font-bold text-slate-900">Change Password</h2>
                    <form onSubmit={handlePasswordSubmit} className="space-y-3">
                        <input type="password" className={inputClass} value={pwForm.current_password} onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })} placeholder="Current password" required />
                        <input type="password" className={inputClass} value={pwForm.new_password} onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })} placeholder="New password" required minLength={6} />
                        <input type="password" className={inputClass} value={pwForm.confirm} onChange={(e) => setPwForm({ ...pwForm, confirm: e.target.value })} placeholder="Confirm new password" required minLength={6} />
                        <button type="submit" disabled={savingPassword} className={buttonClass}>
                            {savingPassword ? "Saving..." : "Change Password"}
                        </button>
                    </form>
                </div>
                <div className={`${cardClass} md:col-span-2`}>
                    <h2 className="mb-4 text-lg font-bold text-slate-900">Account Summary</h2>
                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                        <div className="rounded-xl bg-brand-50 p-4">
                            <div className="text-xs font-semibold uppercase tracking-wide text-brand-600">Credit Limit</div>
                            <div className="mt-1 text-xl font-extrabold text-slate-900">₹{Number(profile.credit_limit || 0).toLocaleString("en-IN")}</div>
                        </div>
                        <div className="rounded-xl bg-amber-50 p-4">
                            <div className="text-xs font-semibold uppercase tracking-wide text-amber-600">Outstanding</div>
                            <div className="mt-1 text-xl font-extrabold text-slate-900">₹{Number(profile.outstanding || 0).toLocaleString("en-IN")}</div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
