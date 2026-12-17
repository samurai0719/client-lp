import AdminShell from "@/components/admin/AdminShell";
import LeadDetailContent from "./_components/LeadDetailContent";
import ElevenLeadDetail from "@/components/eleven-crm/ElevenLeadDetail";
import ByCompany from "@/components/admin/ByCompany";

export default function AdminLeadDetailPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <AdminShell>
      <ByCompany eleven={<ElevenLeadDetail paramsPromise={params} />} other={<LeadDetailContent paramsPromise={params} />} />
    </AdminShell>
  );
}
