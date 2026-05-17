import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, AlertTriangle } from 'lucide-react';

interface Product {
  product_id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  rating: number;
  stock: number;
  created_by: number;
}

// DELETE CONFIRMATION MODAL
// ============================================================
interface DeleteModalProps {
  product: Product | null;
  onConfirm: () => void;
  onCancel: () => void;
}

const DeleteModal: React.FC<DeleteModalProps> = ({ product, onConfirm, onCancel }) => {
  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ animation: 'fadeIn 0.2s ease' }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onCancel}
      />

      {/* Modal */}
      <div
        className="relative bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center"
        style={{ animation: 'popUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)' }}
      >
        {/* Icon */}
        <div
          className="mx-auto mb-5 flex items-center justify-center w-16 h-16 rounded-full"
          style={{
            background: 'linear-gradient(135deg, #fee2e2, #fecaca)',
            animation: 'shake 0.5s 0.3s ease both',
          }}
        >
          <Trash2 size={28} className="text-red-500" />
        </div>

        {/* Title */}
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Hapus Produk?
        </h2>

        {/* Description */}
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-7">
          Kamu akan menghapus{' '}
          <span className="font-semibold text-red-500">"{product.name}"</span>.
          <br />
          Tindakan ini tidak dapat dibatalkan.
        </p>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 py-3 rounded-xl text-sm font-semibold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all hover:-translate-y-0.5"
          >
            Batal
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-3 rounded-xl text-sm font-semibold text-white transition-all hover:-translate-y-0.5"
            style={{
              background: 'linear-gradient(135deg, #ef4444, #dc2626)',
              boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)',
            }}
          >
            Ya, Hapus
          </button>
        </div>
      </div>

      {/* Keyframe styles */}
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0 }
          to   { opacity: 1 }
        }
        @keyframes popUp {
          from { opacity: 0; transform: scale(0.85) translateY(20px) }
          to   { opacity: 1; transform: scale(1)    translateY(0)    }
        }
        @keyframes shake {
          0%,100% { transform: rotate(0deg)  }
          20%     { transform: rotate(-8deg) }
          40%     { transform: rotate(8deg)  }
          60%     { transform: rotate(-5deg) }
          80%     { transform: rotate(5deg)  }
        }
      `}</style>
    </div>
  );
};

const Products: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Modal state
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const BACKEND_URL = 'http://192.168.31.174:9090';

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch(`${BACKEND_URL}/api/v1/products`);
        if (!res.ok) throw new Error('Gagal mengambil produk');
        const data = await res.json();
        setProducts(data);
      } catch {
        setError('Gagal memuat data');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleDeleteProduct = async () => {
    if (!deleteTarget) return;

    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setDeleteTarget(null);
        return alert('Token tidak ditemukan');
      }

      const res = await fetch(`${BACKEND_URL}/api/v1/products/${deleteTarget.product_id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!res.ok) throw new Error();

      setProducts(prev => prev.filter(p => p.product_id !== deleteTarget.product_id));
    } catch {
      alert('Gagal menghapus produk');
    } finally {
      setDeleteTarget(null);
    }
  };

  const categories = ['all', 'makanan', 'minuman bhumi', 'olahan durian', 'cemilan'];

  const filteredProducts = products.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCategory =
      selectedCategory === 'all' || p.category.toLowerCase() === selectedCategory;
    return matchSearch && matchCategory;
  });

  const formatRupiah = (n: number) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(n);

  const stockBadge = (stock: number) => {
    if (stock === 0)
      return (
        <span className="px-2 py-1 text-xs bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 rounded-full">
          Habis
        </span>
      );
    if (stock < 10)
      return (
        <span className="px-2 py-1 text-xs bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 rounded-full">
          Sedikit
        </span>
      );
    return (
      <span className="px-2 py-1 text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-full">
        Tersedia
      </span>
    );
  };

  if (loading)
    return <div className="text-gray-600 dark:text-gray-400">Loading...</div>;
  if (error)
    return <div className="text-red-500 dark:text-red-400">{error}</div>;

  return (
    <div className="space-y-6">

      {/* DELETE MODAL */}
      <DeleteModal
        product={deleteTarget}
        onConfirm={handleDeleteProduct}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Produk</h1>
          <p className="text-gray-600 dark:text-gray-400">Kelola produk</p>
        </div>
        <Link
          to="/products/add"
          className="flex items-center gap-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600"
        >
          <Plus size={16} />
          Tambah Produk
        </Link>
      </div>

      {/* FILTER */}
      <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
          <input
            className="w-full pl-10 pr-4 py-2 border rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-700 placeholder-gray-400 dark:placeholder-gray-500"
            placeholder="Cari produk..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <select
          className="border rounded-lg px-3 py-2 capitalize bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 border-gray-300 dark:border-gray-700"
          value={selectedCategory}
          onChange={e => setSelectedCategory(e.target.value)}
        >
          {categories.map(c => (
            <option key={c} value={c}>
              {c === 'all' ? 'Semua Kategori' : c}
            </option>
          ))}
        </select>
      </div>

      {/* LIST */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredProducts.map(p => (
          <div
            key={p.product_id}
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden flex flex-col"
          >
            <img
              src={`${BACKEND_URL}/${p.image_url}`}
              alt={p.name}
              className="h-48 w-full object-cover"
            />
            <div className="p-4 flex flex-col flex-1">
              <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{p.category}</p>
              <h3 className="font-semibold truncate text-gray-900 dark:text-gray-100">{p.name}</h3>
              <div className="flex justify-between items-center my-2">
                <span className="font-bold text-gray-900 dark:text-gray-100">
                  {formatRupiah(p.price)}
                </span>
                {stockBadge(p.stock)}
              </div>
              <div className="mt-auto pt-3 border-t border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <span className="text-sm text-gray-600 dark:text-gray-400">Stok: {p.stock}</span>
                <div className="flex gap-2">
                  <Link
                    to={`/products/edit/${p.product_id}`}
                    className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-600 dark:text-blue-400"
                  >
                    <Edit size={16} />
                  </Link>
                  {/* Trigger modal, bukan window.confirm */}
                  <button
                    onClick={() => setDeleteTarget(p)}
                    className="p-2 rounded-lg bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 text-red-600 dark:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center text-gray-500 dark:text-gray-400 py-10">
          Tidak ada produk
        </div>
      )}
    </div>
  );
};

export default Products;