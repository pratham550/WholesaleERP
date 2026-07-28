import { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../components/auth/AuthCard";
import { forgotPassword } from "../services/authService";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const data = await forgotPassword(email);
            setResult(data);
        } catch {
            setResult({ message: "Something went wrong. Please try again." });
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <AuthCard
            title="Forgot password"
            subtitle="Enter your account email and we'll help you reset it."
            footer={
                <Link to="/login" className="text-emerald-400 hover:text-emerald-300">
                    Back to sign in
                </Link>
            }
        >
            {result ? (
                <div className="space-y-3 text-sm text-slate-300">
                    <p>{result.message}</p>
                    {result.reset_url && (
                        <a
                            href={result.reset_url}
                            className="block break-all rounded-lg border border-emerald-800 bg-emerald-950 p-3 text-emerald-300 hover:bg-emerald-900"
                        >
                            {result.reset_url}
                        </a>
                    )}
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <input
                        type="email"
                        className="w-full rounded-lg border border-slate-700 bg-slate-800 p-3 text-white placeholder-slate-500 outline-none focus:ring-2 focus:ring-emerald-500"
                        placeholder="Account email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        autoFocus
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full rounded-lg bg-emerald-600 py-3 font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
                    >
                        {submitting ? "Sending..." : "Send reset link"}
                    </button>
                </form>
            )}
        </AuthCard>
    );
}
