"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FileText,
  BookOpen,
  Calendar,
  Clock,
  Coins,
  Users,
  Eye,
  X,
  FileCheck2,
  RefreshCw,
  FolderArchive,
  Download,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  Award,
  Layers,
  ArrowUpDown,
} from "lucide-react";

interface TeamMember {
  name: string;
  nidn?: string;
  role?: string;
  prodi?: string;
}

export interface SubmissionItem {
  id: string;
  categoryType: "penelitian" | "pkm";
  user_id: string;
  author_name: string;
  team_members: string | TeamMember[] | null;
  title: string;
  scheme: string;
  academic_year: string;
  duration_months: number;
  topic?: string | null;
  proposal_year: number | null;
  budget: number;
  abstract: string | null;
  file_name: string | null;
  file_custom_name: string | null;
  file_kemajuan: string | null;
  luaran_jenis: string | null;
  luaran_target: string | null;
  luaran_keterangan: string | null;
  target_luaran_nama: string | null;
  target_luaran_keterangan: string | null;
  file_akhir: string | null;
  luaran_akhir_jenis: string | null;
  luaran_akhir_realisasi: string | null;
  luaran_akhir_link: string | null;
  luaran_akhir_keterangan: string | null;
  status_tahap1: "draft" | "pending_review" | "approved" | "rejected";
  status_tahap2: "locked" | "in_progress" | "pending_review" | "approved" | "rejected";
  status_tahap3: "locked" | "in_progress" | "pending_review" | "approved" | "rejected";
  overall_status: "in_progress" | "completed";
  created_at: string;
  updated_at: string;
}

