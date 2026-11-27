import React, { Suspense } from "react";
import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { AdminSubmissionDetailView } from "@/components/admin/admin-submission-detail-view";
import { Loader2 } from "lucide-react";

function SubmissionDetailFallback() {
  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-16 text-center shadow-2xs space-y-3">
      <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" />
      <h3 className="text-sm font-bold text-slate-800">Menyiapkan Lembar Rincian Usulan...</h3>
      <p className="text-xs text-slate-400">Memuat metadata pengusul, target capaian, dan berkas terunggah.</p>
    </div>
  );
}

export default function AdminSubmissionDetailPage() {
  return (
    <DashboardLayout
      role="admin"
      title="Rincian Usulan Dosen"
      subtitle="Lembar dokumen lengkap usulan dosen, identitas tim peneliti, pagu anggaran, target capaian, dan unduhan berkas resmi."
    >
      <Suspense fallback={<SubmissionDetailFallback />}>
        <AdminSubmissionDetailView />
      </Suspense>
    </DashboardLayout>
  );
}
