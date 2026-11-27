import { DashboardLayout } from "@/components/dashboard/dashboard-layout";
import { AdminSubmissionManagement } from "@/components/admin/admin-submission-management";

export default function AdminUsulanDosenPage() {
  return (
    <DashboardLayout
      role="admin"
      title="Usulan Dosen"
      subtitle="Pantau dan telaah seluruh dokumen usulan Penelitian dan Pengabdian (PKM) beserta metadata lengkap yang dikirimkan oleh dosen."
    >
      <AdminSubmissionManagement />
    </DashboardLayout>
  );
}