export function AdminSubmissionManagement() {
  const router = useRouter();
  const [items, setItems] = useState<SubmissionItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<"all" | "penelitian" | "pkm">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("sipandu_token") || localStorage.getItem("sikemas_token")
          : null;

      const headers = {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      };

      const [resResearch, resPkm] = await Promise.all([
        fetch("/resr/api/research", { headers }).catch(() => null),
        fetch("/resr/api/pkm", { headers }).catch(() => null),
      ]);

      const list: SubmissionItem[] = [];

      if (resResearch && resResearch.ok) {
        const dataR = await resResearch.json();
        if (dataR.success && Array.isArray(dataR.data)) {
          dataR.data.forEach((r: Record<string, unknown>) => {
            list.push({
              ...(r as unknown as SubmissionItem),
              categoryType: "penelitian",
              topic: (r.research_topic as string) || null,
            });
          });
        }
      }

      if (resPkm && resPkm.ok) {
        const dataP = await resPkm.json();
        if (dataP.success && Array.isArray(dataP.data)) {
          dataP.data.forEach((p: Record<string, unknown>) => {
            list.push({
              ...(p as unknown as SubmissionItem),
              categoryType: "pkm",
              topic: (p.pkm_topic as string) || null,
            });
          });
        }
      }

      // Urutkan dari yang paling baru diunggah
      list.sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );

      setItems(list);
    } catch (err) {
      console.error("Gagal memuat usulan dosen:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      // Filter kategori tipe
      if (typeFilter !== "all" && item.categoryType !== typeFilter) {
        return false;
      }

      // Filter status
      if (statusFilter !== "all") {
        if (statusFilter === "completed" && item.overall_status !== "completed") return false;
        if (statusFilter === "approved" && item.status_tahap1 !== "approved") return false;
        if (statusFilter === "pending" && item.status_tahap1 !== "pending_review") return false;
      }

      // Filter kata kunci
      if (searchTerm.trim() !== "") {
        const query = searchTerm.toLowerCase();
        const matchTitle = item.title?.toLowerCase().includes(query);
        const matchAuthor = item.author_name?.toLowerCase().includes(query);
        const matchScheme = item.scheme?.toLowerCase().includes(query);
        const matchTopic = item.topic?.toLowerCase().includes(query);
        if (!matchTitle && !matchAuthor && !matchScheme && !matchTopic) {
          return false;
        }
      }

      return true;
    });
  }, [items, typeFilter, statusFilter, searchTerm]);

  // Statistik Ringkas
  const stats = useMemo(() => {
    const total = items.length;
    const researchCount = items.filter((i) => i.categoryType === "penelitian").length;
    const pkmCount = items.filter((i) => i.categoryType === "pkm").length;
    const completedCount = items.filter((i) => i.overall_status === "completed").length;
    return { total, researchCount, pkmCount, completedCount };
  }, [items]);

  // Format IDR
  const formatRupiah = (val: number | null | undefined): string => {
    if (!val) return "Rp 0";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  // Format Tanggal
  const formatDate = (dateStr: string): string => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  // Helper parsing team members
  const parseTeamMembers = (members: string | TeamMember[] | null): TeamMember[] => {
    if (!members) return [];
    if (Array.isArray(members)) return members;
    try {
      const parsed = JSON.parse(members);
      if (Array.isArray(parsed)) return parsed;
    } catch {
      // Ignored
    }
    return [];
  };

  return (
    <div className="space-y-6">
      {/* 4 Kartu Metrik Ringkas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Berkas Usulan
            </span>
            <p className="text-2xl font-black text-slate-900">{stats.total}</p>
            <span className="text-[11px] text-slate-500">Semua usulan masuk</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <FolderArchive className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Usulan Penelitian
            </span>
            <p className="text-2xl font-black text-indigo-600">{stats.researchCount}</p>
            <span className="text-[11px] text-slate-500">Kategori Riset Ilmiah</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Pengabdian (PKM)
            </span>
            <p className="text-2xl font-black text-emerald-600">{stats.pkmCount}</p>
            <span className="text-[11px] text-slate-500">Pemberdayaan Masyarakat</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-2xs flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Kegiatan Selesai
            </span>
            <p className="text-2xl font-black text-amber-600">{stats.completedCount}</p>
            <span className="text-[11px] text-slate-500">Tahap 3 Final Terpenuhi</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Award className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden">
        {/* Table Toolbar */}
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari nama dosen, judul usulan, skema..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600 transition-all"
              />
            </div>

            {/* Filter Jenis */}
            <div className="flex items-center gap-1 bg-slate-100/80 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setTypeFilter("all")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  typeFilter === "all"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter("penelitian")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  typeFilter === "penelitian"
                    ? "bg-indigo-600 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Penelitian
              </button>
              <button
                type="button"
                onClick={() => setTypeFilter("pkm")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  typeFilter === "pkm"
                    ? "bg-emerald-600 text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                PKM
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter status usulan dosen"
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            >
              <option value="all">Semua Status Review</option>
              <option value="pending">Menunggu Review LPPM</option>
              <option value="approved">Disetujui LPPM</option>
              <option value="completed">Resmi Selesai (Tahap 3)</option>
            </select>

            <button
              type="button"
              onClick={fetchData}
              disabled={isLoading}
              title="Segarkan data"
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-all border border-slate-200/80"
            >
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-blue-600" : ""}`} />
            </button>
          </div>
        </div>

        {/* Table Content */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <th className="py-3.5 px-4 w-12 text-center">No</th>
                <th className="py-3.5 px-4">Dosen Pengusul</th>
                <th className="py-3.5 px-4 min-w-[260px]">Judul Usulan & Skema</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Anggaran & Durasi</th>
                <th className="py-3.5 px-4">Status Siklus</th>
                <th className="py-3.5 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-blue-600" />
                    <p className="font-medium">Memuat berkas dan usulan dosen...</p>
                  </td>
                </tr>
              ) : filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    <FolderArchive className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-700">Tidak ada usulan ditemukan</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {searchTerm
                        ? "Coba ubah kata kunci pencarian Anda."
                        : "Belum ada berkas usulan yang dikirimkan oleh dosen."}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredItems.map((item, idx) => {
                  const isPenelitian = item.categoryType === "penelitian";
                  const fileNameDisplay = item.file_custom_name || item.file_name || "Belum ada berkas";
                  const team = parseTeamMembers(item.team_members);

                  return (
                    <tr
                      key={`${item.categoryType}-${item.id}`}
                      className="hover:bg-slate-50/70 transition-colors group"
                    >
                      <td className="py-3.5 px-4 text-center font-semibold text-slate-400">
                        {idx + 1}
                      </td>

                      {/* Kolom Dosen Pengusul */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shrink-0 select-none shadow-2xs">
                            {item.author_name ? item.author_name.charAt(0).toUpperCase() : "D"}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 truncate">
                              {item.author_name || "Nama Pengusul Tidak Tercatat"}
                            </p>
                            <span className="text-[11px] text-slate-500 flex items-center gap-1">
                              <Users className="w-3 h-3 text-slate-400" />
                              {team.length > 0 ? `${team.length} Anggota Tim` : "Mandiri"}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Kolom Judul & Skema */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-800 line-clamp-2 leading-relaxed">
                            {item.title}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                            <span className="font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                              {item.scheme}
                            </span>
                            <span>•</span>
                            <span>Tahun {item.proposal_year || item.academic_year}</span>
                          </div>
                        </div>
                      </td>

                      {/* Kolom Kategori */}
                      <td className="py-3.5 px-4">
                        {isPenelitian ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                            <FileText className="w-3 h-3" />
                            Penelitian
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/60">
                            <BookOpen className="w-3 h-3" />
                            Pengabdian
                          </span>
                        )}
                      </td>

                      {/* Kolom Anggaran & Durasi */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <p className="font-bold text-slate-800">
                            {formatRupiah(item.budget)}
                          </p>
                          <p className="text-[11px] text-slate-500 flex items-center gap-1">
                            <Clock className="w-3 h-3 text-slate-400" />
                            {item.duration_months} Bulan
                          </p>
                        </div>
                      </td>

                      {/* Kolom Status */}
                      <td className="py-3.5 px-4">
                        {item.overall_status === "completed" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
                            <Award className="w-3 h-3" /> Selesai (Tahap 3)
                          </span>
                        ) : item.status_tahap2 === "approved" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60">
                            <ShieldCheck className="w-3 h-3" /> Lolos Tahap 2
                          </span>
                        ) : item.status_tahap1 === "approved" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-blue-50 text-blue-700 border border-blue-200/60">
                            <ShieldCheck className="w-3 h-3" /> Lolos Tahap 1
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-700 border border-amber-200/60">
                            <Clock className="w-3 h-3" /> Menunggu LPPM
                          </span>
                        )}
                      </td>

                      {/* Kolom Aksi */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() =>
                            router.push(
                              `/admin/usulan-dosen/detail?id=${item.id}&type=${item.categoryType}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white font-bold text-xs transition-all shadow-2xs group-hover:border-blue-600 cursor-pointer"
                          title="Buka rincian dokumen usulan"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Summary */}
        <div className="p-4 border-t border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <span>
            Menampilkan <strong className="text-slate-800">{filteredItems.length}</strong> dari total{" "}
            <strong className="text-slate-800">{items.length}</strong> berkas usulan dosen
          </span>
          <span className="text-[11px] text-slate-400">
            Terintegrasi otomatis dengan basis data Penelitian & Pengabdian Masyarakat STMIK TIME
          </span>
        </div>
      </div>
    </div>
  );
}
