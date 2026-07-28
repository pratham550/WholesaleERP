import { ClipboardList, LogOut, Store, UserRound } from "lucide-react";
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const NAV = [
    { to: "/shop", label: "Shop", icon: Store, end: true },
    { to: "/my-orders", label: "My Orders", icon: ClipboardList },
    { to: "/profile", label: "Profile", icon: UserRound },
];

export default function CustomerLayout() {
    const { user, logout } = useAuth();

    const navLinkClass = ({ isActive }) =>
        `flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition ${
            isActive ? "bg-white text-brand-700 shadow-sm" : "text-white/85 hover:bg-white/10 hover:text-white"
        }`;

    return (
        <div className="min-h-screen bg-[#f8f9fa] text-slate-900">
            <header className="sticky top-0 z-40 border-b border-brand-800/40 bg-brand-700 shadow-sm">
                <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-3">
                    <div className="flex items-center gap-3">
                        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 text-brand-900 shadow-md">
                            <Store size={22} strokeWidth={2.4} />
                        </span>
                        <div className="leading-tight">
                            <div className="text-lg font-extrabold tracking-tight text-white">POOJA TRADERS</div>
                            <div className="text-xs font-medium text-gold-300">Fresh groceries & pooja essentials</div>
                        </div>
                    </div>
                    <nav className="flex items-center gap-1.5">
                        {NAV.map(({ to, label, icon: Icon, end }) => (
                            <NavLink key={to} to={to} end={end} className={navLinkClass}>
                                <Icon size={16} /> {label}
                            </NavLink>
                        ))}
                    </nav>
                    <div className="flex items-center gap-3">
                        <span className="hidden text-sm font-medium text-white sm:inline">{user?.full_name || user?.username}</span>
                        <button
                            onClick={logout}
                            className="flex items-center gap-1 rounded-full bg-white/10 px-3 py-2 text-sm font-medium text-white transition hover:bg-white/20"
                        >
                            <LogOut size={14} /> Logout
                        </button>
                    </div>
                </div>
            </header>
            <main className="mx-auto max-w-6xl px-4 py-8">
                <Outlet />
            </main>
        </div>
    );
}
