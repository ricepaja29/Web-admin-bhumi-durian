import React, { useEffect, useState } from "react";
import { Loader2, User, Mail, MapPin, Phone, Shield } from "lucide-react";

const BACKEND_URL = "http://192.168.31.101:9090/api/v1";

interface UserProfile {
  user_id: number;
  username: string;
  email: string;
  role: string;
  alamat?: string;
  nohp?: string;
  createdAt: string;
  updatedAt: string;
}

const Profile: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const token = localStorage.getItem("token");
  const userId = localStorage.getItem("user_id"); // 🔥 pakai ID

  useEffect(() => {
    // ❗ GUARD ANTI LOADING MUTER
    if (!token || !userId) {
      setError("User belum login");
      setLoading(false);
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await fetch(
          `${BACKEND_URL}/users/${userId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!res.ok) {
          throw new Error("Gagal mengambil data profile");
        }

        const json = await res.json();
        setProfile(json.data);
      } catch (err: any) {
        setError(err.message || "Terjadi kesalahan");
      } finally {
        setLoading(false); // ✅ WAJIB
      }
    };

    fetchProfile();
  }, [token, userId]);

  // ================= LOADING =================
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="w-6 h-6 animate-spin text-gray-500" />
      </div>
    );
  }

  // ================= ERROR =================
  if (error || !profile) {
    return (
      <div className="p-6 text-center text-red-500">
        {error || "Data profile tidak ditemukan"}
      </div>
    );
  }

  // ================= UI =================
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* HEADER */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow border dark:border-gray-700">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white text-2xl font-bold">
            {profile.username[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">{profile.username}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {profile.email}
            </p>
          </div>
        </div>
      </div>

      {/* INFO */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow border dark:border-gray-700 divide-y dark:divide-gray-700">
        <InfoRow icon={<User />} label="Username" value={profile.username} />
        <InfoRow icon={<Mail />} label="Email" value={profile.email} />
        <InfoRow icon={<Shield />} label="Role" value={profile.role} />
        <InfoRow icon={<MapPin />} label="Alamat" value={profile.alamat || "-"} />
        <InfoRow icon={<Phone />} label="No HP" value={profile.nohp || "-"} />
      </div>

      {/* META */}
      <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
        Dibuat: {new Date(profile.createdAt).toLocaleString("id-ID")} <br />
        Terakhir update: {new Date(profile.updatedAt).toLocaleString("id-ID")}
      </div>
    </div>
  );
};

const InfoRow = ({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) => (
  <div className="flex items-center gap-4 p-4">
    <div className="text-gray-500">{icon}</div>
    <div className="flex-1">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="font-medium">{value}</p>
    </div>
  </div>
);

export default Profile;
