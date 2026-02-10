import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart
} from 'recharts';
import {
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  TrendingUp,
  TrendingDown,
  Activity
} from 'lucide-react';
import { getDashboardStats } from '../services/dashboardApi';

type DashboardStats = {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
};

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalRevenue: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalCustomers: 0,
  });

  const [loading, setLoading] = useState(true);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const [animateCards, setAnimateCards] = useState(false);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data);
        setTimeout(() => setAnimateCards(true), 100);
      } catch (error) {
        console.error('Gagal mengambil dashboard stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400 text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const chartData = [
    { name: 'Revenue', value: stats.totalRevenue, color: '#10b981' },
    { name: 'Orders', value: stats.totalOrders, color: '#3b82f6' },
    { name: 'Products', value: stats.totalProducts, color: '#f59e0b' },
    { name: 'Customers', value: stats.totalCustomers, color: '#8b5cf6' },
  ];

  // Mock data untuk trend (bisa diganti dengan data real)
  const trendData = [
    { month: 'Jan', revenue: stats.totalRevenue * 0.6, orders: stats.totalOrders * 0.5 },
    { month: 'Feb', revenue: stats.totalRevenue * 0.7, orders: stats.totalOrders * 0.6 },
    { month: 'Mar', revenue: stats.totalRevenue * 0.75, orders: stats.totalOrders * 0.75 },
    { month: 'Apr', revenue: stats.totalRevenue * 0.85, orders: stats.totalOrders * 0.8 },
    { month: 'May', revenue: stats.totalRevenue * 0.9, orders: stats.totalOrders * 0.9 },
    { month: 'Jun', revenue: stats.totalRevenue, orders: stats.totalOrders },
  ];

  const statCards = [
    {
      id: 'revenue',
      title: 'Total Revenue',
      value: `Rp ${stats.totalRevenue.toLocaleString('id-ID')}`,
      icon: DollarSign,
      bgColor: 'bg-gradient-to-br from-green-400 to-green-600',
      iconBg: 'bg-green-100',
      iconColor: 'text-green-600',
      trend: '+12.5%',
      trendUp: true
    },
    {
      id: 'orders',
      title: 'Total Orders',
      value: stats.totalOrders.toLocaleString(),
      icon: ShoppingCart,
      bgColor: 'bg-gradient-to-br from-blue-400 to-blue-600',
      iconBg: 'bg-blue-100',
      iconColor: 'text-blue-600',
      trend: '+8.3%',
      trendUp: true
    },
    {
      id: 'products',
      title: 'Products',
      value: stats.totalProducts.toLocaleString(),
      icon: Package,
      bgColor: 'bg-gradient-to-br from-yellow-400 to-yellow-600',
      iconBg: 'bg-yellow-100',
      iconColor: 'text-yellow-600',
      trend: '+5.1%',
      trendUp: true
    },
    {
      id: 'customers',
      title: 'Customers',
      value: stats.totalCustomers.toLocaleString(),
      icon: Users,
      bgColor: 'bg-gradient-to-br from-purple-400 to-purple-600',
      iconBg: 'bg-purple-100',
      iconColor: 'text-purple-600',
      trend: '-2.4%',
      trendUp: false
    }
  ];

  return (
    <div className="space-y-8 p-6 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 min-h-screen">
      
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">
            Dashboard Overview
          </h1>
          <p className="text-gray-600 dark:text-gray-400 flex items-center gap-2">
            <Activity className="w-4 h-4" />
            Real-time business metrics
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 px-4 py-2 rounded-lg shadow-sm">
          <p className="text-sm text-gray-500">Last updated</p>
          <p className="font-semibold text-gray-800 dark:text-white">
            {new Date().toLocaleTimeString('id-ID')}
          </p>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, index) => {
          const Icon = card.icon;
          const isSelected = selectedCard === card.id;
          
          return (
            <div
              key={card.id}
              onClick={() => setSelectedCard(isSelected ? null : card.id)}
              className={`
                bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg
                cursor-pointer transition-all duration-300 transform
                hover:scale-105 hover:shadow-2xl
                ${isSelected ? 'ring-4 ring-orange-400 scale-105' : ''}
                ${animateCards ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
              `}
              style={{ 
                transitionDelay: `${index * 100}ms`,
                animation: animateCards ? 'slideUp 0.5s ease-out forwards' : 'none'
              }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className={`p-3 rounded-xl ${card.iconBg} ${card.iconColor} transition-transform duration-300 hover:rotate-12`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className={`flex items-center gap-1 text-sm font-semibold ${card.trendUp ? 'text-green-600' : 'text-red-600'}`}>
                  {card.trendUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                  {card.trend}
                </div>
              </div>
              
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{card.title}</p>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">
                {card.value}
              </h2>
              
              {/* Mini sparkline */}
              <div className="h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full ${card.bgColor} rounded-full transition-all duration-1000`}
                  style={{ width: isSelected ? '100%' : '60%' }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Bar Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-shadow duration-300">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Overview Statistics</h3>
            <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Bar 
                dataKey="value" 
                fill="#f59e0b" 
                radius={[12, 12, 0, 0]}
                animationDuration={1000}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Area Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-shadow duration-300">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Revenue Trend</h3>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span className="w-3 h-3 rounded-full bg-orange-500"></span>
              6 Months
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={trendData}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f97316" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#f97316" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#f97316"
                strokeWidth={3}
                fillOpacity={1}
                fill="url(#colorRevenue)"
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Line Chart */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-shadow duration-300 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Orders & Revenue Comparison</h3>
            <div className="flex gap-4 text-sm">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-orange-500"></span>
                <span className="text-gray-600 dark:text-gray-400">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-blue-500"></span>
                <span className="text-gray-600 dark:text-gray-400">Orders</span>
              </div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={trendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="month" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#1f2937', 
                  border: 'none', 
                  borderRadius: '8px',
                  color: '#fff'
                }}
              />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#f97316"
                strokeWidth={3}
                dot={{ r: 6, fill: '#f97316' }}
                animationDuration={1500}
              />
              <Line
                type="monotone"
                dataKey="orders"
                stroke="#3b82f6"
                strokeWidth={3}
                dot={{ r: 6, fill: '#3b82f6' }}
                animationDuration={1500}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default Dashboard;