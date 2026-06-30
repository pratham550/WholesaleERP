import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  Users,
  ShoppingCart,
  Warehouse,
  BarChart3,
  Settings
} from "lucide-react";

const menu = [

  {
    title: "Dashboard",
    icon: LayoutDashboard,
    path: "/"
  },

  {
    title: "Products",
    icon: Package,
    path: "/products"
  },

  {
    title: "Customers",
    icon: Users,
    path: "/customers"
  },

  {
    title: "Orders",
    icon: ShoppingCart,
    path: "/orders"
  },

  {
    title: "Inventory",
    icon: Warehouse,
    path: "/inventory"
  },

  {
    title: "Reports",
    icon: BarChart3,
    path: "/reports"
  },

  {
    title: "Settings",
    icon: Settings,
    path: "/settings"
  }

];

export default function Sidebar() {

  return (

    <aside className="w-64 bg-slate-900 text-white">

      <div className="text-2xl font-bold p-6">

        WholesaleERP

      </div>

      <nav className="px-3">

        {

          menu.map(item => {

            const Icon = item.icon;

            return (

              <NavLink
                key={item.title}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-lg px-4 py-3 mb-2 transition ${
                    isActive
                      ? "bg-blue-600"
                      : "hover:bg-slate-800"
                  }`
                }
              >

                <Icon size={18} />

                {item.title}

              </NavLink>

            );

          })

        }

      </nav>

    </aside>

  );

}