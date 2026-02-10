import React, { useEffect, useState } from "react";
import { Eye, RefreshCcw, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

interface Order {
  order_id: number;
  user_id: number;
  status: string;
  payment_method: string;
  payment_status: string;
  bukti_pembayaran?: string;
  total_price: number;
  order_type: string;
  shipping_address?: string;
  created_at: string;
}

const BACKEND_URL = "http://192.168.31.101:9090";

const Orders: React.FC = () => {
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const token = localStorage.getItem("token");

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${BACKEND_URL}/api/v1/orders/all`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error(`Gagal memuat data (${res.status})`);
      }

      const result = await res.json();
      setOrders(result.data || []);
    } catch (err: any) {
      console.error("Fetch orders error:", err);
      setError(err.message || "Terjadi kesalahan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100 p-8">
      {/* ================= HEADER ================= */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-blue-700 dark:text-blue-400 mb-1">
            📦 Daftar Pesanan
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Pantau semua pesanan pelanggan secara real-time
          </p>
        </div>

        <button
          onClick={fetchOrders}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg shadow transition active:scale-95"
        >
          {loading ? (
            <Loader2 size={18} className="animate-spin" />
          ) : (
            <RefreshCcw size={18} />
          )}
          Refresh
        </button>
      </div>

      {/* ================= CONTENT ================= */}
      {loading ? (
        <div className="flex justify-center items-center h-40 text-blue-600">
          <Loader2 className="animate-spin mr-2" />
          Memuat data pesanan...
        </div>
      ) : error ? (
        <div className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 p-4 rounded-lg text-center">
          ⚠️ {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 p-4 rounded-lg text-center">
          Belum ada data pesanan 😅
        </div>
      ) : (
        <div className="overflow-x-auto bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700">
          <table className="min-w-full text-sm">
            <thead className="bg-blue-600 dark:bg-blue-700 text-white">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">User ID</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Pembayaran</th>
                <th className="px-4 py-3">Total Harga</th>
                <th className="px-4 py-3">Tipe</th>
                <th className="px-4 py-3">Alamat</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody>
              {orders.map((order, index) => (
                <tr
                  key={order.order_id}
                  className={`transition hover:bg-blue-50 dark:hover:bg-blue-900/30 ${
                    index % 2 === 0
                      ? "bg-gray-50 dark:bg-gray-900"
                      : "bg-white dark:bg-gray-800"
                  }`}
                >
                  <td className="px-4 py-3 font-semibold">
                    {order.order_id}
                  </td>
                  <td className="px-4 py-3">{order.user_id}</td>

                  <td
                    className={`px-4 py-3 font-semibold capitalize ${
                      order.status === "completed"
                        ? "text-green-600"
                        : order.status === "cancelled"
                        ? "text-red-600"
                        : "text-yellow-600"
                    }`}
                  >
                    {order.status}
                  </td>

                  <td className="px-4 py-3">
                    <span className="capitalize">
                      {order.payment_method}
                    </span>
                    <br />
                    <span
                      className={`text-xs ${
                        order.payment_status === "paid"
                          ? "text-green-600"
                          : order.payment_status === "unpaid"
                          ? "text-yellow-600"
                          : "text-red-600"
                      }`}
                    >
                      {order.payment_status}
                    </span>
                  </td>

                  <td className="px-4 py-3 font-medium text-blue-700 dark:text-blue-400">
                    Rp {order.total_price.toLocaleString("id-ID")}
                  </td>

                  <td className="px-4 py-3 capitalize">
                    {order.order_type}
                  </td>

                  <td className="px-4 py-3">
                    {order.shipping_address || "-"}
                  </td>

                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400">
                    {new Date(order.created_at).toLocaleString("id-ID")}
                  </td>

                  <td className="px-4 py-3 text-center">
                    <button
                      onClick={() =>
                        navigate(`/orders/${order.order_id}`)
                      }
                      className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded flex items-center gap-1 mx-auto shadow transition active:scale-95"
                    >
                      <Eye size={16} /> Lihat
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default Orders;
