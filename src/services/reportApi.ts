import axios from "axios";
import { SalesReport } from "../types/report";

const API_URL = "http://localhost:9090/api/v1";

export const getSalesReport = async (
  startDate: string,
  endDate: string
): Promise<SalesReport[]> => {
  const response = await axios.get(`${API_URL}/reports/sales`, {
    params: {
      start_date: startDate,
      end_date: endDate,
    },
    headers: {
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });

  // 🔥 SAMA PERSIS POLA dashboardApi.ts
  return response.data.data;
};
