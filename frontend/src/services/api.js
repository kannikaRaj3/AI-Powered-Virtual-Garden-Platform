import axios from 'axios';

// The Vite config sets up a proxy from /api to http://localhost:5000 in dev
const API = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

export const api = {
  // Catalog
  async getCatalog() {
    const res = await API.get('/catalog');
    return res.data;
  },

  async getSpeciesById(id) {
    const res = await API.get(`/catalog/${id}`);
    return res.data;
  },

  // User profile
  async getUser() {
    const res = await API.get('/user');
    return res.data;
  },

  async resetUser() {
    const res = await API.post('/user/reset');
    return res.data;
  },

  // Garden plants
  async getPlants() {
    const res = await API.get('/plants');
    return res.data;
  },

  async plantSeed(catalogId, x, z) {
    const res = await API.post('/plants', { catalogId, x, y: 0, z });
    return res.data;
  },

  async waterPlant(id) {
    const res = await API.post(`/plants/${id}/water`);
    return res.data;
  },

  async fertilizePlant(id) {
    const res = await API.post(`/plants/${id}/fertilize`);
    return res.data;
  },

  async harvestPlant(id) {
    const res = await API.post(`/plants/${id}/harvest`);
    return res.data;
  },

  // Scans
  async getScans() {
    const res = await API.get('/scans');
    return res.data;
  },

  async scanUpload(file) {
    const formData = new FormData();
    formData.append('image', file);
    const res = await axios.post('/api/scans/scan-upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return res.data;
  },

  async scanPreset(speciesId) {
    const res = await API.post('/scans/scan-preset', { speciesId });
    return res.data;
  },

  // Sensors
  async getSensorLogs() {
    const res = await API.get('/sensors');
    return res.data;
  },

  async pollSensors() {
    const res = await API.post('/sensors/poll');
    return res.data;
  },

  // Chatbot
  async askChatbot(message, plantId = null) {
    const res = await API.post('/chatbot', { message, plantId });
    return res.data;
  }
};
