import apiClient from "./apiClient";

export async function getOrders(params = {}) {
    const response = await apiClient.get("/orders/", { params });
    return response.data; // { total, items, page, page_size }
}

export async function getOrder(id) {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data;
}

export async function createOrder(order) {
    const response = await apiClient.post("/orders/", order);
    return response.data;
}

export async function updateOrder(id, order) {
    const response = await apiClient.put(`/orders/${id}`, order);
    return response.data;
}

export async function updateOrderStatus(id, status, notes) {
    const response = await apiClient.patch(`/orders/${id}/status`, { status, notes });
    return response.data;
}

export async function deleteOrder(id) {
    const response = await apiClient.delete(`/orders/${id}`);
    return response.data;
}

export function exportOrdersExcel() {
    window.open(`${apiClient.defaults.baseURL}/orders/export-excel`, "_blank");
}
