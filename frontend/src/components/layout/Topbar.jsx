import { Bell, Search } from "lucide-react";

export default function Topbar() {

  return (

    <header className="bg-white border-b h-16 flex items-center justify-between px-6">

      <div className="flex items-center gap-3">

        <Search size={18} />

        <input
          className="outline-none"
          placeholder="Search products..."
        />

      </div>

      <div className="flex items-center gap-5">

        <Bell />

        <div className="font-medium">

          Pratham

        </div>

      </div>

    </header>

  );

}