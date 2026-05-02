import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getBaseApiUrl } from './apiClient';

const expenseApiClient = axios.create({
    baseURL: `${getBaseApiUrl()}/expenses`,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Reuse the inventory token for now, or use userToken if appropriate
// Given the setup, inventoryToken seems to be the one used for the "Inventory" section
expenseApiClient.interceptors.request.use(
    async (config) => {
        const token = await AsyncStorage.getItem('inventoryToken');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

export default expenseApiClient;
