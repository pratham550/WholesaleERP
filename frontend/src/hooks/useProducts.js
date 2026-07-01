import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";

export default function useProducts() {

    const [products, setProducts] = useState([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState("");

    const fetchProducts = async () => {

        try {

            setLoading(true);

            const data = await getProducts();

            setProducts(data);

            setError("");

        } catch (err) {

            setError("Unable to fetch products.");

            console.error(err);

        } finally {

            setLoading(false);

        }
    };

    useEffect(() => {

        fetchProducts();

    }, []);

    return {

        products,

        loading,

        error,

        refreshProducts: fetchProducts

    };
}