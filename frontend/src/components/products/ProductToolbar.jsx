import { Plus, Upload, Download, Search, RefreshCw } from "lucide-react";

export default function ProductToolbar({
    search,
    setSearch,
    onRefresh,
    onAdd,
    onImport
}) {

    return (

        <div className="bg-white rounded-xl shadow-md p-5 mb-6">

            <div className="flex flex-wrap justify-between items-center gap-4">

                <div className="flex flex-wrap gap-3">

                    <button
                        onClick={onAdd}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg transition"
                    >
                        <Plus size={18}/>
                        Add Product
                    </button>

                    <button
                        onClick={onImport}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg transition"
                    >
                        <Upload size={18}/>
                        Import CSV
                    </button>

                    <button
                        className="flex items-center gap-2 bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg transition"
                    >
                        <Download size={18}/>
                        Export CSV
                    </button>

                    <button
                        onClick={onRefresh}
                        className="flex items-center gap-2 bg-gray-700 hover:bg-black text-white px-5 py-2 rounded-lg transition"
                    >
                        <RefreshCw size={18}/>
                        Refresh
                    </button>

                </div>

                <div className="relative">

                    <Search
                        size={18}
                        className="absolute left-3 top-3 text-gray-400"
                    />

                    <input
                        type="text"
                        placeholder="Search Product..."
                        value={search}
                        onChange={(e)=>setSearch(e.target.value)}
                        className="border rounded-lg pl-10 pr-4 py-2 w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />

                </div>

            </div>

        </div>

    );

}