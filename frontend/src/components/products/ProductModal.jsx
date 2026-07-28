import { useEffect, useState } from "react";
import Modal from "../ui/Modal";
import { useToast } from "../../context/ToastContext";
import { createProduct, resolveImageUrl, updateProduct, uploadProductImage } from "../../services/productService";

const EMPTY_FORM = {
    name: "",
    category: "",
    brand: "",
    purchase_price: "",
    selling_price: "",
    mrp: "",
    gst_percent: "",
    hsn_code: "",
    barcode: "",
    sku: "",
    opening_stock: "",
    current_stock: "",
    minimum_stock: "",
    maximum_stock: "",
    unit: "",
    description: "",
    supplier: "",
    image_url: "",
};

export default function ProductModal({ open, onClose, onSuccess, product = null }) {
    const toast = useToast();
    const isEdit = !!product;
    const [form, setForm] = useState(EMPTY_FORM);
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (!open) return;
        if (product) {
            setForm({
                name: product.name ?? "",
                category: product.category ?? "",
                brand: product.brand ?? "",
                purchase_price: product.purchase_price ?? "",
                selling_price: product.selling_price ?? "",
                mrp: product.mrp ?? "",
                gst_percent: product.gst_percent ?? "",
                hsn_code: product.hsn_code ?? "",
                barcode: product.barcode ?? "",
                sku: product.sku ?? "",
                opening_stock: product.opening_stock ?? "",
                current_stock: product.current_stock ?? "",
                minimum_stock: product.minimum_stock ?? "",
                maximum_stock: product.maximum_stock ?? "",
                unit: product.unit ?? "",
                description: product.description ?? "",
                supplier: product.supplier ?? "",
                image_url: product.image_url ?? "",
            });
            setPreviewUrl(resolveImageUrl(product.image_url));
        } else {
            setForm(EMPTY_FORM);
            setPreviewUrl(null);
        }
        setImageFile(null);
    }, [open, product]);

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleImageUrlChange = (e) => {
        const value = e.target.value;
        setForm({ ...form, image_url: value });
        setImageFile(null);
        setPreviewUrl(value || null);
    };

    const handleFile = (e) => {
        const f = e.target.files?.[0] || null;
        setImageFile(f);
        if (f) {
            setForm({ ...form, image_url: "" });
            setPreviewUrl(URL.createObjectURL(f));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const payload = {
                ...form,
                purchase_price: Number(form.purchase_price || 0),
                selling_price: Number(form.selling_price || 0),
                mrp: Number(form.mrp || 0),
                gst_percent: Number(form.gst_percent || 0),
                opening_stock: Number(form.opening_stock || 0),
                current_stock: Number(form.current_stock || 0),
                minimum_stock: Number(form.minimum_stock || 0),
                maximum_stock: Number(form.maximum_stock || 0),
            };

            const saved = isEdit ? await updateProduct(product.id, payload) : await createProduct(payload);

            if (imageFile && saved?.id) {
                try {
                    await uploadProductImage(saved.id, imageFile);
                } catch (err) {
                    toast.warning("Product saved, but the image upload failed.");
                }
            }

            toast.success(isEdit ? "Product updated successfully." : "Product created successfully.");
            onSuccess();
            onClose();
        } catch (err) {
            toast.error(err?.response?.data?.detail || "Unable to save product.");
        } finally {
            setSaving(false);
        }
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            size="lg"
            title={isEdit ? "Edit Product" : "Add Product"}
            description="Capture core inventory details for fast replenishment."
            footer={
                <>
                    <button type="button" onClick={onClose} className="rounded-lg bg-slate-100 px-4 py-2 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        Cancel
                    </button>
                    <button type="submit" form="product-form" disabled={saving} className="rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:opacity-60">
                        {saving ? "Saving..." : isEdit ? "Update Product" : "Save Product"}
                    </button>
                </>
            }
        >
            <form id="product-form" onSubmit={handleSubmit} className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Product Name" name="name" value={form.name} onChange={handleChange} required />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Category" name="category" value={form.category} onChange={handleChange} required />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Brand" name="brand" value={form.brand} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Supplier" name="supplier" value={form.supplier} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Purchase Price" type="number" step="0.01" name="purchase_price" value={form.purchase_price} onChange={handleChange} required />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Selling Price" type="number" step="0.01" name="selling_price" value={form.selling_price} onChange={handleChange} required />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="MRP" type="number" step="0.01" name="mrp" value={form.mrp} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="GST %" type="number" step="0.01" name="gst_percent" value={form.gst_percent} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="HSN Code" name="hsn_code" value={form.hsn_code} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Barcode" name="barcode" value={form.barcode} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="SKU" name="sku" value={form.sku} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Unit (pcs, kg, bag...)" name="unit" value={form.unit} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Opening Stock" type="number" name="opening_stock" value={form.opening_stock} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Current Stock" type="number" name="current_stock" value={form.current_stock} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Minimum Stock" type="number" name="minimum_stock" value={form.minimum_stock} onChange={handleChange} />
                <input className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800" placeholder="Maximum Stock" type="number" name="maximum_stock" value={form.maximum_stock} onChange={handleChange} />
                <textarea className="rounded-lg border border-slate-200 p-2.5 dark:border-slate-700 dark:bg-slate-800 md:col-span-2" rows="3" placeholder="Description" name="description" value={form.description} onChange={handleChange} />
                <div className="md:col-span-2">
                    <label className="mb-2 block text-sm text-slate-600 dark:text-slate-400">Product Image (optional)</label>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Paste an image URL</span>
                            <input
                                type="url"
                                placeholder="https://example.com/image.jpg"
                                value={form.image_url}
                                onChange={handleImageUrlChange}
                                className="w-full rounded-lg border border-slate-200 p-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                            />
                        </div>
                        <div>
                            <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">Or upload a file</span>
                            <input type="file" accept="image/*" onChange={handleFile} />
                        </div>
                    </div>
                    {previewUrl && (
                        <div className="mt-3">
                            <img
                                src={previewUrl}
                                alt="preview"
                                className="h-28 w-28 rounded-md border border-slate-200 object-cover dark:border-slate-700"
                                onError={(e) => {
                                    e.currentTarget.style.display = "none";
                                }}
                            />
                        </div>
                    )}
                </div>
            </form>
        </Modal>
    );
}
