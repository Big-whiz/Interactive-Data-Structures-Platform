import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';

export const stackApi = {
    push: async (value) => {
        const response = await axios.post(`${API_BASE_URL}/stack/push`, { value: Number(value) });
        return response.data;
    },
    pop: async () => {
        const response = await axios.post(`${API_BASE_URL}/stack/pop`);
        return response.data;
    },
    peek: async () => {
        const response = await axios.get(`${API_BASE_URL}/stack/peek`);
        return response.data;
    },
    getState: async () => {
        const response = await axios.get(`${API_BASE_URL}/stack/state`);
        return (response.data && response.data.elements) ? response.data.elements : [];
    }
};

export const queueApi = {
    enqueue: async (value) => {
        const response = await axios.post(`${API_BASE_URL}/queue/enqueue`, { value: Number(value) });
        return response.data;
    },
    dequeue: async () => {
        const response = await axios.post(`${API_BASE_URL}/queue/dequeue`);
        return response.data;
    },
    getState: async () => {
        const response = await axios.get(`${API_BASE_URL}/queue/state`);
        return response.data; // Returns elements array, capacity, front, rear, count
    }
};

export const listApi = {
    insertHead: async (value) => {
        const response = await axios.post(`${API_BASE_URL}/list/insertHead`, { value: Number(value) });
        return response.data;
    },
    insertTail: async (value) => {
        const response = await axios.post(`${API_BASE_URL}/list/insertTail`, { value: Number(value) });
        return response.data;
    },
    delete: async (value) => {
        const response = await axios.post(`${API_BASE_URL}/list/delete`, { value: Number(value) });
        return response.data;
    },
    reverse: async () => {
        const response = await axios.post(`${API_BASE_URL}/list/reverse`);
        return response.data;
    },
    getState: async () => {
        const response = await axios.get(`${API_BASE_URL}/list/state`);
        return response.data; // Returns { nodes: [], head_id: int }
    }
};
