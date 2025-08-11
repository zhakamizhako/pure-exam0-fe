import axios from 'axios';

const API_BASE = 'http://localhost:3000/api';

export const getProperties = async () => {
  const res = await axios.get(`${API_BASE}/properties`);
  return res.data;
};

export const createProperty = async (payload: { name: string; address: string }) => {
  const res = await axios.post(`${API_BASE}/properties`, payload);
  return res.data;
};

export const createAgent = async (payload: {
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  property_id: number | null;
}) => {
  const res = await axios.post(`${API_BASE}/agents`, payload);
  return res.data;
};
