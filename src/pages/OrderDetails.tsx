import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Package,
  User,
  CreditCard,
  MapPin,
  Calendar,
} from "lucide-react";

const BACKEND_URL = "http://192.168.31.174:9090";

/* ======================
   Interface SESUAI DB
====================== */

interface OrderItem {
  product_id: number;
  product_name: string;
  quantity: number;
  price: number;
}

interface OrderDetail {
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
  items: OrderItem[];
}

const OrderDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchDetail();
    // eslint-disable-next-line
  }, [id]);

  const fetchDetail = async () => {
    try {
      const res = await fetch(
        `${BACKEND_URL}/api/v1/orders/admin/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (!res.ok) {
        setOrder(null);
        return;
      }
      const json = await res.json();
      setOrder(json.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (status: string, paymentStatus: string) => {
    if (!order) return;
    if (!window.confirm("Yakin ingin memperbarui status pesanan?")) return;

    setUpdating(true);
    try {
      const res = await fetch(
        `${BACKEND_URL}/api/v1/orders/admin/${order.order_id}/status`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
            payment_status: paymentStatus,
          }),
        }
      );
      if (!res.ok) throw new Error();
      fetchDetail();
    } catch {
      alert("Gagal memperbarui status");
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="animate-spin w-6 h-6 text-gray-500 dark:text-gray-300" />
      </div>
    );

  if (!order)
    return (
      <div className="p-8 text-center text-gray-500 dark:text-gray-400">
        Order tidak ditemukan
      </div>
    );

  const badge = (color: string) =>
    `px-3 py-1 rounded-full text-xs font-semibold ${color}`;

  return (
    <div className="min-h-screen p-6 bg-gray-100 dark:bg-gradient-to-br dark:from-gray-900 dark:via-gray-900 dark:to-black">
      <div className="max-w-5xl mx-auto">

        {/* BACK */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-2 text-gray-700 hover:text-black dark:text-gray-300 dark:hover:text-white"
        >
          <ArrowLeft className="w-5 h-5" /> Kembali
        </button>

        {/* CARD */}
        <div className="rounded-2xl overflow-hidden shadow-2xl bg-white dark:bg-[#1c2634] text-gray-900 dark:text-gray-100">

          {/* HEADER */}
          <div className="bg-gradient-to-r from-indigo-600 to-blue-600 p-6 flex justify-between text-white">
            <div>
              <h1 className="text-3xl font-bold">Order #{order.order_id}</h1>
              <p className="flex items-center gap-2 text-sm text-indigo-100 mt-1">
                <Calendar className="w-4 h-4" />
                {new Date(order.created_at).toLocaleString("id-ID")}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-indigo-100">Total Pembayaran</p>
              <p className="text-3xl font-bold">
                Rp {order.total_price.toLocaleString("id-ID")}
              </p>
            </div>
          </div>

          {/* INFO */}
          <div className="p-6 grid md:grid-cols-2 gap-6 border-b border-gray-200 dark:border-gray-700">
            <div className="space-y-4">
              <div className="flex gap-3">
                <User className="text-blue-500" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">User ID</p>
                  <p className="font-semibold">{order.user_id}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <Package className="text-purple-500" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Tipe Order</p>
                  <p className="font-semibold">{order.order_type}</p>
                </div>
              </div>

              <div className="flex gap-3">
                <MapPin className="text-green-500" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Alamat Pengiriman</p>
                  <p>{order.shipping_address || "-"}</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-3">
                <CreditCard className="text-orange-500" />
                <div>
                  <p className="text-sm text-gray-500 dark:text-gray-400">Metode Pembayaran</p>
                  <p className="font-semibold">{order.payment_method}</p>
                </div>
              </div>

              <div className="rounded-xl p-4 space-y-3 bg-gray-100 dark:bg-[#243144]">
                <div className="flex justify-between">
                  <span>Status Order</span>
                  <span className={badge("bg-yellow-500/20 text-yellow-500")}>
                    {order.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Status Pembayaran</span>
                  <span className={badge("bg-blue-500/20 text-blue-500")}>
                    {order.payment_status.toUpperCase()}
                  </span>
                </div>

                {order.payment_status === "verifying" && (
                  <div className="pt-4 flex gap-3">
                    <button
                      disabled={updating}
                      onClick={() => updateOrderStatus("confirmed", "paid")}
                      className="flex-1 bg-green-600 hover:bg-green-700 py-2 rounded-xl font-semibold text-white disabled:opacity-50"
                    >
                      Konfirmasi
                    </button>
                    <button
                      disabled={updating}
                      onClick={() => updateOrderStatus("cancelled", "rejected")}
                      className="flex-1 bg-red-600 hover:bg-red-700 py-2 rounded-xl font-semibold text-white disabled:opacity-50"
                    >
                      Tolak
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ITEMS */}
          <div className="p-6">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
              <Package /> Item Pesanan
            </h2>

            <div className="rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700">
              <table className="w-full text-sm">
                <thead className="bg-gray-100 dark:bg-[#243144] text-gray-600 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3 text-left">Produk</th>
                    <th className="px-4 py-3 text-center">Harga</th>
                    <th className="px-4 py-3 text-center">Qty</th>
                    <th className="px-4 py-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items.map((item, i) => (
                    <tr key={i} className="border-t border-gray-200 dark:border-gray-700">
                      <td className="px-4 py-3">{item.product_name}</td>
                      <td className="px-4 py-3 text-center">
                        Rp {item.price.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <span className="px-3 py-1 bg-blue-600/20 rounded-full">
                          {item.quantity}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        Rp {(item.price * item.quantity).toLocaleString("id-ID")}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-100 dark:bg-[#243144]">
                  <tr>
                    <td colSpan={3} className="px-4 py-3 text-right font-bold">
                      Total
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-blue-600 dark:text-blue-400">
                      Rp {order.total_price.toLocaleString("id-ID")}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          {/* BUKTI */}
          {order.bukti_pembayaran && (
            <div className="flex justify-center p-6 bg-gray-100 dark:bg-[#243144]">
              <img
                src={`${BACKEND_URL}/${order.bukti_pembayaran}`}
                className="max-w-md rounded-xl shadow-lg"
                alt="Bukti Pembayaran"
              />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
