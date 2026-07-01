import axios from "axios";

const API = "http://127.0.0.1:8000/products";

export async function getProducts() {

    const response = await axios.get(`${API}/`);

    return response.data;

}

export async function createProduct(product) {

    const response = await axios.post(`${API}/`, product);

    return response.data;

}

export async function updateProduct(id, product) {

    const response = await axios.put(`${API}/${id}`, product);

    return response.data;

}

export async function deleteProduct(id) {

    const response = await axios.delete(`${API}/${id}`);

    return response.data;

}

export async function uploadCSV(file) {

    const formData = new FormData();

    formData.append("file", file);

    const response = await axios.post(

        `${API}/upload-csv`,

        formData,

        {

            headers: {

                "Content-Type": "multipart/form-data"

            }

        }

    );

    return response.data;

}

export async function exportCSV() {

    window.open(`${API}/export-csv`, "_blank");

}