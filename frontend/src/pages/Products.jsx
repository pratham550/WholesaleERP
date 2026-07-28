import { useEffect, useMemo, useState } from "react";
import useProducts from "../hooks/useProducts";
import { useToast } from "../context/ToastContext";
import { useConfirm } from "../context/ConfirmContext";
import {
    bulkDelete,
    deleteProduct,
    exportCSV,
    exportExcel,
    getProducts,
    uploadCSV,
    uploadExcel,
} from "../services/productService";
import ProductTable from "../components/products/ProductTable";
import ProductToolbar from "../components/products/ProductToolbar";
import ProductStats from "../components/products/ProductStats";
import ProductModal from "../components/products/ProductModal";
import BulkPriceModal from "../components/products/BulkPriceModal";
import Pagination from "../components/ui/Pagination";

function pickFile(accept) {
    return new Promise((resolve) => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = accept;
        input.onchange = (e) => resolve(e.target.files?.[0] || null);
        input.click();
    });
}

export default function Products() {
    const { products, stats, loading, error, refreshProducts, params, setParams, meta } = useProducts();
    const toast = useToast();
    const confirm = useConfirm();

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("");
    const [brand, setBrand] = useState("");
    const [stockFilter, setStockFilter] = useState("");
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [showBulkPrice, setShowBulkPrice] = useState(false);
    const [selectedIds, setSelectedIds] = useState([]);
    const [filterOptions, setFilterOptions] = useState({ categories: [], brands: [] });

    // populate category/brand filter dropdowns from the full catalog once
    useEffect(() => {
        getProducts({ page: 1, page_size: 1000 }).then((data) => {
            const items = data.items || [];
            setFilterOptions({
                categories: [...new Set(items.map((p) => p.category).filter(Boolean))].sort(),
                brands: [...new Set(items.map((p) => p.brand).filter(Boolean))].sort(),
            });
        });
    }, []);

    // sync all filters/search to server-side params
    useEffect(() => {
        const delay = setTimeout(() => {
            const next = { ...params, page: 1, q: search, category, brand, stock_filter: stockFilter };
            setParams(next);
        }, 350);
        return () => clearTimeout(delay);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search, category, brand, stockFilter]);

    const handleSort = (field) => {
        const nextOrder = params.sort_by === field && params.sort_order === "asc" ? "desc" : "asc";
        setParams({ ...params, sort_by: field, sort_order: nextOrder });
    };

    const handleImportCSV = async () => {
        const file = await pickFile(".csv");
        if (!file) return;
        try {
            const res = await uploadCSV(file);
            toast.success(`Import complete: ${res.created} created, ${res.updated} updated, ${res.errors?.length || 0} errors.`);
            refreshProducts();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "CSV import failed.");
        }
    };

    const handleImportExcel = async () => {
        const file = await pickFile(".xlsx,.xls");
        if (!file) return;
        try {
            const res = await uploadExcel(file);
            toast.success(`Import complete: ${res.created} created, ${res.updated} updated, ${res.errors?.length || 0} errors.`);
            refreshProducts();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Excel import failed.");
        }
    };

    const handleBulkDelete = async () => {
        const ok = await confirm({
            title: "Delete products",
            message: `Delete ${selectedIds.length} product(s)? This cannot be undone.`,
            danger: true,
            confirmLabel: "Delete",
        });
        if (!ok) return;
        try {
            const { deleted } = await bulkDelete(selectedIds);
            toast.success(`Deleted ${deleted} product(s).`);
            setSelectedIds([]);
            refreshProducts();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Bulk delete failed.");
        }
    };

    const handleEdit = (product) => {
        setEditingProduct(product);
        setShowModal(true);
    };

    const handleDelete = async (product) => {
        const ok = await confirm({
            title: "Delete product",
            message: `Delete "${product.name}"? This cannot be undone.`,
            danger: true,
            confirmLabel: "Delete",
        });
        if (!ok) return;
        try {
            await deleteProduct(product.id);
            toast.success("Product deleted.");
            refreshProducts();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to delete product.");
        }
    };

    const emptyStateMessage = useMemo(() => {
        if (search || category || brand || stockFilter) return "No products match your filters.";
        return "No products yet — add your first product to get started.";
    }, [search, category, brand, stockFilter]);

    if (loading && products.length === 0) {
        return <div className="flex h-96 items-center justify-center text-2xl font-semibold text-slate-700 dark:text-slate-200">Loading Products...</div>;
    }

    if (error) {
        return <div className="flex h-96 items-center justify-center text-xl text-red-600">{error}</div>;
    }

    return (
        <div className="mx-auto max-w-7xl px-2 py-8 sm:px-6">
            <div className="mb-6">
                <h1 className="text-3xl font-semibold text-slate-900 dark:text-slate-100">Product Management</h1>
                <p className="mt-2 text-slate-500 dark:text-slate-400">Track inventory, pricing, and stock availability from one place.</p>
            </div>
            <ProductToolbar
                search={search}
                setSearch={setSearch}
                onRefresh={refreshProducts}
                onAdd={() => {
                    setEditingProduct(null);
                    setShowModal(true);
                }}
                onImportCSV={handleImportCSV}
                onImportExcel={handleImportExcel}
                onExportCSV={exportCSV}
                onExportExcel={exportExcel}
                category={category}
                setCategory={setCategory}
                categories={filterOptions.categories}
                brand={brand}
                setBrand={setBrand}
                brands={filterOptions.brands}
                stockFilter={stockFilter}
                setStockFilter={setStockFilter}
                selectedCount={selectedIds.length}
                onBulkDelete={handleBulkDelete}
                onBulkPriceUpdate={() => setShowBulkPrice(true)}
            />
            <ProductStats stats={stats} />
            <div className="rounded-2xl border border-slate-200 bg-white/80 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/60">
                {products.length === 0 ? (
                    <div className="px-4 py-16 text-center text-slate-500 dark:text-slate-400">{emptyStateMessage}</div>
                ) : (
                    <>
                        <ProductTable
                            products={products}
                            selectedIds={selectedIds}
                            setSelectedIds={setSelectedIds}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            sortBy={params.sort_by}
                            sortOrder={params.sort_order}
                            onSort={handleSort}
                        />
                        <Pagination
                            page={meta.page}
                            pageSize={meta.page_size}
                            total={meta.total}
                            onPageChange={(page) => setParams({ ...params, page })}
                        />
                    </>
                )}
            </div>
            <ProductModal
                open={showModal}
                product={editingProduct}
                onClose={() => {
                    setShowModal(false);
                    setEditingProduct(null);
                }}
                onSuccess={refreshProducts}
            />
            <BulkPriceModal
                open={showBulkPrice}
                selectedIds={selectedIds}
                onClose={() => setShowBulkPrice(false)}
                onSuccess={() => {
                    setSelectedIds([]);
                    refreshProducts();
                }}
            />
        </div>
    );
}
