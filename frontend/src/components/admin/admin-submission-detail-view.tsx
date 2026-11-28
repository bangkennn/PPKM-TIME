"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  FileText,
  BookOpen,
  Calendar,
  Clock,
  Coins,
  Users,
  FileCheck2,
  Download,
  ExternalLink,
  Award,
  Layers,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Printer,
  Sparkles,
  RotateCcw,
  Lock,
} from "lucide-react";
import { toast } from "sonner";

interface TeamMember {
  name: string;
  nidn?: string;
  role?: string;
  prodi?: string;
}

export interface SubmissionDetail {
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

export function AdminSubmissionDetailView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const id = searchParams?.get("id") || "";
  const type = (searchParams?.get("type") || "penelitian") as "penelitian" | "pkm";

  const [item, setItem] = useState<SubmissionDetail | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!id) {
      setErrorMessage("Parameter ID Usulan tidak ditemukan di URL.");
      setIsLoading(false);
      return;
    }

    const fetchDetail = async () => {
      setIsLoading(true);
      try {
        const token =
          typeof window !== "undefined"
            ? localStorage.getItem("sipandu_token") || localStorage.getItem("sikemas_token")
            : null;

        const endpoint = type === "pkm" ? `/resr/api/pkm/${id}` : `/resr/api/research/${id}`;

        const res = await fetch(endpoint, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        const data = await res.json();

        if (!res.ok || !data.success || !data.data) {
          setErrorMessage(data.error || "Gagal memuat rincian data usulan dosen.");
          return;
        }

        const raw = data.data;
        setItem({
          ...raw,
          categoryType: type,
          topic: type === "pkm" ? raw.pkm_topic || null : raw.research_topic || null,
        });
      } catch (err) {
        console.error("Gagal mengambil detail usulan:", err);
        setErrorMessage("Terjadi kesalahan jaringan saat mengambil data usulan.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [id, type]);

  const formatRupiah = (val: number | null | undefined): string => {
    if (!val) return "Rp 0";
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatDate = (dateStr: string): string => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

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

  const handleDownloadFile = (fileName: string, stageName: string) => {
    if (!item) return;
    const cleanName = fileName.includes(".") ? fileName : `${fileName}.pdf`;

    const content = `%PDF-1.4\n% SiPANDU STMIK TIME - Berkas ${stageName}\nJudul: ${item.title}\nPengusul: ${item.author_name}\nSkema: ${item.scheme}\nBerkas: ${cleanName}\nTanggal Kirim: ${formatDate(item.created_at)}\n`;
    const blob = new Blob([content], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = cleanName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`Berkas '${cleanName}' berhasil diunduh.`);
  };

  const [isUpdatingStage, setIsUpdatingStage] = useState<string | null>(null);

  const handleToggleApproval = async (stageNum: "1" | "2" | "3") => {
    if (!item || !id) return;

    setIsUpdatingStage(stageNum);
    try {
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("sipandu_token") || localStorage.getItem("sikemas_token")
          : null;

      const baseEndpoint = type === "pkm" ? `/resr/api/pkm/${id}` : `/resr/api/research/${id}`;
      const res = await fetch(`${baseEndpoint}/toggle-approval?stage=${stageNum}`, {
        method: "PATCH",
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error(data.error || `Gagal memperbarui status persetujuan Tahap ${stageNum}`);
        return;
      }

      toast.success(data.message || `Status persetujuan Tahap ${stageNum} berhasil diperbarui.`);

      setItem((prev) => {
        if (!prev) return null;
        if (stageNum === "1") {
          const isNowApproved = prev.status_tahap1 !== "approved";
          return {
            ...prev,
            status_tahap1: isNowApproved ? "approved" : "pending_review",
            status_tahap2: isNowApproved ? "in_progress" : "locked",
          };
        } else if (stageNum === "2") {
          const isNowApproved = prev.status_tahap2 !== "approved";
          return {
            ...prev,
            status_tahap2: isNowApproved ? "approved" : "pending_review",
            status_tahap3: isNowApproved ? "in_progress" : "locked",
          };
        } else if (stageNum === "3") {
          const isNowApproved = prev.status_tahap3 !== "approved";
          return {
            ...prev,
            status_tahap3: isNowApproved ? "approved" : "pending_review",
            overall_status: isNowApproved ? "completed" : "in_progress",
          };
        }
        return prev;
      });
    } catch (err) {
      console.error(`Gagal toggle approval Tahap ${stageNum}:`, err);
      toast.error("Terjadi kendala jaringan saat memperbarui status persetujuan.");
    } finally {
      setIsUpdatingStage(null);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-16 text-center shadow-2xs space-y-3">
        <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" />
        <h3 className="text-sm font-bold text-slate-800">Memuat Rincian Usulan Dosen...</h3>
        <p className="text-xs text-slate-400">Menghubungkan ke basis data Penelitian & Pengabdian Masyarakat.</p>
      </div>
    );
  }

  if (errorMessage || !item) {
    return (
      <div className="bg-white rounded-3xl border border-rose-200 p-12 text-center shadow-2xs space-y-4 max-w-xl mx-auto">
        <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">Data Usulan Tidak Ditemukan</h3>
          <p className="text-xs text-slate-500 leading-relaxed">{errorMessage}</p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/admin/usulan-dosen")}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800 transition-all shadow-xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Arsip Usulan</span>
        </button>
      </div>
    );
  }

  const isPenelitian = item.categoryType === "penelitian";
  const team = parseTeamMembers(item.team_members);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12 print:space-y-0 print:pb-0 print:text-black">
      {/* Embedded Print CSS: Mengatur margin cetak, menonaktifkan header/footer URL browser, dan menampilkan penomoran halaman resmi */}
      <style dangerouslySetInnerHTML={{
        __html: `
          @media print {
            @page {
              size: A4 portrait;
              margin: 12mm 15mm 16mm 15mm;
              @bottom-right {
                content: "Halaman " counter(page);
                font-size: 8.5pt;
                font-family: inherit;
                color: #475569;
              }
              @bottom-left {
                content: "SiPANDU LPPM STMIK TIME";
                font-size: 8.5pt;
                font-family: inherit;
                color: #94a3b8;
              }
            }
            body {
              margin: 0 !important;
              padding: 0 !important;
              background-color: #ffffff !important;
              -webkit-print-color-adjust: exact !important;
              print-color-adjust: exact !important;
            }
            .print-card-item {
              break-inside: avoid !important;
              page-break-inside: avoid !important;
              -webkit-column-break-inside: avoid !important;
            }
            .print-header-avoid {
              break-after: avoid !important;
              page-break-after: avoid !important;
            }
          }
        `
      }} />

      {/* Top Navigation & Action Bar (Hidden saat Cetak) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <button
          type="button"
          onClick={() => router.push("/admin/usulan-dosen")}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-slate-900 transition-colors group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-xl bg-white border border-slate-200 flex items-center justify-center group-hover:bg-slate-100 transition-colors shadow-2xs">
            <ArrowLeft className="w-4 h-4 text-slate-600 group-hover:-translate-x-0.5 transition-transform" />
          </div>
          <span>Kembali ke Arsip Usulan Dosen</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all shadow-2xs cursor-pointer"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span>Cetak Dokumen</span>
          </button>
        </div>
      </div>

      {/* Official Header Kop Surat Khusus Cetak Berkas LPPM STMIK TIME */}
      <div className="hidden print:block pb-3 mb-6 border-b-2 border-slate-900">
        <div className="flex items-center gap-4">
          <Image
            src="/img/Logo.png"
            alt="Logo STMIK TIME"
            width={70}
            height={70}
            className="w-16 h-16 object-contain shrink-0"
            priority
          />
          <div className="flex-1 text-center">
            <h1 className="text-[14pt] font-black tracking-wider uppercase text-slate-900 leading-tight">
              STMIK TIME MEDAN
            </h1>
            <h2 className="text-[11pt] font-bold uppercase tracking-wide text-slate-800 leading-tight">
              LEMBAGA PENELITIAN DAN PENGABDIAN KEPADA MASYARAKAT (LPPM)
            </h2>
            <p className="text-[9.5pt] text-slate-700 font-semibold mt-0.5 leading-snug">
              SISTEM INFORMASI PENELITIAN DAN PENGABDIAN DOSEN TERPADU (SiPANDU)
            </p>
            <p className="text-[8.5pt] text-slate-500 italic mt-0.5">
              Jl. Merbabu No. 32 AA-BB Medan | Telp: (061) 4561932 | Email: lppm@stmik-time.ac.id
            </p>
          </div>
        </div>
        <div className="border-t-2 border-b border-slate-900 h-1 mt-2.5" />
      </div>

      {/* Main Document Card Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xs overflow-hidden print:border-none print:shadow-none print:rounded-none">
        {/* Document Header Banner */}
        <div className="p-6 sm:p-8 border-b border-slate-100 print:border-b print:border-slate-300 bg-gradient-to-r from-slate-50/80 via-white to-blue-50/30 print:bg-white space-y-4 print:p-0 print:pb-4">
          <div className="flex flex-wrap items-center gap-2.5 print:text-[9.5pt]">
            {isPenelitian ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs print:text-[9.5pt] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/70 print:bg-white print:border-slate-400 print:text-black">
                <FileText className="w-3.5 h-3.5 print:hidden" />
                Riset Penelitian
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs print:text-[9.5pt] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200/70 print:bg-white print:border-slate-400 print:text-black">
                <BookOpen className="w-3.5 h-3.5 print:hidden" />
                Pengabdian Masyarakat (PKM)
              </span>
            )}

            <span className="px-3 py-1 rounded-full text-xs print:text-[9.5pt] font-semibold bg-slate-100 text-slate-700 border border-slate-200/60 print:bg-white print:border-slate-400 print:text-black">
              {item.scheme}
            </span>

            <span className="text-xs print:text-[9.5pt] text-slate-500 print:text-black flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-slate-400 print:hidden" />
              Diunggah: {formatDate(item.created_at)}
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl print:text-[14pt] font-black text-slate-900 print:text-black leading-tight">
            {item.title}
          </h2>

          <div className="flex flex-wrap items-center gap-4 text-xs print:text-[10pt] text-slate-600 print:text-black pt-1">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs select-none print:hidden">
                {item.author_name ? item.author_name.charAt(0).toUpperCase() : "D"}
              </div>
              <span>
                Ketua Pengusul: <strong className="text-slate-900 print:text-black">{item.author_name}</strong>
              </span>
            </div>

            <span className="print:hidden">•</span>

            <span>
              Tahun Anggaran: <strong className="text-slate-900 print:text-black">{item.proposal_year || item.academic_year}</strong>
            </span>

            <span className="print:hidden">•</span>

            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 print:text-black">Status Siklus:</span>
              {item.overall_status === "completed" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] print:text-[9.5pt] font-bold bg-emerald-100 text-emerald-800 print:bg-white print:text-black print:border print:border-slate-400">
                  <Award className="w-3 h-3 print:hidden" /> Kegiatan Selesai Sepenuhnya
                </span>
              ) : item.status_tahap2 === "approved" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] print:text-[9.5pt] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/60 print:bg-white print:text-black print:border-slate-400">
                  <ShieldCheck className="w-3 h-3 print:hidden" /> Lolos Laporan Kemajuan (Tahap 2)
                </span>
              ) : item.status_tahap1 === "approved" ? (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] print:text-[9.5pt] font-bold bg-blue-50 text-blue-700 border border-blue-200/60 print:bg-white print:text-black print:border-slate-400">
                  <ShieldCheck className="w-3 h-3 print:hidden" /> Proposal Disetujui LPPM (Tahap 1)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] print:text-[9.5pt] font-bold bg-amber-50 text-amber-700 border border-amber-200/60 print:bg-white print:text-black print:border-slate-400">
                  <Clock className="w-3 h-3 print:hidden" /> Menunggu Penilaian Reviewer LPPM
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Section 1: Substansi Usulan & Anggaran */}
        <div className="p-6 sm:p-8 border-b border-slate-100 print:border-b print:border-slate-300 space-y-4 print:p-0 print:py-4 print-card-item">
          <div className="flex items-center gap-2 text-slate-900 print:text-black font-bold text-sm print:text-[11pt] print-header-avoid">
            <Layers className="w-4 h-4 text-blue-700 print:hidden" />
            <span>Bagian 1: Substansi Usulan & Pagu Anggaran</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 space-y-1 print-card-item">
              <span className="text-[10px] print:text-[9pt] uppercase font-bold text-slate-400 print:text-slate-600 tracking-wider">
                Pagu Anggaran Disetujui (RAB)
              </span>
              <p className="text-lg print:text-[11pt] font-black text-slate-900 print:text-black">{formatRupiah(item.budget)}</p>
            </div>

            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 space-y-1 print-card-item">
              <span className="text-[10px] print:text-[9pt] uppercase font-bold text-slate-400 print:text-slate-600 tracking-wider">
                Durasi Pelaksanaan
              </span>
              <p className="text-lg print:text-[11pt] font-black text-slate-900 print:text-black">{item.duration_months} Bulan</p>
            </div>

            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 space-y-1 print-card-item">
              <span className="text-[10px] print:text-[9pt] uppercase font-bold text-slate-400 print:text-slate-600 tracking-wider">
                Bidang / Topik Usulan
              </span>
              <p className="text-xs sm:text-sm print:text-[9.5pt] font-bold text-slate-800 print:text-black break-words whitespace-normal leading-snug">
                {item.topic || "Riset Umum"}
              </p>
            </div>
          </div>

          <div className="p-5 bg-slate-50/60 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 space-y-2 print-card-item">
            <span className="text-[11px] print:text-[9pt] uppercase font-bold text-slate-400 print:text-slate-600 tracking-wider">
              Abstrak & Ringkasan Dokumen Usulan
            </span>
            <p className="text-xs print:text-[10.5pt] text-slate-700 print:text-black leading-relaxed whitespace-pre-line print:leading-normal">
              {item.abstract || "Tidak ada deskripsi abstrak yang dilampirkan oleh pengusul."}
            </p>
          </div>
        </div>

        {/* Section 2: Identitas Tim Peneliti */}
        <div className="p-6 sm:p-8 border-b border-slate-100 print:border-b print:border-slate-300 space-y-4 print:p-0 print:py-4 print-card-item">
          <div className="flex items-center gap-2 text-slate-900 print:text-black font-bold text-sm print:text-[11pt] print-header-avoid">
            <Users className="w-4 h-4 text-blue-700 print:hidden" />
            <span>Bagian 2: Susunan Tim Dosen & Peneliti Pelaksana</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Ketua Pengusul */}
            <div className="p-4 bg-blue-50/60 rounded-2xl border border-blue-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 flex items-center gap-3 print-card-item">
              <div className="w-10 h-10 rounded-xl bg-blue-700 text-white flex items-center justify-center font-bold text-sm shadow-xs shrink-0 print:hidden">
                K
              </div>
              <div className="min-w-0">
                <span className="text-[10px] print:text-[9pt] font-bold text-blue-700 print:text-slate-700 uppercase tracking-wider">
                  Ketua Tim Pengusul
                </span>
                <p className="font-bold text-slate-900 print:text-black text-sm print:text-[10.5pt] break-words whitespace-normal leading-snug">{item.author_name}</p>
                <p className="text-[11px] print:text-[9pt] text-slate-500 print:text-slate-600">Penanggung Jawab Utama Kegiatan</p>
              </div>
            </div>

            {/* Anggota Tim Peneliti */}
            {team.length === 0 ? (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 flex items-center justify-center text-xs print:text-[10pt] text-slate-400 print:text-slate-600 italic print-card-item">
                Usulan diajukan secara mandiri (tanpa anggota tim tambahan).
              </div>
            ) : (
              team.map((member, mIdx) => (
                <div
                  key={mIdx}
                  className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 flex items-center gap-3 print-card-item"
                >
                  <div className="w-10 h-10 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-xs shrink-0 print:hidden">
                    {mIdx + 1}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 print:text-black print:text-[10.5pt] break-words whitespace-normal leading-snug">{member.name}</p>
                    <p className="text-[11px] print:text-[9pt] text-slate-500 print:text-slate-600">
                      {member.role || "Anggota Tim"} {member.nidn ? `• NIDN: ${member.nidn}` : ""}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Section 3: Target Luaran & Capaian */}
        <div className="p-6 sm:p-8 border-b border-slate-100 print:border-b print:border-slate-300 space-y-4 print:p-0 print:py-4 print-card-item">
          <div className="flex items-center gap-2 text-slate-900 print:text-black font-bold text-sm print:text-[11pt] print-header-avoid">
            <Award className="w-4 h-4 text-blue-700 print:hidden" />
            <span>Bagian 3: Target Luaran & Capaian Tri Dharma</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 space-y-1 print-card-item">
              <span className="text-[10px] print:text-[9pt] uppercase font-bold text-slate-400 print:text-slate-600 tracking-wider">
                Jenis Target Luaran
              </span>
              <p className="font-bold text-slate-800 print:text-black text-sm print:text-[10.5pt]">
                {item.luaran_jenis || "Publikasi Jurnal / Prosiding Terakreditasi"}
              </p>
            </div>

            <div className="p-4 bg-slate-50/70 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 space-y-1 print-card-item">
              <span className="text-[10px] print:text-[9pt] uppercase font-bold text-slate-400 print:text-slate-600 tracking-wider">
                Target Capaian Luaran
              </span>
              <p className="font-bold text-blue-700 print:text-black text-sm print:text-[10.5pt]">
                {item.target_luaran_nama || item.luaran_target || "Diterbitkan / Accepted"}
              </p>
            </div>
          </div>

          {item.target_luaran_keterangan && (
            <div className="p-4 bg-slate-50/60 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 space-y-1 print-card-item">
              <span className="text-[10px] print:text-[9pt] uppercase font-bold text-slate-400 print:text-slate-600 tracking-wider">
                Spesifikasi & Keterangan Luaran
              </span>
              <p className="text-xs print:text-[10pt] text-slate-700 print:text-black leading-relaxed">
                {item.target_luaran_keterangan}
              </p>
            </div>
          )}

          {item.luaran_akhir_link && (
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-100 print:bg-white print:border-slate-300 print:shadow-none print:p-3 space-y-1 print-card-item">
              <span className="text-[10px] print:text-[9pt] uppercase font-bold text-emerald-600 print:text-slate-700 tracking-wider">
                Realisasi Tautan Luaran Akhir (Tahap 3 Final)
              </span>
              <a
                href={item.luaran_akhir_link}
                target="_blank"
                rel="noreferrer"
                className="text-xs print:text-[10pt] font-bold text-emerald-700 print:text-black hover:underline flex items-center gap-1.5"
              >
                <ExternalLink className="w-3.5 h-3.5 print:hidden" />
                {item.luaran_akhir_link}
              </a>
            </div>
          )}
        </div>

        {/* Section 4: Berkas Terunggah & Aksi Unduh */}
        <div className="p-6 sm:p-8 space-y-4 print:p-0 print:py-4">
          <div className="flex items-center gap-2 text-slate-900 print:text-black font-bold text-sm print:text-[11pt] print-header-avoid">
            <FileCheck2 className="w-4 h-4 text-blue-700 print:hidden" />
            <span>Bagian 4: Berkas Naskah Terunggah Sesuai Tahapan</span>
          </div>

          <div className="space-y-3">
            {/* Tahap 1: Proposal */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print-card-item">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0 print:hidden">
                  <FileText className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] print:text-[9pt] font-bold text-blue-600 print:text-slate-700 uppercase tracking-wider">
                    Tahap 1: Dokumen Usulan Proposal Resmi
                  </span>
                  <p className="font-bold text-slate-900 print:text-black text-xs print:text-[10pt] break-all">
                    {item.file_custom_name || item.file_name || "Naskah_Usulan_Proposal.pdf"}
                  </p>
                  <span className="text-[11px] print:text-[8.5pt] text-slate-400 print:text-slate-600">Naskah Pengajuan Awal Dosen Pengusul</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Status Badge Tahap 1 */}
                {item.status_tahap1 === "approved" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] print:text-[9pt] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200/80 print:bg-white print:text-black print:border-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 print:hidden" />
                    <span>Disetujui LPPM</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] print:text-[9pt] font-bold bg-amber-50 text-amber-700 border border-amber-200/80 print:bg-white print:text-black print:border-slate-400">
                    <Clock className="w-3.5 h-3.5 text-amber-600 print:hidden" />
                    <span>Menunggu Review LPPM</span>
                  </span>
                )}

                <button
                  type="button"
                  onClick={() =>
                    handleDownloadFile(
                      item.file_custom_name || item.file_name || "Proposal_Resmi.pdf",
                      "Proposal Resmi (Tahap 1)"
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-xs cursor-pointer print:hidden"
                  title="Unduh Naskah Berkas Proposal PDF"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Unduh Berkas</span>
                </button>

                {/* Tombol Aksi Approval Admin Tahap 1 */}
                <button
                  type="button"
                  disabled={isUpdatingStage === "1"}
                  onClick={() => handleToggleApproval("1")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer print:hidden ${
                    item.status_tahap1 === "approved"
                      ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300"
                      : "bg-emerald-600 hover:bg-emerald-700 text-white"
                  }`}
                  title={item.status_tahap1 === "approved" ? "Batalkan persetujuan Tahap 1" : "Setujui usulan proposal ini"}
                >
                  {isUpdatingStage === "1" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : item.status_tahap1 === "approved" ? (
                    <RotateCcw className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {item.status_tahap1 === "approved" ? "Batal Setuju" : "Setujui Tahap 1"}
                  </span>
                </button>
              </div>
            </div>

            {/* Tahap 2: Kemajuan */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print-card-item">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center shrink-0 print:hidden">
                  <FileCheck2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] print:text-[9pt] font-bold text-indigo-600 print:text-slate-700 uppercase tracking-wider">
                    Tahap 2: Laporan Kemajuan & Monev
                  </span>
                  <p className="font-bold text-slate-900 print:text-black text-xs print:text-[10pt] break-all">
                    {item.file_kemajuan || "Belum diunggah oleh dosen"}
                  </p>
                  <span className="text-[11px] print:text-[8.5pt] text-slate-400 print:text-slate-600">Dokumen Capaian Progres 70% Pelaksanaan</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Status Badge Tahap 2 */}
                {item.status_tahap1 !== "approved" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] print:text-[9pt] font-medium bg-slate-100 text-slate-500 border border-slate-200 print:bg-white print:text-slate-500">
                    <Lock className="w-3.5 h-3.5 print:hidden" />
                    <span>Terkunci (Tahap 1 Belum Lolos)</span>
                  </span>
                ) : item.status_tahap2 === "approved" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] print:text-[9pt] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200/80 print:bg-white print:text-black print:border-slate-400">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 print:hidden" />
                    <span>Disetujui LPPM</span>
                  </span>
                ) : item.file_kemajuan ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] print:text-[9pt] font-bold bg-amber-50 text-amber-700 border border-amber-200/80 print:bg-white print:text-black print:border-slate-400">
                    <Clock className="w-3.5 h-3.5 text-amber-600 print:hidden" />
                    <span>Menunggu Review LPPM</span>
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-[11px] print:text-[9pt] font-semibold bg-slate-200 text-slate-600 print:bg-white print:text-slate-600 print:border print:border-slate-300 shrink-0">
                    Belum Ada Berkas
                  </span>
                )}

                {/* Tombol Unduh Berkas Tahap 2 */}
                {item.file_kemajuan && (
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadFile(item.file_kemajuan!, "Laporan Kemajuan (Tahap 2)")
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-xs cursor-pointer print:hidden"
                    title="Unduh Berkas Laporan Kemajuan"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Berkas</span>
                  </button>
                )}

                {/* Tombol Aksi Approval Admin Tahap 2 */}
                {item.status_tahap1 === "approved" && (
                  <button
                    type="button"
                    disabled={isUpdatingStage === "2" || !item.file_kemajuan}
                    onClick={() => handleToggleApproval("2")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer print:hidden ${
                      !item.file_kemajuan
                        ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                        : item.status_tahap2 === "approved"
                        ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-indigo-600 hover:bg-indigo-700 text-white"
                    }`}
                    title={
                      !item.file_kemajuan
                        ? "Dosen belum mengunggah laporan kemajuan"
                        : item.status_tahap2 === "approved"
                        ? "Batalkan persetujuan Tahap 2"
                        : "Setujui laporan kemajuan ini"
                    }
                  >
                    {isUpdatingStage === "2" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : item.status_tahap2 === "approved" ? (
                      <RotateCcw className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {item.status_tahap2 === "approved" ? "Batal Setuju" : "Setujui Tahap 2"}
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Tahap 3: Akhir */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 print:bg-white print:border-slate-300 print:shadow-none print:p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print-card-item">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 print:hidden">
                  <Award className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] print:text-[9pt] font-bold text-amber-600 print:text-slate-700 uppercase tracking-wider">
                    Tahap 3: Laporan Akhir Final
                  </span>
                  <p className="font-bold text-slate-900 print:text-black text-xs print:text-[10pt] break-all">
                    {item.file_akhir || "Belum diunggah oleh dosen"}
                  </p>
                  <span className="text-[11px] print:text-[8.5pt] text-slate-400 print:text-slate-600">Dokumen Pertanggungjawaban Penuh 100%</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {/* Status Badge Tahap 3 */}
                {item.status_tahap2 !== "approved" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] print:text-[9pt] font-medium bg-slate-100 text-slate-500 border border-slate-200 print:bg-white print:text-slate-500">
                    <Lock className="w-3.5 h-3.5 print:hidden" />
                    <span>Terkunci (Tahap 2 Belum Lolos)</span>
                  </span>
                ) : item.status_tahap3 === "approved" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] print:text-[9pt] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200/80 print:bg-white print:text-black print:border-slate-400">
                    <Award className="w-3.5 h-3.5 text-emerald-600 print:hidden" />
                    <span>Disetujui LPPM (Selesai)</span>
                  </span>
                ) : item.file_akhir ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] print:text-[9pt] font-bold bg-amber-50 text-amber-700 border border-amber-200/80 print:bg-white print:text-black print:border-slate-400">
                    <Clock className="w-3.5 h-3.5 text-amber-600 print:hidden" />
                    <span>Menunggu Review LPPM</span>
                  </span>
                ) : (
                  <span className="px-3 py-1 rounded-full text-[11px] print:text-[9pt] font-semibold bg-slate-200 text-slate-600 print:bg-white print:text-slate-600 print:border print:border-slate-300 shrink-0">
                    Belum Ada Berkas
                  </span>
                )}

                {/* Tombol Unduh Berkas Tahap 3 */}
                {item.file_akhir && (
                  <button
                    type="button"
                    onClick={() =>
                      handleDownloadFile(item.file_akhir!, "Laporan Akhir (Tahap 3)")
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-xs cursor-pointer print:hidden"
                    title="Unduh Berkas Laporan Akhir"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Berkas</span>
                  </button>
                )}

                {/* Tombol Aksi Approval Admin Tahap 3 */}
                {item.status_tahap2 === "approved" && (
                  <button
                    type="button"
                    disabled={isUpdatingStage === "3" || !item.file_akhir}
                    onClick={() => handleToggleApproval("3")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer print:hidden ${
                      !item.file_akhir
                        ? "bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed"
                        : item.status_tahap3 === "approved"
                        ? "bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300"
                        : "bg-emerald-600 hover:bg-emerald-700 text-white"
                    }`}
                    title={
                      !item.file_akhir
                        ? "Dosen belum mengunggah laporan akhir"
                        : item.status_tahap3 === "approved"
                        ? "Batalkan persetujuan Tahap 3"
                        : "Setujui laporan akhir dan sahkan kegiatan selesai"
                    }
                  >
                    {isUpdatingStage === "3" ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : item.status_tahap3 === "approved" ? (
                      <RotateCcw className="w-3.5 h-3.5" />
                    ) : (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {item.status_tahap3 === "approved" ? "Batal Setuju" : "Setujui Tahap 3"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Footer Berkas Dokumen Resmi SiPANDU (Tampil di Cetak) */}
        <div className="hidden print:flex items-center justify-between pt-4 pb-2 border-t border-slate-300 text-[8.5pt] text-slate-500 print-card-item">
          <span>Sistem Informasi Penelitian dan Pengabdian Dosen Terpadu (SiPANDU) • LPPM STMIK TIME</span>
          <span>Lembar Berkas Arsip Resmi</span>
        </div>
      </div>
    </div>
  );
}
