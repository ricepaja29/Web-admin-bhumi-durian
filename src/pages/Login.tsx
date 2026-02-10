import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const navigate = useNavigate();

  const auth = useAuth(); // guard
  const login = auth?.login;
  const isAuthenticated = auth?.isAuthenticated;

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // ✅ redirect AMAN (TIDAK LOOP)
  if (isAuthenticated) {
    navigate('/dashboard', { replace: true });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    // fallback biar ga blank walau auth error
    if (!login) {
      navigate('/dashboard');
      return;
    }

    const success = await login(email, password);

    if (!success) {
      setError('Email atau password salah!');
    } else {
      navigate('/dashboard');
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-2xl p-8">
          {/* LOGO */}
          <div className="text-center mb-8">
            <img
              src="/logobumidurian.png"
              alt="Bhumi Durian Logo"
              className="mx-auto h-24 w-24 object-contain"
            />
            <h2 className="mt-4 text-3xl font-extrabold text-orange-600">
              Admin Panel
            </h2>
            <p className="text-gray-600 mt-2">
              Sign in to continue
            </p>
          </div>

          {/* FORM */}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-yellow-500"
                placeholder="admin@bhumidurian.com"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 pr-12 rounded-xl border-2 border-gray-200 focus:ring-2 focus:ring-yellow-500"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  className="absolute right-3 top-3"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5 text-gray-400" />
                  ) : (
                    <Eye className="w-5 h-5 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div className="bg-red-100 text-red-700 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl text-white font-bold bg-gradient-to-r from-yellow-500 to-orange-500 hover:opacity-90"
            >
              {loading ? 'Signing in...' : 'Login'}
            </button>
          </form>

          <p className="text-xs text-center text-gray-500 mt-6">
            © 2026 Bhumi Durian
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
