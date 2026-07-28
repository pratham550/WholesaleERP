import { NavLink } from "react-router-dom";
import { BarChart3, LayoutDashboard, Package, Receipt, Settings, ShoppingCart, Users, Warehouse } from "lucide-react";
import { useAuth } from "../../context/AuthContext";

const menu = [
  { title: "Dashboard", icon: LayoutDashboard, path: "/", roles: ["admin", "manager", "sales", "warehouse"] },
  { title: "Products", icon: Package, path: "/products", roles: ["admin", "manager", "sales", "warehouse"] },
  { title: "Customers", icon: Users, path: "/customers", roles: ["admin", "manager", "sales"] },
  { title: "Orders", icon: ShoppingCart, path: "/orders", roles: ["admin", "manager", "sales", "warehouse"] },
  { title: "Inventory", icon: Warehouse, path: "/inventory", roles: ["admin", "manager", "warehouse"] },
  { title: "Bills", icon: Receipt, path: "/bills", roles: ["admin", "manager", "sales"] },
  { title: "Reports", icon: BarChart3, path: "/reports", roles: ["admin", "manager"] },
  { title: "Settings", icon: Settings, path: "/settings", roles: ["admin"] },
];

export default function Sidebar() {
  const { user } = useAuth();
  const visibleMenu = menu.filter((item) => !user || item.roles.includes(user.role));

  return (
    <aside className="hidden w-64 shrink-0 flex-col bg-gradient-to-b from-emerald-950 via-slate-950 to-slate-950 text-white lg:flex">
      <div className="px-6 py-7">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-lime-400 text-2xl shadow-lg">🛒</span>
          <div className="leading-tight">
            <p className="text-[10px] uppercase tracking-[0.3em] text-emerald-300">Pooja Traders</p>
            <h2 className="text-xl font-bold">Inventory OS</h2>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {visibleMenu.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.title}
              to={item.path}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-4 py-3 font-medium transition ${
                  isActive
                    ? "bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg shadow-emerald-900/40"
                    : "text-slate-300 hover:bg-white/5 hover:text-white"
                }`
              }
            >
              <Icon size={18} className="transition group-hover:scale-110" />
              {item.title}
            </NavLink>
          );
        })}
      </nav>
      <div className="px-6 py-5 text-xs text-slate-500">
        <span className="text-emerald-400">●</span> System online
      </div>
    </aside>
  );
}
