import { useState } from "react";
import { FileText, Download, Calendar, TrendingUp, DollarSign, Package, AlertCircle } from "lucide-react";

// Types
interface SalesReport {
  date: string;
  orderId: number;
  total: number;
}

// API Configuration
const API_URL = "http://localhost:9090/api/v1";

const Reports = () => {
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [data, setData] = useState<SalesReport[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [darkMode, setDarkMode] = useState(true);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Format tanggal untuk display (DD MMM YYYY)
  const formatDateDisplay = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Fetch data dari API menggunakan fetch()
  const handleFetch = async () => {
    if (!startDate || !endDate) {
      setError("Silakan pilih rentang tanggal");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      
      const response = await fetch(
        `${API_URL}/reports/sales?start_date=${startDate}&end_date=${endDate}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();

      // Format data untuk display
      // Sesuaikan dengan struktur response API kamu
      const formattedData = result.data.map((item: any) => ({
        date: formatDateDisplay(item.date || item.created_at),
        orderId: item.order_id || item.id,
        total: item.total || item.amount,
      }));

      setData(formattedData);
    } catch (err: any) {
      console.error("Error fetching sales report:", err);
      setError(
        err.message || 
        "Gagal mengambil laporan. Pastikan koneksi ke server tersedia."
      );
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  // Export to PDF Function
  const handleExportPDF = () => {
    if (data.length === 0) return;

    const totalRevenue = data.reduce((sum, item) => sum + item.total, 0);
    
    const printWindow = window.open('', '', 'width=800,height=600');
    if (!printWindow) return;

    const content = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Laporan Penjualan</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            color: #333;
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #333;
            padding-bottom: 20px;
          }
          .header h1 {
            margin: 0;
            font-size: 24px;
          }
          .header p {
            margin: 5px 0;
            color: #666;
          }
          .info-box {
            background: #f5f5f5;
            padding: 15px;
            margin-bottom: 20px;
            border-radius: 5px;
          }
          .info-box p {
            margin: 5px 0;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
          }
          th, td {
            border: 1px solid #ddd;
            padding: 12px;
            text-align: left;
          }
          th {
            background-color: #4a5568;
            color: white;
            font-weight: bold;
          }
          tr:nth-child(even) {
            background-color: #f9f9f9;
          }
          .total-row {
            background-color: #e2e8f0 !important;
            font-weight: bold;
          }
          .text-right {
            text-align: right;
          }
          .text-center {
            text-align: center;
          }
          @media print {
            body { padding: 0; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>LAPORAN PENJUALAN</h1>
          <p>Bhumi Durian - Admin Panel</p>
          <p>Periode: ${startDate} s/d ${endDate}</p>
          <p>Dicetak: ${new Date().toLocaleString('id-ID')}</p>
        </div>
        
        <div class="info-box">
          <p><strong>Total Transaksi:</strong> ${data.length} pesanan</p>
          <p><strong>Total Pendapatan:</strong> ${formatCurrency(totalRevenue)}</p>
          <p><strong>Rata-rata per Order:</strong> ${formatCurrency(totalRevenue / data.length)}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>No</th>
              <th>Tanggal</th>
              <th class="text-center">ID Pesanan</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${data.map((item, index) => `
              <tr>
                <td>${index + 1}</td>
                <td>${item.date}</td>
                <td class="text-center">#${item.orderId}</td>
                <td class="text-right">${formatCurrency(item.total)}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td colspan="3" class="text-right">TOTAL PENDAPATAN</td>
              <td class="text-right">${formatCurrency(totalRevenue)}</td>
            </tr>
          </tbody>
        </table>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(() => window.close(), 100);
          }
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(content);
    printWindow.document.close();
  };

  // Export to Excel (CSV) Function
  const handleExportExcel = () => {
    if (data.length === 0) return;

    const totalRevenue = data.reduce((sum, item) => sum + item.total, 0);
    
    let csvContent = "data:text/csv;charset=utf-8,";
    
    csvContent += "LAPORAN PENJUALAN\n";
    csvContent += `Periode: ${startDate} s/d ${endDate}\n`;
    csvContent += `Tanggal Export: ${new Date().toLocaleDateString('id-ID')}\n\n`;
    
    csvContent += "RINGKASAN\n";
    csvContent += `Total Transaksi,${data.length}\n`;
    csvContent += `Total Pendapatan,${totalRevenue}\n`;
    csvContent += `Rata-rata per Order,${(totalRevenue / data.length).toFixed(0)}\n\n`;
    
    csvContent += "No,Tanggal,ID Pesanan,Total\n";
    
    data.forEach((item, index) => {
      csvContent += `${index + 1},${item.date},#${item.orderId},${item.total}\n`;
    });
    
    csvContent += `,,TOTAL,${totalRevenue}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `laporan_penjualan_${startDate}_${endDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Calculate statistics
  const totalRevenue = data.reduce((sum, item) => sum + item.total, 0);
  const totalOrders = data.length;
  const averageOrder = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? "bg-[#0f1419]" : "bg-gray-50"}`}>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className={`text-3xl font-bold ${darkMode ? "text-white" : "text-gray-900"}`}>
              Laporan Penjualan
            </h1>
            <p className={`mt-1 ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
              Laporan dan rekap penjualan
            </p>
          </div>
          
          {/* Dark Mode Toggle */}
          <button
            onClick={() => setDarkMode(!darkMode)}
            className={`p-3 rounded-lg transition-colors ${
              darkMode 
                ? "bg-[#1a2332] text-yellow-400 hover:bg-[#242d3d]" 
                : "bg-white text-gray-700 hover:bg-gray-100"
            } shadow-lg`}
          >
            {darkMode ? "☀️" : "🌙"}
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className={`p-4 rounded-lg mb-6 flex items-center gap-3 ${
            darkMode ? "bg-red-900/30 border border-red-800" : "bg-red-50 border border-red-200"
          }`}>
            <AlertCircle className={`w-5 h-5 ${darkMode ? "text-red-400" : "text-red-600"}`} />
            <p className={`text-sm ${darkMode ? "text-red-300" : "text-red-800"}`}>
              {error}
            </p>
          </div>
        )}

        {/* Statistics Cards */}
        {data.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className={`p-6 rounded-xl shadow-lg ${darkMode ? "bg-[#1a2332] border border-gray-700" : "bg-white"}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                    Total Pendapatan
                  </p>
                  <p className={`text-2xl font-bold mt-2 ${darkMode ? "text-white" : "text-gray-900"}`}>
                    {formatCurrency(totalRevenue)}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${darkMode ? "bg-green-900/30" : "bg-green-100"}`}>
                  <DollarSign className={`w-6 h-6 ${darkMode ? "text-green-400" : "text-green-600"}`} />
                </div>
              </div>
            </div>

            <div className={`p-6 rounded-xl shadow-lg ${darkMode ? "bg-[#1a2332] border border-gray-700" : "bg-white"}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                    Total Pesanan
                  </p>
                  <p className={`text-2xl font-bold mt-2 ${darkMode ? "text-white" : "text-gray-900"}`}>
                    {totalOrders}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${darkMode ? "bg-blue-900/30" : "bg-blue-100"}`}>
                  <Package className={`w-6 h-6 ${darkMode ? "text-blue-400" : "text-blue-600"}`} />
                </div>
              </div>
            </div>

            <div className={`p-6 rounded-xl shadow-lg ${darkMode ? "bg-[#1a2332] border border-gray-700" : "bg-white"}`}>
              <div className="flex items-center justify-between">
                <div>
                  <p className={`text-sm font-medium ${darkMode ? "text-gray-400" : "text-gray-600"}`}>
                    Rata-rata Order
                  </p>
                  <p className={`text-2xl font-bold mt-2 ${darkMode ? "text-white" : "text-gray-900"}`}>
                    {formatCurrency(averageOrder)}
                  </p>
                </div>
                <div className={`p-3 rounded-lg ${darkMode ? "bg-purple-900/30" : "bg-purple-100"}`}>
                  <TrendingUp className={`w-6 h-6 ${darkMode ? "text-purple-400" : "text-purple-600"}`} />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter Section */}
        <div className={`p-6 rounded-xl shadow-lg mb-8 ${darkMode ? "bg-[#1a2332] border border-gray-700" : "bg-white"}`}>
          <div className="flex items-center gap-2 mb-4">
            <Calendar className={`w-5 h-5 ${darkMode ? "text-gray-400" : "text-gray-600"}`} />
            <h2 className={`text-lg font-semibold ${darkMode ? "text-white" : "text-gray-900"}`}>
              Filter Laporan
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                Tanggal Mulai
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                  darkMode 
                    ? "bg-[#0f1419] border-gray-600 text-white focus:border-blue-500" 
                    : "bg-white border-gray-300 text-gray-900 focus:border-blue-500"
                } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
              />
            </div>

            <div>
              <label className={`block text-sm font-medium mb-2 ${darkMode ? "text-gray-300" : "text-gray-700"}`}>
                Tanggal Akhir
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-lg border transition-colors ${
                  darkMode 
                    ? "bg-[#0f1419] border-gray-600 text-white focus:border-blue-500" 
                    : "bg-white border-gray-300 text-gray-900 focus:border-blue-500"
                } focus:outline-none focus:ring-2 focus:ring-blue-500/20`}
              />
            </div>

            <div className="md:col-span-2 flex items-end gap-3">
              <button
                onClick={handleFetch}
                disabled={loading}
                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Memuat...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4" />
                    Tampilkan
                  </>
                )}
              </button>

              <button
                onClick={handleExportPDF}
                disabled={data.length === 0}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                title={data.length === 0 ? "Tidak ada data untuk di-export" : "Export ke PDF"}
              >
                <Download className="w-4 h-4" />
                PDF
              </button>

              <button
                onClick={handleExportExcel}
                disabled={data.length === 0}
                className="px-6 py-2.5 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white rounded-lg font-medium transition-colors flex items-center gap-2"
                title={data.length === 0 ? "Tidak ada data untuk di-export" : "Export ke Excel"}
              >
                <Download className="w-4 h-4" />
                Excel
              </button>
            </div>
          </div>
        </div>

        {/* Table Section */}
        <div className={`rounded-xl shadow-lg overflow-hidden ${darkMode ? "bg-[#1a2332] border border-gray-700" : "bg-white"}`}>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className={darkMode ? "bg-[#0f1419] border-b border-gray-700" : "bg-gray-50"}>
                  <th className={`px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider ${
                    darkMode ? "text-gray-300" : "text-gray-700"
                  }`}>
                    Tanggal
                  </th>
                  <th className={`px-6 py-4 text-center text-xs font-semibold uppercase tracking-wider ${
                    darkMode ? "text-gray-300" : "text-gray-700"
                  }`}>
                    ID Pesanan
                  </th>
                  <th className={`px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider ${
                    darkMode ? "text-gray-300" : "text-gray-700"
                  }`}>
                    Total
                  </th>
                </tr>
              </thead>
              <tbody className={`divide-y ${darkMode ? "divide-gray-700" : "divide-gray-200"}`}>
                {loading ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-3"></div>
                        <p className={`text-lg font-medium ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                          Memuat data...
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : data.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <FileText className={`w-12 h-12 mb-3 ${darkMode ? "text-gray-600" : "text-gray-400"}`} />
                        <p className={`text-lg font-medium ${darkMode ? "text-gray-400" : "text-gray-500"}`}>
                          Tidak ada data
                        </p>
                        <p className={`text-sm mt-1 ${darkMode ? "text-gray-500" : "text-gray-400"}`}>
                          Pilih rentang tanggal dan klik "Tampilkan"
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  data.map((item, index) => (
                    <tr 
                      key={index}
                      className={`transition-colors ${
                        darkMode 
                          ? "hover:bg-[#242d3d]" 
                          : "hover:bg-gray-50"
                      }`}
                    >
                      <td className={`px-6 py-4 whitespace-nowrap text-sm ${
                        darkMode ? "text-gray-300" : "text-gray-900"
                      }`}>
                        {item.date}
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm text-center ${
                        darkMode ? "text-gray-300" : "text-gray-900"
                      }`}>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          darkMode 
                            ? "bg-blue-900/30 text-blue-400" 
                            : "bg-blue-100 text-blue-800"
                        }`}>
                          #{item.orderId}
                        </span>
                      </td>
                      <td className={`px-6 py-4 whitespace-nowrap text-sm text-right font-semibold ${
                        darkMode ? "text-green-400" : "text-green-600"
                      }`}>
                        {formatCurrency(item.total)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {data.length > 0 && (
            <div className={`px-6 py-4 flex items-center justify-between border-t ${
              darkMode ? "border-gray-700" : "border-gray-200"
            }`}>
              <p className={`text-sm ${darkMode ? "text-gray-400" : "text-gray-700"}`}>
                Menampilkan <span className="font-medium">{data.length}</span> data
              </p>
              <div className="flex gap-2">
                <button className={`px-3 py-1 rounded border ${
                  darkMode 
                    ? "border-gray-600 text-gray-400 hover:bg-[#242d3d]" 
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}>
                  Previous
                </button>
                <button className="px-3 py-1 rounded bg-blue-600 text-white">
                  1
                </button>
                <button className={`px-3 py-1 rounded border ${
                  darkMode 
                    ? "border-gray-600 text-gray-400 hover:bg-[#242d3d]" 
                    : "border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}>
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Reports;