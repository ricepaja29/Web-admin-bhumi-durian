import axios from 'axios';

const API_URL = 'http://localhost:9090/api/v1';

export const getDashboardStats = async () => {
  const response = await axios.get(`${API_URL}/dashboard/stats`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem('token')}`,
    },
  });

  return response.data.data; // 🔥 INI PENTING
};
