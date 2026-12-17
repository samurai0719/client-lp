import AdminShell from "@/components/admin/AdminShell";
import ByCompany from "@/components/admin/ByCompany";
import TeamSettings from "@/components/eleven-crm/TeamSettings";
import SettingsContent from "./_components/SettingsContent";

export default function AdminSettingsPage() {
  return (
    <AdminShell>
      <ByCompany eleven={<div className="max-w-3xl mx-auto"><TeamSettings /><div className="h-8" /><div className="ec-plain"><SettingsContent /></div></div>} other={<SettingsContent />} />
    </AdminShell>
  );
}
