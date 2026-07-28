import apiClient from "./apiClient";

export async function getCustomers(params = {}) {
    const response = await apiClient.get("/customers/", { params });
    return response.data; // { total, items, page, page_size }
}

export async function getCustomer(id) {
    const response = await apiClient.get(`/customers/${id}`);
    return response.data;
}

export async function createCustomer(customer) {
    const response = await apiClient.post("/customers/", customer);
    return response.data;
}

export async function updateCustomer(id, customer) {
    const response = await apiClient.put(`/customers/${id}`, customer);
    return response.data;
}

export async function deleteCustomer(id) {
    const response = await apiClient.delete(`/customers/${id}`);
    return response.data;
}

export async function getMyProfile() {
    const response = await apiClient.get("/customers/me");
    return response.data;
}

export async function updateMyProfile(payload) {
    const response = await apiClient.put("/customers/me", payload);
    return response.data;
}

export function exportCustomersExcel() {
    window.open(`${apiClient.defaults.baseURL}/customers/export-excel`, "_blank");
}
