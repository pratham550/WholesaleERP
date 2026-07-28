import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const EMPTY_FORM = { username: "", password: "", name: "", email: "", phone: "", address: "" };

export default function Register() {
    const { registerCustomer } = useAuth();
    const toast = useToast();
    const [form, setForm] = useState(EMPTY_FORM);
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await registerCustomer(form);
            toast.success("Account created! Welcome aboard.");
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to create your account.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthCard
            title="Create your account"
            subtitle="Register to browse products and place orders."
            footer={
                <span>
                    Already have an account?{" "}
                    <Link to="/login" className="text-emerald-400 hover:text-emerald-300">
                        Sign in
                    </Link>
                </span>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-3">
                <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Full Name / Business Name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                />
                <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Choose a username"
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    required
                    minLength={3}
                />
                <input
                    type="password"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Password (min 6 characters)"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    required
                    minLength={6}
                />
                <input
                    type="email"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Email (optional)"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                />
                <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Phone (optional)"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                />
                <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Address (optional)"
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                />
                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-emerald-600 py-3 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                    {submitting ? "Creating account..." : "Create account"}
                </button>
            </form>
        </AuthCard>
    );
}
