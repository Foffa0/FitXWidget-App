import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const API_KEY_STORAGE_KEY = 'fitx-api-key';

export const getApiKey = async () => {
    try {
        return await SecureStore.getItemAsync(API_KEY_STORAGE_KEY);
    } catch {
        // The stored value can't be decrypted anymore, so the key has to be entered again
        return null;
    }
};

export const saveApiKey = (key) => SecureStore.setItemAsync(API_KEY_STORAGE_KEY, key);

export const deleteApiKey = () => SecureStore.deleteItemAsync(API_KEY_STORAGE_KEY);

// HTTP headers only allow printable ASCII characters
export const isValidApiKey = (key) => /^[\x21-\x7E]+$/.test(key);

// Client for our own API only. Requests to mein.fitx.de must not use it, because it sends the API key.
export const api = axios.create({
    baseURL: 'https://fitx.schmuck.home64.de/api',
    allowAbsoluteUrls: false,
    responseType: 'json',
    timeout: 10000,
});

api.interceptors.request.use(async (config) => {
    const key = await getApiKey();
    if (key) {
        config.headers.set('X-API-Key', key);
    }
    return config;
});

export const isUnauthorized = (error) => error?.response?.status === 401;

// Adds a studio to our API. Returns an error message for the user, or null if it worked.
export const registerStudio = async (name, magiclineId) => {
    const params = new URLSearchParams();
    params.append('name', name);
    params.append('magiclineId', magiclineId);

    try {
        await api.post('/studios', params, { timeout: 30000 });
        return null;
    } catch (error) {
        const status = error.response?.status;
        // The API answers with 500 if the studio already exists, which is fine
        if (status === 500 && String(error.response.data?.message).includes('already in database')) {
            return null;
        }
        switch (status) {
            case 400:
            case 404:
                return 'Das Studio wurde vom Server nicht akzeptiert.';
            case 401:
                return 'Der API-Schlüssel fehlt oder ist falsch. Bitte prüfe ihn in den Einstellungen und wähle das Studio danach erneut aus.';
            case 403:
                return 'Der Server kann keine weiteren Studios aufnehmen.';
            case 429:
                return 'Zu viele Anfragen. Bitte wähle das Studio später erneut aus.';
            default:
                return 'Der Server ist nicht erreichbar. Bitte wähle das Studio später erneut aus.';
        }
    }
};
