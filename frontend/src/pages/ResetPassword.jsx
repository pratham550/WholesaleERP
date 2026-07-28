import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import { useToast } from "../context/ToastContext";
import { resetPassword } from "../services/authService";

export default function ResetPassword() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token") || "";
    const navigate = useNavigate();
    const toast = useToast();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (password !== confirmPassword) {
            toast.error("Passwords do not match.");
            return;
        }
        setSubmitting(true);
        try {
            await resetPassword(token, password);
            toast.success("Password reset. Please sign in.");
            navigate("/login", { replace: true });
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to reset password. The link may have expired.");
        } finally {
            setSubmitting(false);
        }
    };

    if (!token) {
        return (
            <AuthCard title="Invalid link" subtitle="This password reset link is missing its token.">
                <Link to="/forgot-password" className="text-emerald-400 hover:text-emerald-300">
                    Request a new link
                </Link>
            </AuthCard>
        );
    }

    return (
        <AuthCard title="Reset password" subtitle="Choose a new password for your account.">
            <form onSubmit={handleSubmit} className="space-y-4">
                <input
                    type="password"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="New password (min 6 characters)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoFocus
                />
                <input
                    type="password"
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Confirm new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                    minLength={6}
                />
                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full rounded-lg bg-emerald-600 py-3 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                    {submitting ? "Resetting..." : "Reset password"}
                </button>
            </form>
        </AuthCard>
    );
}
