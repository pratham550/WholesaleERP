import { Pencil, QrCode, ScanBarcode, Trash2 } from "lucide-react";
import { getBarcodeUrl, getQRCodeUrl, resolveImageUrl } from "../../services/productService";
import { getCategoryIcon } from "../../lib/categoryMeta";

export default function ProductTable({
    products,
    selectedIds = [],
    setSelectedIds = () => {},
    onEdit = () => {},
    onDelete = () => {},
    sortBy,
    sortOrder,
    onSort = () => {},
}) {
    const allSelected = products.length > 0 && products.every((p) => selectedIds.includes(p.id));
    const toggleAll = () => {
        if (allSelected) setSelectedIds([]);
        else setSelectedIds(products.map((p) => p.id));
    };
    const toggleOne = (id) => {
        if (selectedIds.includes(id)) setSelectedIds(selectedIds.filter((x) => x !== id));
        else setSelectedIds([...selectedIds, id]);
    };

    const SortableHeader = ({ field, children }) => (
        <th
            className="cursor-pointer select-none px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300"
            onClick={() => onSort(field)}
        >
            {children}
            {sortBy === field && <span className="ml-1">{sortOrder === "asc" ? "▲" : "▼"}</span>}
        </th>
    );

    return (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-700">
            <table className="min-w-full divide-y divide-slate-200 text-sm dark:divide-slate-700">
                <thead className="bg-slate-50 dark:bg-slate-800">
                    <tr>
                        <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">
                            <input type="checkbox" checked={allSelected} onChange={toggleAll} />
                        </th>
                        <SortableHeader field="name">Product</SortableHeader>
                        <SortableHeader field="category">Category</SortableHeader>
                        <SortableHeader field="purchase_price">Purchase</SortableHeader>
                        <SortableHeader field="selling_price">Selling</SortableHeader>
                        <SortableHeader field="current_stock">Stock</SortableHeader>
                        <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Codes</th>
                        <th className="px-4 py-3 text-left font-medium text-slate-600 dark:text-slate-300">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800 dark:bg-slate-900">
                    {products.length === 0 ? (
                        <tr>
                            <td colSpan="8" className="px-4 py-8 text-center text-slate-500 dark:text-slate-400">
                                No products found
                            </td>
                        </tr>
                    ) : (
                        products.map((product) => (
                            <tr key={product.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/60">
                                <td className="px-4 py-3">
                                    <input type="checkbox" checked={selectedIds.includes(product.id)} onChange={() => toggleOne(product.id)} />
                                </td>
                                <td className="flex items-center gap-3 px-4 py-3">
                                    {(() => {
                                        const Icon = getCategoryIcon(product);
                                        return (
                                            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-md bg-gradient-to-br from-brand-50 to-emerald-50 dark:from-slate-800 dark:to-slate-800">
                                                <Icon className="h-5 w-5 text-brand-600/40" strokeWidth={1.5} />
                                                {product.image_url && (
                                                    <img
                                                        src={resolveImageUrl(product.image_url)}
                                                        alt=""
                                                        loading="lazy"
                                                        className="absolute inset-0 h-full w-full object-cover"
                                                        onError={(e) => {
                                                            // Broken photo -> hide it, revealing the clean category-icon placeholder beneath.
                                                            e.currentTarget.style.display = "none";
                                                        }}
                                                    />
                                                )}
                                            </div>
                                        );
                                    })()}
                                    <div>
                                        <div className="font-medium text-slate-900 dark:text-slate-100">{product.name}</div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">{product.sku || "—"}</div>
                                    </div>
                                </td>
                                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">{product.category}</td>
                                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">₹ {Number(product.purchase_price || 0).toLocaleString()}</td>
                                <td className="px-4 py-3 text-slate-700 dark:text-slate-300">₹ {Number(product.selling_price || 0).toLocaleString()}</td>
                                <td className="px-4 py-3">
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                                            Number(product.current_stock || 0) <= 0
                                                ? "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300"
                                                : Number(product.current_stock || 0) <= Number(product.minimum_stock || 0)
                                                ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                                                : "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                        }`}
                                    >
                                        {product.current_stock ?? 0}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex gap-2">
                                        <a
                                            href={getQRCodeUrl(product.id)}
                                            target="_blank"
                                            rel="noreferrer"
                                            title="View QR Code"
                                            className="rounded-md bg-slate-100 p-2 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                        >
                                            <QrCode size={16} />
                                        </a>
                                        <a
                                            href={getBarcodeUrl(product.id)}
                                            target="_blank"
                                            rel="noreferrer"
                                            title="View Barcode"
                                            className="rounded-md bg-slate-100 p-2 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                        >
                                            <ScanBarcode size={16} />
                                        </a>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => onEdit(product)}
                                            title="Edit"
                                            className="rounded-md bg-blue-50 p-2 text-blue-600 hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300 dark:hover:bg-blue-900"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => onDelete(product)}
                                            title="Delete"
                                            className="rounded-md bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:bg-red-950 dark:text-red-300 dark:hover:bg-red-900"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                </tbody>
            </table>
        </div>
    );
}
