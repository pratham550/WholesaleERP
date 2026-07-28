export default function AuthCard({ title, subtitle, children, footer }) {
    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-emerald-600 via-green-600 to-lime-600 px-4 py-10">
            {/* playful floating grocery emojis */}
            <div className="pointer-events-none absolute inset-0 select-none text-white/10">
                <span className="animate-floaty absolute left-[8%] top-[15%] text-7xl">🥬</span>
                <span className="animate-floaty absolute right-[10%] top-[22%] text-6xl" style={{ animationDelay: "0.8s" }}>🪔</span>
                <span className="animate-floaty absolute left-[14%] bottom-[16%] text-6xl" style={{ animationDelay: "1.4s" }}>🥥</span>
                <span className="animate-floaty absolute right-[14%] bottom-[12%] text-7xl" style={{ animationDelay: "0.4s" }}>🍚</span>
            </div>

            <div className="animate-fade-up relative w-full max-w-md rounded-3xl border border-white/10 bg-slate-900/85 p-8 shadow-2xl backdrop-blur-xl">
                <div className="mb-5 flex flex-col items-center">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-lime-400 text-3xl shadow-lg">
                        🛒
                    </span>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.3em] text-emerald-300">POOJA TRADERS</p>
                </div>
                <h1 className="text-center text-2xl font-bold text-white">{title}</h1>
                {subtitle && <p className="mt-2 text-center text-sm text-slate-400">{subtitle}</p>}
                <div className="mt-6">{children}</div>
                {footer && <div className="mt-6 text-center text-sm text-slate-400">{footer}</div>}
            </div>
        </div>
    );
}
