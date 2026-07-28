import { useEffect, useState } from "react";
import { getProductStats, getProducts } from "../services/productService";

export default function useProducts(initialParams = { page: 1, page_size: 20 }) {
    const [products, setProducts] = useState([]);
    const [meta, setMeta] = useState({ total: 0, page: 1, page_size: 20 });
    const [stats, setStats] = useState({
        total_products: 0,
        total_stock: 0,
        inventory_value: 0,
        low_stock: 0,
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [params, setParams] = useState(initialParams);

    const fetchProducts = async (overrideParams) => {
        try {
            setLoading(true);
            const usedParams = overrideParams ? { ...params, ...overrideParams } : params;
            const [data, statData] = await Promise.all([getProducts(usedParams), getProductStats()]);
            setProducts(data.items || []);
            setMeta({ total: data.total || 0, page: data.page || 1, page_size: data.page_size || usedParams.page_size });
            setStats(statData);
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [params.page, params.page_size, params.q, params.category, params.brand, params.stock_filter, params.sort_by, params.sort_order]);

    return {
        products,
        meta,
        stats,
        loading,
        error,
        params,
        setParams,
        refreshProducts: fetchProducts,
    };
}