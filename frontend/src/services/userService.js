import apiClient from "./apiClient";

export async function getUsers(params = {}) {
    const response = await apiClient.get("/users/", { params });
    return response.data; // { total, items, page, page_size }
}

export async function createUser(payload) {
    const response = await apiClient.post("/users/", payload);
    return response.data;
}

export async function updateUser(id, payload) {
    const response = await apiClient.put(`/users/${id}`, payload);
    return response.data;
}

export async function deleteUser(id) {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
}
