import apiClient from "./apiClient";

export async function getProducts(params = {}) {
    const response = await apiClient.get("/products/", { params });
    return response.data; // { total, items, page, page_size }
}

export async function getProductStats() {
    const response = await apiClient.get("/products/stats");
    return response.data;
}

export async function getProduct(id) {
    const response = await apiClient.get(`/products/${id}`);
    return response.data;
}

export async function createProduct(product) {
    const response = await apiClient.post("/products/", product);
    return response.data;
}

export async function updateProduct(id, product) {
    const response = await apiClient.put(`/products/${id}`, product);
    return response.data;
}

export async function deleteProduct(id) {
    const response = await apiClient.delete(`/products/${id}`);
    return response.data;
}

export async function uploadProductImage(id, file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post(`/products/${id}/upload-image`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
}

export async function bulkDelete(ids) {
    const response = await apiClient.post("/products/bulk-delete", { ids });
    return response.data;
}

export async function bulkUpdate(ids, updates, percentChange) {
    const response = await apiClient.post("/products/bulk-update", {
        ids,
        updates: updates || {},
        percent_change: percentChange ?? null,
    });
    return response.data;
}

export async function uploadCSV(file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post("/products/upload-csv", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
}

export async function uploadExcel(file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post("/products/upload-excel", formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
}

export function exportCSV() {
    window.open(`${apiClient.defaults.baseURL}/products/export-csv`, "_blank");
}

export function exportExcel() {
    window.open(`${apiClient.defaults.baseURL}/products/export-excel`, "_blank");
}

export function getQRCodeUrl(productId) {
    return `${apiClient.defaults.baseURL}/products/${productId}/qrcode`;
}

export function getBarcodeUrl(productId) {
    return `${apiClient.defaults.baseURL}/products/${productId}/barcode`;
}

export function resolveImageUrl(imageUrl) {
    if (!imageUrl) return null;
    if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
    return `${apiClient.defaults.baseURL}${imageUrl}`;
}
