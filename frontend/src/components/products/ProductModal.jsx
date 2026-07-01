import { useState } from "react";
import { createProduct } from "../../services/productService";

export default function ProductModal({
    open,
    onClose,
    onSuccess
}) {

    const [form, setForm] = useState({
        name: "",
        category: "",
        purchase_price: "",
        selling_price: "",
        stock: "",
        unit: "",
        barcode: "",
        description: ""
    });

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        try {

            await createProduct({
                ...form,
                purchase_price: Number(form.purchase_price),
                selling_price: Number(form.selling_price),
                stock: Number(form.stock)
            });

            alert("Product Added Successfully");

            onSuccess();

            onClose();

            setForm({
                name: "",
                category: "",
                purchase_price: "",
                selling_price: "",
                stock: "",
                unit: "",
                barcode: "",
                description: ""
            });

        } catch (err) {

            alert(
                err?.response?.data?.detail ||
                "Unable to add product."
            );

        }

    };

    if (!open) return null;

    return (

        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

            <div className="bg-white rounded-xl shadow-2xl w-[700px] p-6">

                <h2 className="text-2xl font-bold mb-6">

                    Add Product

                </h2>

                <form
                    onSubmit={handleSubmit}
                    className="grid grid-cols-2 gap-4"
                >

                    <input
                        className="border p-2 rounded"
                        placeholder="Product Name"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        required
                    />

                    <input
                        className="border p-2 rounded"
                        placeholder="Category"
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        required
                    />

                    <input
                        className="border p-2 rounded"
                        placeholder="Purchase Price"
                        type="number"
                        name="purchase_price"
                        value={form.purchase_price}
                        onChange={handleChange}
                        required
                    />

                    <input
                        className="border p-2 rounded"
                        placeholder="Selling Price"
                        type="number"
                        name="selling_price"
                        value={form.selling_price}
                        onChange={handleChange}
                        required
                    />

                    <input
                        className="border p-2 rounded"
                        placeholder="Stock"
                        type="number"
                        name="stock"
                        value={form.stock}
                        onChange={handleChange}
                        required
                    />

                    <input
                        className="border p-2 rounded"
                        placeholder="Unit"
                        name="unit"
                        value={form.unit}
                        onChange={handleChange}
                        required
                    />

                    <input
                        className="border p-2 rounded col-span-2"
                        placeholder="Barcode"
                        name="barcode"
                        value={form.barcode}
                        onChange={handleChange}
                        required
                    />

                    <textarea
                        className="border rounded p-2 col-span-2"
                        rows="3"
                        placeholder="Description"
                        name="description"
                        value={form.description}
                        onChange={handleChange}
                    />

                    <div className="col-span-2 flex justify-end gap-3 mt-4">

                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded bg-gray-300"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="px-5 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
                        >
                            Save Product
                        </button>

                    </div>

                </form>

            </div>

        </div>

    );

}