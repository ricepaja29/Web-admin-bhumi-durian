import * as XLSX from "xlsx";
import { SalesReport } from "../types/report";

export const exportToExcel = (data: SalesReport[]) => {
  const worksheet = XLSX.utils.json_to_sheet(
    data.map((item) => ({
      Tanggal: item.date,
      Order_ID: item.order_id,
      Total_Penjualan: item.total,
    }))
  );

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Penjualan");

  XLSX.writeFile(workbook, "laporan-penjualan.xlsx");
};
