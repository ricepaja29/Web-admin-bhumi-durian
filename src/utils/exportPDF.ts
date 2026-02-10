import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { SalesReport } from "../types/report";

export const exportToPDF = (
  data: SalesReport[],
  startDate: string,
  endDate: string
) => {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text("Laporan Penjualan Bhumi Durian", 14, 15);

  doc.setFontSize(10);
  doc.text(`Periode: ${startDate} s/d ${endDate}`, 14, 22);

  autoTable(doc, {
    startY: 30,
    head: [["Tanggal", "Order ID", "Total (Rp)"]],
    body: data.map((item) => [
      item.date,
      item.order_id,
      `Rp ${item.total.toLocaleString("id-ID")}`,
    ]),
  });

  doc.save("laporan-penjualan.pdf");
};
