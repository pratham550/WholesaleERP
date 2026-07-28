import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

export default function Login() {
    const { login } = useAuth();
    const toast = useToast();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await login(username, password, rememberMe);
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Invalid username or password.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthCard
            title="Sign in"
            subtitle="Staff and customer accounts both sign in here."
            footer={
                <>
                    <Link to="/forgot-password" className="text-emerald-400 hover:text-emerald-300">
                        Forgot password?
                    </Link>
                    <span className="mx-2 text-slate-600">&middot;</span>
                    <span>
                        New customer?{" "}
                        <Link to="/register" className="text-emerald-400 hover:text-emerald-300">
                            Create an account
                        </Link>
                    </span>
                </>
            }
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    required
                    autoFocus
                />
                <input
                    type="password"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />
                <label className="flex items-center gap-2 text-sm text-slate-400">
                    <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                    Remember me on this device
                </label>
                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-emerald-600 py-3 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                    {submitting ? "Signing in..." : "Sign in"}
                </button>
            </form>
        </AuthCard>
    );
}
