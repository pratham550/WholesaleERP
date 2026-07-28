import apiClient from "./apiClient";

export async function getStockMovements(params = {}) {
    const response = await apiClient.get("/inventory/movements", { params });
    return response.data; // { total, items, page, page_size }
}

export async function adjustStock(payload) {
    const response = await apiClient.post("/inventory/adjust", payload);
    return response.data;
}

export async function getLowStock() {
    const response = await apiClient.get("/inventory/low-stock");
    return response.data;
}

export async function getValuation() {
    const response = await apiClient.get("/inventory/valuation");
    return response.data;
}
