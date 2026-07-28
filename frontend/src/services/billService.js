import apiClient from "./apiClient";

export async function getBills(params = {}) {
    const response = await apiClient.get("/bills/", { params });
    return response.data; // { total, items, page, page_size }
}

export async function getBillStats() {
    const response = await apiClient.get("/bills/stats");
    return response.data;
}

export async function getBill(id) {
    const response = await apiClient.get(`/bills/${id}`);
    return response.data;
}

export async function createBill(bill) {
    const response = await apiClient.post("/bills/", bill);
    return response.data;
}

export async function updateBill(id, bill) {
    const response = await apiClient.put(`/bills/${id}`, bill);
    return response.data;
}

export async function deleteBill(id) {
    const response = await apiClient.delete(`/bills/${id}`);
    return response.data;
}

export async function uploadBillFile(id, file) {
    const formData = new FormData();
    formData.append("file", file);
    const response = await apiClient.post(`/bills/${id}/upload-file`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
    });
    return response.data;
}

export function exportBillsExcel() {
    window.open(`${apiClient.defaults.baseURL}/bills/export-excel`, "_blank");
}

export function resolveFileUrl(fileUrl) {
    if (!fileUrl) return null;
    if (/^https?:\/\//i.test(fileUrl)) return fileUrl;
    return `${apiClient.defaults.baseURL}${fileUrl}`;
}
