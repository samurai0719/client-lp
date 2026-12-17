import AdminShell from "@/components/admin/AdminShell";
import LeadsListContent from "./_components/LeadsListContent";
import ElevenLeadsList from "@/components/eleven-crm/ElevenLeadsList";
import ByCompany from "@/components/admin/ByCompany";

export default function AdminLeadsPage() {
  return (
    <AdminShell>
      <ByCompany eleven={<ElevenLeadsList />} other={<LeadsListContent />} />
    </AdminShell>
  );
}
