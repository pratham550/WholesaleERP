import { Download, FileSpreadsheet, Plus, RefreshCw, Search, Upload } from "lucide-react";

export default function ProductToolbar({
    search,
    setSearch,
    onRefresh,
    onAdd,
    onImportCSV,
    onImportExcel,
    onExportCSV,
    onExportExcel,
    category,
    setCategory,
    categories = [],
    brand,
    setBrand,
    brands = [],
    stockFilter,
    setStockFilter,
    selectedCount = 0,
    onBulkDelete = null,
    onBulkPriceUpdate = null,
}) {
    return (
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white/90 p-5 shadow-sm backdrop-blur transition-colors duration-200 dark:border-slate-700 dark:bg-slate-900/80">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap gap-3">
                    <button onClick={onAdd} className="flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-white transition hover:bg-emerald-700">
                        <Plus size={18} /> Add Product
                    </button>
                    <button onClick={onImportCSV} className="flex items-center gap-2 rounded-lg bg-green-600 px-5 py-2 text-white transition hover:bg-green-700">
                        <Upload size={18} /> Import CSV
                    </button>
                    <button onClick={onImportExcel} className="flex items-center gap-2 rounded-lg bg-emerald-700 px-5 py-2 text-white transition hover:bg-emerald-800">
                        <FileSpreadsheet size={18} /> Import Excel
                    </button>
                    <button onClick={onExportCSV} className="flex items-center gap-2 rounded-lg bg-orange-500 px-5 py-2 text-white transition hover:bg-orange-600">
                        <Download size={18} /> Export CSV
                    </button>
                    <button onClick={onExportExcel} className="flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-2 text-white transition hover:bg-amber-700">
                        <FileSpreadsheet size={18} /> Export Excel
                    </button>
                    <button onClick={onRefresh} className="flex items-center gap-2 rounded-lg bg-slate-700 px-5 py-2 text-white transition hover:bg-black">
                        <RefreshCw size={18} /> Refresh
                    </button>
                </div>
                <div className="relative">
                    <Search size={18} className="absolute left-3 top-3 text-slate-400" />
                    <input
                        type="text"
                        placeholder="Search Products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-72 rounded-lg border border-slate-200 bg-slate-50 py-2 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                    <option value="">All Categories</option>
                    {categories.map((c) => (
                        <option key={c} value={c}>
                            {c}
                        </option>
                    ))}
                </select>
                <select
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                    <option value="">All Brands</option>
                    {brands.map((b) => (
                        <option key={b} value={b}>
                            {b}
                        </option>
                    ))}
                </select>
                <select
                    value={stockFilter}
                    onChange={(e) => setStockFilter(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                    <option value="">All Stock Levels</option>
                    <option value="in_stock">In Stock</option>
                    <option value="low_stock">Low Stock</option>
                    <option value="out_of_stock">Out of Stock</option>
                </select>
            </div>
            {selectedCount > 0 && (
                <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="text-sm text-slate-600 dark:text-slate-300">{selectedCount} selected</div>
                    <div className="flex gap-2">
                        <button onClick={() => onBulkPriceUpdate && onBulkPriceUpdate()} className="rounded-lg bg-yellow-500 px-4 py-2 text-white">
                            Bulk Price
                        </button>
                        <button onClick={() => onBulkDelete && onBulkDelete()} className="rounded-lg bg-red-600 px-4 py-2 text-white">
                            Bulk Delete
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
