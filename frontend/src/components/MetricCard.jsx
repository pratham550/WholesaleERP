import { TrendingUp } from "lucide-react";

// Maps the legacy `color="bg-<hue>-500"` prop to a matching gradient + soft tint so cards
// look vibrant without every caller needing to change.
const HUE_STYLES = {
    "bg-blue-500": { grad: "from-blue-500 to-indigo-500", tint: "bg-blue-50 dark:bg-blue-950/40" },
    "bg-green-500": { grad: "from-green-500 to-emerald-500", tint: "bg-green-50 dark:bg-green-950/40" },
    "bg-emerald-500": { grad: "from-emerald-500 to-teal-500", tint: "bg-emerald-50 dark:bg-emerald-950/40" },
    "bg-orange-500": { grad: "from-orange-500 to-amber-500", tint: "bg-orange-50 dark:bg-orange-950/40" },
    "bg-amber-500": { grad: "from-amber-500 to-yellow-500", tint: "bg-amber-50 dark:bg-amber-950/40" },
    "bg-red-500": { grad: "from-red-500 to-rose-500", tint: "bg-red-50 dark:bg-red-950/40" },
    "bg-purple-500": { grad: "from-purple-500 to-fuchsia-500", tint: "bg-purple-50 dark:bg-purple-950/40" },
    "bg-violet-500": { grad: "from-violet-500 to-purple-500", tint: "bg-violet-50 dark:bg-violet-950/40" },
};

export default function MetricCard({ title, value, color = "bg-emerald-500", icon: Icon = TrendingUp }) {
    const style = HUE_STYLES[color] || HUE_STYLES["bg-emerald-500"];
    return (
        <div className={`card-hover relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-slate-900`}>
            <div className={`pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full ${style.tint}`} />
            <div className="relative flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
                    <h2 className="mt-3 text-3xl font-bold text-slate-900 dark:text-slate-100">{value}</h2>
                </div>
                <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${style.grad} text-white shadow-md`}>
                    <Icon size={18} />
                </div>
            </div>
        </div>
    );
}
