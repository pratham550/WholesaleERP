import apiClient from "./apiClient";

export async function forgotPassword(email) {
    const response = await apiClient.post("/auth/forgot-password", { email });
    return response.data;
}

export async function resetPassword(token, newPassword) {
    const response = await apiClient.post("/auth/reset-password", { token, new_password: newPassword });
    return response.data;
}

export async function changePassword(currentPassword, newPassword) {
    const response = await apiClient.post("/auth/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
    });
    return response.data;
}
