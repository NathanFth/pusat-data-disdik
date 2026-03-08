"use client";

import React, { useState, useEffect, useRef } from "react";

// Interfaces
interface DriveFile {
  id: string;
  name: string;
  size?: string;
  createdTime?: string;
  description?: string;
  webViewLink?: string;
}

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  // State untuk Waktu dan Status Client
  const [isMounted, setIsMounted] = useState(false);
  const [currentDateStr, setCurrentDateStr] = useState("");
  const [currentTimeStr, setCurrentTimeStr] = useState("");

  // Storage States
  const [currentFolder, setCurrentFolder] = useState<string | null>(null);
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Efek untuk Waktu (Hanya berjalan di Client)
  useEffect(() => {
    setIsMounted(true);

    const updateTime = () => {
      const now = new Date();
      setCurrentDateStr(
        now.toLocaleDateString("id-ID", {
          weekday: "long",
          year: "numeric",
          month: "long",
          day: "numeric",
        }),
      );
      setCurrentTimeStr(now.toLocaleTimeString("id-ID"));
    };

    updateTime(); // Panggil sekali saat mount
    const timer = setInterval(updateTime, 1000);

    return () => clearInterval(timer);
  }, []);

  // Format Bytes to KB/MB
  const formatBytes = (bytes: string | undefined) => {
    if (!bytes) return "Unknown size";
    const size = parseInt(bytes);
    if (size < 1024 * 1024) return (size / 1024).toFixed(2) + " KB";
    return (size / (1024 * 1024)).toFixed(2) + " MB";
  };

  // Fetch Files
  const fetchFiles = async (bidang: string) => {
    setIsLoadingFiles(true);
    try {
      const res = await fetch(`/api/drive?bidang=${bidang}`);
      const data = await res.json();
      if (data.success) {
        setFiles(data.files);
      }
    } catch (error) {
      console.error("Error fetching files:", error);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  // Handle Folder Click
  const handleFolderClick = (bidang: string) => {
    setCurrentFolder(bidang);
    fetchFiles(bidang);
  };

  // Handle File Upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentFolder) return;

    setIsUploading(true);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("bidang", currentFolder);

    try {
      const res = await fetch("/api/drive", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (data.success) {
        alert("File berhasil diunggah!");
        fetchFiles(currentFolder);
      } else {
        alert("Gagal mengunggah file: " + data.error);
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Terjadi kesalahan saat mengunggah file.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // Handle Delete File
  const handleDelete = async (fileId: string) => {
    if (!confirm("Apakah Anda yakin ingin menghapus file ini?")) return;

    try {
      const res = await fetch(`/api/drive?fileId=${fileId}`, {
        method: "DELETE",
      });
      const data = await res.json();

      if (data.success) {
        if (currentFolder) fetchFiles(currentFolder);
      } else {
        alert("Gagal menghapus file: " + data.error);
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Terjadi kesalahan saat menghapus file.");
    }
  };

  const getFolderTitle = (folder: string) => {
    const map: Record<string, string> = {
      sekretariat: "🏛️ Sekretariat",
      paud: "👶 PAUD-DIKMAS",
      sd: "📚 Bidang SD",
      smp: "🎓 Bidang SMP",
      kpbs: "⭐ Bidang KPBS",
    };
    return map[folder] || folder;
  };

  // Mencegah Hydration Mismatch secara ekstrim (Optional, tapi sangat aman)
  if (!isMounted) {
    return null; // Tampilkan kosong sebentar sampai client siap
  }

  return (
    <div className="h-screen w-full gradient-bg overflow-auto">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/10 backdrop-blur-lg border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center shadow-lg">
                <svg viewBox="0 0 48 48" className="w-10 h-10">
                  <path
                    d="M24 4 L38 10 L38 24 C38 34 24 42 24 42 C24 42 10 34 10 24 L10 10 Z"
                    fill="#C41E3A"
                  />
                  <path
                    d="M24 14 L27.5 22 L36 22 L29.5 27 L32 35 L24 30.5 L16 35 L18.5 27 L12 22 L20.5 22 Z"
                    fill="#FFD700"
                  />
                  <ellipse
                    cx="15"
                    cy="16"
                    rx="4"
                    ry="6"
                    fill="#FFD700"
                    opacity="0.8"
                    transform="rotate(-30 15 16)"
                  />
                  <ellipse
                    cx="33"
                    cy="16"
                    rx="4"
                    ry="6"
                    fill="#FFD700"
                    opacity="0.8"
                    transform="rotate(30 33 16)"
                  />
                </svg>
              </div>
              <div>
                <h1 className="text-xl md:text-2xl font-bold text-white">
                  Pusat Data Terintegrasi
                </h1>
                <p className="text-sky-200 text-sm">
                  Dinas Pendidikan Kabupaten Garut
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden md:flex items-center gap-2 bg-white/20 rounded-full px-4 py-2">
                <span className="pulse-dot w-2 h-2 bg-green-400 rounded-full"></span>
                <span className="text-white text-sm">Live Data</span>
              </div>
              <div className="text-right">
                <p className="text-white font-medium">{currentDateStr}</p>
                <p className="text-sky-200 text-sm">{currentTimeStr}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Bidang Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-wrap gap-2 justify-center">
          {[
            { id: "overview", label: "📊 Dashboard" },
            { id: "storage", label: "💾 Pusat Data" },
            { id: "sekretariat", label: "🏛️ Sekretariat" },
            { id: "paud", label: "👶 PAUD-DIKMAS" },
            { id: "sd", label: "📚 Bidang SD" },
            { id: "smp", label: "🎓 Bidang SMP" },
            { id: "kpbs", label: "⭐ Bidang KPBS" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setCurrentFolder(null);
              }}
              className={`bidang-tab px-4 py-2 rounded-full text-sm font-semibold ${
                activeTab === tab.id
                  ? "active"
                  : "bg-white/20 text-white hover:bg-white/30"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area */}
      <div className="max-w-7xl mx-auto px-4 pb-8">
        {/* Dashboard / Overview Section */}
        {activeTab === "overview" && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div
                className="stat-card rounded-2xl p-5 card-hover animate-in"
                style={{ animationDelay: "0.1s" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl">🏫</span>
                  <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                    +2.3%
                  </span>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-slate-800">
                  1,847
                </p>
                <p className="text-slate-500 text-sm">Total Sekolah</p>
              </div>
              <div
                className="stat-card rounded-2xl p-5 card-hover animate-in"
                style={{ animationDelay: "0.2s" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl">👨‍🎓</span>
                  <span className="text-xs font-medium text-green-600 bg-green-100 px-2 py-1 rounded-full">
                    +5.1%
                  </span>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-slate-800">
                  456,782
                </p>
                <p className="text-slate-500 text-sm">Total Siswa</p>
              </div>
              <div
                className="stat-card rounded-2xl p-5 card-hover animate-in"
                style={{ animationDelay: "0.3s" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl">👩‍🏫</span>
                  <span className="text-xs font-medium text-blue-600 bg-blue-100 px-2 py-1 rounded-full">
                    +1.8%
                  </span>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-slate-800">
                  24,156
                </p>
                <p className="text-slate-500 text-sm">Total Guru</p>
              </div>
              <div
                className="stat-card rounded-2xl p-5 card-hover animate-in"
                style={{ animationDelay: "0.4s" }}
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-3xl">📍</span>
                  <span className="text-xs font-medium text-purple-600 bg-purple-100 px-2 py-1 rounded-full">
                    42
                  </span>
                </div>
                <p className="text-2xl md:text-3xl font-bold text-slate-800">
                  42
                </p>
                <p className="text-slate-500 text-sm">Kecamatan</p>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="stat-card rounded-2xl p-6 card-hover">
                <h3 className="font-bold text-slate-800 mb-4">
                  📈 Distribusi Siswa per Jenjang
                </h3>
                <div className="flex items-end justify-around h-48 gap-4">
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className="w-16 bg-gradient-to-t from-amber-500 to-amber-400 rounded-t-lg chart-bar"
                      style={{ height: "45%" }}
                    ></div>
                    <span className="text-xs font-medium text-slate-600">
                      PAUD
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      89,234
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className="w-16 bg-gradient-to-t from-sky-500 to-sky-400 rounded-t-lg chart-bar"
                      style={{ height: "85%" }}
                    ></div>
                    <span className="text-xs font-medium text-slate-600">
                      SD
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      215,678
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className="w-16 bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg chart-bar"
                      style={{ height: "65%" }}
                    ></div>
                    <span className="text-xs font-medium text-slate-600">
                      SMP
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      134,542
                    </span>
                  </div>
                  <div className="flex flex-col items-center gap-2">
                    <div
                      className="w-16 bg-gradient-to-t from-purple-500 to-purple-400 rounded-t-lg chart-bar"
                      style={{ height: "25%" }}
                    ></div>
                    <span className="text-xs font-medium text-slate-600">
                      DIKMAS
                    </span>
                    <span className="text-sm font-bold text-slate-800">
                      17,328
                    </span>
                  </div>
                </div>
              </div>
              <div className="stat-card rounded-2xl p-6 card-hover">
                <h3 className="font-bold text-slate-800 mb-4">
                  🎯 Status Akreditasi Sekolah
                </h3>
                <div className="flex items-center justify-center gap-8">
                  <div className="relative w-36 h-36">
                    <svg
                      viewBox="0 0 100 100"
                      className="w-full h-full transform -rotate-90"
                    >
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="12"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="12"
                        strokeDasharray="175.9 251.3"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="#3b82f6"
                        strokeWidth="12"
                        strokeDasharray="50.3 251.3"
                        strokeDashoffset="-175.9"
                        strokeLinecap="round"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="40"
                        fill="none"
                        stroke="#f59e0b"
                        strokeWidth="12"
                        strokeDasharray="25.1 251.3"
                        strokeDashoffset="-226.2"
                        strokeLinecap="round"
                      />
                    </svg>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-2xl font-bold text-slate-800">70%</p>
                        <p className="text-xs text-slate-500">Akreditasi A</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 bg-green-500 rounded-full"></span>
                      <span className="text-sm text-slate-600">
                        A: 1,293 (70%)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 bg-blue-500 rounded-full"></span>
                      <span className="text-sm text-slate-600">
                        B: 369 (20%)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 bg-amber-500 rounded-full"></span>
                      <span className="text-sm text-slate-600">
                        C: 185 (10%)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
              <div className="stat-card rounded-2xl p-5 card-hover border-l-4 border-sky-500">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">🏛️</span>
                  <h4 className="font-bold text-slate-800">Sekretariat</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Pegawai</span>{" "}
                    <span className="font-semibold text-slate-700">156</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Program</span>{" "}
                    <span className="font-semibold text-slate-700">24</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                    <div
                      className="progress-bar h-2 rounded-full"
                      style={{ width: "87%" }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-500">
                    Realisasi Anggaran: 87%
                  </p>
                </div>
              </div>
              <div className="stat-card rounded-2xl p-5 card-hover border-l-4 border-amber-500">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">👶</span>
                  <h4 className="font-bold text-slate-800">PAUD-DIKMAS</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Lembaga</span>{" "}
                    <span className="font-semibold text-slate-700">892</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Peserta Didik</span>{" "}
                    <span className="font-semibold text-slate-700">89,234</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                    <div
                      className="progress-bar h-2 rounded-full"
                      style={{ width: "92%" }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-500">APK PAUD: 92%</p>
                </div>
              </div>
              <div className="stat-card rounded-2xl p-5 card-hover border-l-4 border-blue-500">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">📚</span>
                  <h4 className="font-bold text-slate-800">Bidang SD</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sekolah</span>{" "}
                    <span className="font-semibold text-slate-700">1,256</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Siswa</span>{" "}
                    <span className="font-semibold text-slate-700">
                      215,678
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                    <div
                      className="progress-bar h-2 rounded-full"
                      style={{ width: "98%" }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-500">APM SD: 98.5%</p>
                </div>
              </div>
              <div className="stat-card rounded-2xl p-5 card-hover border-l-4 border-emerald-500">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">🎓</span>
                  <h4 className="font-bold text-slate-800">Bidang SMP</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Sekolah</span>{" "}
                    <span className="font-semibold text-slate-700">412</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Siswa</span>{" "}
                    <span className="font-semibold text-slate-700">
                      134,542
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                    <div
                      className="progress-bar h-2 rounded-full"
                      style={{ width: "95%" }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-500">APM SMP: 95.2%</p>
                </div>
              </div>
              <div className="stat-card rounded-2xl p-5 card-hover border-l-4 border-purple-500">
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl">⭐</span>
                  <h4 className="font-bold text-slate-800">Bidang KPBS</h4>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Bersertifikasi</span>{" "}
                    <span className="font-semibold text-slate-700">18,234</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Pelatihan</span>{" "}
                    <span className="font-semibold text-slate-700">145</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 mt-2">
                    <div
                      className="progress-bar h-2 rounded-full"
                      style={{ width: "75%" }}
                    ></div>
                  </div>
                  <p className="text-xs text-slate-500">Sertifikasi: 75%</p>
                </div>
              </div>
            </div>

            <div className="stat-card rounded-2xl p-6">
              <h3 className="font-bold text-slate-800 mb-4">
                📋 Aktivitas Terkini
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                  <span className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center text-lg">
                    ✅
                  </span>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">
                      Data guru SD berhasil diperbarui
                    </p>
                    <p className="text-sm text-slate-500">
                      Bidang SD • 2 jam yang lalu
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                  <span className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-lg">
                    📊
                  </span>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">
                      Laporan bulanan PAUD diselesaikan
                    </p>
                    <p className="text-sm text-slate-500">
                      PAUD-DIKMAS • 5 jam yang lalu
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-3 bg-slate-50 rounded-xl">
                  <span className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center text-lg">
                    🔔
                  </span>
                  <div className="flex-1">
                    <p className="font-medium text-slate-800">
                      Sinkronisasi data Dapodik selesai
                    </p>
                    <p className="text-sm text-slate-500">
                      Sekretariat • 1 hari yang lalu
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Storage Section */}
        {activeTab === "storage" && (
          <div className="space-y-6">
            <div className="stat-card rounded-2xl p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <span className="text-3xl">💾</span> Pusat Data Penyimpanan
                Terpadu
              </h2>

              {!currentFolder ? (
                <>
                  <p className="text-slate-600 mb-6">
                    Kelola dan simpan dokumen penting untuk setiap bidang ke
                    Google Drive
                  </p>
                  <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                    {[
                      {
                        id: "sekretariat",
                        icon: "🏛️",
                        name: "Sekretariat",
                        desc: "Dokumen Umum",
                      },
                      {
                        id: "paud",
                        icon: "👶",
                        name: "PAUD-DIKMAS",
                        desc: "Data PAUD",
                      },
                      {
                        id: "sd",
                        icon: "📚",
                        name: "Bidang SD",
                        desc: "Data Sekolah Dasar",
                      },
                      {
                        id: "smp",
                        icon: "🎓",
                        name: "Bidang SMP",
                        desc: "Data Menengah",
                      },
                      {
                        id: "kpbs",
                        icon: "⭐",
                        name: "Bidang KPBS",
                        desc: "Ketenagaan & Budaya",
                      },
                    ].map((folder) => (
                      <div
                        key={folder.id}
                        onClick={() => handleFolderClick(folder.id)}
                        className="bg-white border hover:border-sky-500 rounded-xl p-4 cursor-pointer hover:shadow-lg transition transform hover:scale-105"
                      >
                        <div className="text-center">
                          <span className="text-4xl block mb-2">
                            {folder.icon}
                          </span>
                          <h3 className="font-bold text-slate-800">
                            {folder.name}
                          </h3>
                          <p className="text-sm text-slate-500">
                            {folder.desc}
                          </p>
                          <div className="mt-3 text-xs">
                            <p className="text-sky-600 font-semibold">
                              Buka Folder ➡️
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-slate-800">
                      {getFolderTitle(currentFolder)}
                    </h3>
                    <button
                      onClick={() => setCurrentFolder(null)}
                      className="px-4 py-2 bg-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-slate-300"
                    >
                      ← Kembali
                    </button>
                  </div>

                  <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl p-6 mb-6 text-center">
                    <input
                      type="file"
                      id="file-input"
                      className="hidden"
                      ref={fileInputRef}
                      onChange={handleFileUpload}
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                      className="px-6 py-3 bg-gradient-to-r from-sky-500 to-blue-600 text-white rounded-lg font-semibold hover:shadow-lg transition disabled:opacity-50"
                    >
                      {isUploading
                        ? "⏳ Mengunggah ke Drive..."
                        : "📤 Unggah File Baru"}
                    </button>
                    <p className="text-sm text-slate-500 mt-3">
                      File akan langsung tersimpan di Google Drive
                    </p>
                  </div>

                  <div className="space-y-2">
                    {isLoadingFiles ? (
                      <p className="text-slate-500 text-center py-8">
                        Memuat file dari Google Drive...
                      </p>
                    ) : files.length === 0 ? (
                      <p className="text-slate-500 text-center py-8">
                        Tidak ada file dalam folder ini
                      </p>
                    ) : (
                      files.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between bg-slate-50 hover:bg-slate-100 p-4 rounded-lg transition border"
                        >
                          <div className="flex items-center gap-4 flex-1">
                            <span className="text-2xl">📄</span>
                            <div className="flex-1 min-w-0">
                              <a
                                href={file.webViewLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-blue-600 hover:underline truncate block"
                              >
                                {file.name}
                              </a>
                              <p className="text-xs text-slate-500 mt-1">
                                {formatBytes(file.size)} •{" "}
                                {file.createdTime
                                  ? new Date(
                                      file.createdTime,
                                    ).toLocaleDateString("id-ID")
                                  : ""}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                              Tersimpan
                            </span>
                            <button
                              onClick={() => handleDelete(file.id)}
                              className="px-3 py-2 bg-red-100 text-red-700 rounded hover:bg-red-200 text-sm font-medium"
                            >
                              🗑️ Hapus
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Data Static Sections */}
        {activeTab === "sekretariat" && (
          <div className="space-y-6">
            <div className="stat-card rounded-2xl p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <span className="text-3xl">🏛️</span> Data Sekretariat
              </h2>
              <div className="grid md:grid-cols-3 gap-6">
                <div className="bg-gradient-to-br from-sky-50 to-sky-100 rounded-xl p-5">
                  <p className="text-slate-600 mb-2">Total Pegawai</p>
                  <p className="text-3xl font-bold text-sky-700">156</p>
                  <div className="flex gap-4 mt-3 text-sm">
                    <span className="text-slate-600">
                      PNS: <b>98</b>
                    </span>{" "}
                    <span className="text-slate-600">
                      Non-PNS: <b>58</b>
                    </span>
                  </div>
                </div>
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-5">
                  <p className="text-slate-600 mb-2">Anggaran 2024</p>
                  <p className="text-3xl font-bold text-emerald-700">
                    Rp 245 M
                  </p>
                  <div className="w-full bg-white/50 rounded-full h-2 mt-3">
                    <div
                      className="bg-emerald-500 h-2 rounded-full"
                      style={{ width: "87%" }}
                    ></div>
                  </div>
                  <p className="text-sm text-slate-600 mt-1">Realisasi: 87%</p>
                </div>
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5">
                  <p className="text-slate-600 mb-2">Program Kerja</p>
                  <p className="text-3xl font-bold text-purple-700">24</p>
                  <div className="flex gap-4 mt-3 text-sm">
                    <span className="text-green-600">
                      Selesai: <b>18</b>
                    </span>{" "}
                    <span className="text-amber-600">
                      Proses: <b>6</b>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "paud" && (
          <div className="space-y-6">
            <div className="stat-card rounded-2xl p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <span className="text-3xl">👶</span> Data PAUD & DIKMAS
              </h2>
              <div className="grid md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-amber-600">892</p>
                  <p className="text-slate-600">Lembaga PAUD</p>
                </div>
                <div className="bg-gradient-to-br from-pink-50 to-pink-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-pink-600">89,234</p>
                  <p className="text-slate-600">Peserta Didik</p>
                </div>
                <div className="bg-gradient-to-br from-violet-50 to-violet-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-violet-600">4,567</p>
                  <p className="text-slate-600">Pendidik</p>
                </div>
                <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-teal-600">92%</p>
                  <p className="text-slate-600">APK PAUD</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "sd" && (
          <div className="space-y-6">
            <div className="stat-card rounded-2xl p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <span className="text-3xl">📚</span> Data Bidang SD
              </h2>
              <div className="grid md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-blue-600">1,256</p>
                  <p className="text-slate-600">Sekolah Dasar</p>
                </div>
                <div className="bg-gradient-to-br from-cyan-50 to-cyan-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-cyan-600">215,678</p>
                  <p className="text-slate-600">Siswa</p>
                </div>
                <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-indigo-600">12,456</p>
                  <p className="text-slate-600">Guru</p>
                </div>
                <div className="bg-gradient-to-br from-sky-50 to-sky-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-sky-600">98.5%</p>
                  <p className="text-slate-600">APM SD</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "smp" && (
          <div className="space-y-6">
            <div className="stat-card rounded-2xl p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <span className="text-3xl">🎓</span> Data Bidang SMP
              </h2>
              <div className="grid md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-emerald-50 to-emerald-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-emerald-600">412</p>
                  <p className="text-slate-600">Sekolah Menengah</p>
                </div>
                <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-green-600">134,542</p>
                  <p className="text-slate-600">Siswa</p>
                </div>
                <div className="bg-gradient-to-br from-lime-50 to-lime-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-lime-600">7,234</p>
                  <p className="text-slate-600">Guru</p>
                </div>
                <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-teal-600">95.2%</p>
                  <p className="text-slate-600">APM SMP</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === "kpbs" && (
          <div className="space-y-6">
            <div className="stat-card rounded-2xl p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-6 flex items-center gap-3">
                <span className="text-3xl">⭐</span> Data Bidang KPBS
              </h2>
              <div className="grid md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-purple-600">24,156</p>
                  <p className="text-slate-600">Total Guru</p>
                </div>
                <div className="bg-gradient-to-br from-fuchsia-50 to-fuchsia-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-fuchsia-600">18,234</p>
                  <p className="text-slate-600">Bersertifikasi</p>
                </div>
                <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-rose-600">145</p>
                  <p className="text-slate-600">Pelatihan</p>
                </div>
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-5 text-center">
                  <p className="text-4xl font-bold text-orange-600">75%</p>
                  <p className="text-slate-600">Tingkat Sertifikasi</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="bg-white/10 backdrop-blur-lg border-t border-white/20 py-4 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-sky-200 text-sm">
            © 2024 Dinas Pendidikan Kabupaten Garut • Pusat Data Terintegrasi
          </p>
        </div>
      </footer>
    </div>
  );
}
