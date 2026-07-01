import { useState } from "react";

import useProducts from "../hooks/useProducts";

import ProductTable from "../components/products/ProductTable";
import ProductToolbar from "../components/products/ProductToolbar";
import ProductStats from "../components/products/ProductStats";
import ProductModal from "../components/products/ProductModal";

export default function Products() {

    const {

        products,

        loading,

        error,

        refreshProducts

    } = useProducts();

    const [search, setSearch] = useState("");

    const [showModal, setShowModal] = useState(false);

    const filteredProducts = products.filter((product) => {

        const keyword = search.toLowerCase();

        return (

            product.name.toLowerCase().includes(keyword) ||

            product.category.toLowerCase().includes(keyword) ||

            product.barcode.toLowerCase().includes(keyword)

        );

    });

    if (loading)
        return (
            <div className="flex justify-center items-center h-96">
                <h2 className="text-2xl font-semibold">
                    Loading Products...
                </h2>
            </div>
        );

    if (error)
        return (
            <div className="flex justify-center items-center h-96">
                <h2 className="text-red-600 text-xl">
                    {error}
                </h2>
            </div>
        );

    return (

        <div className="max-w-7xl mx-auto px-6 py-8">

            <div className="mb-6">

                <h1 className="text-4xl font-bold">

                    Product Management

                </h1>

                <p className="text-gray-500 mt-2">

                    Manage your grocery inventory efficiently.

                </p>

            </div>

            <ProductToolbar

                search={search}

                setSearch={setSearch}

                onRefresh={refreshProducts}

                onAdd={() => setShowModal(true)}

                onImport={() => alert("CSV Import Coming Next")}

            />

            <ProductStats

                products={products}

            />

            <div className="bg-white rounded-xl shadow-lg p-5">

                <ProductTable

                    products={filteredProducts}

                />

            </div>

            <ProductModal

                open={showModal}

                onClose={() => setShowModal(false)}

                onSuccess={refreshProducts}

            />

        </div>

    );

}