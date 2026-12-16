import ServiceApplications from "@/components/admin/ServiceApplications";
import { requireSession } from "@/lib/auth";
import { listApplications } from "@/services/serviceApplicationService";

export const dynamic = "force-dynamic";

export default async function AdminPelayananPage() {
  await requireSession("/admin/pelayanan");
  const { items } = await listApplications({ page: 1, pageSize: 100 });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">KOMITMEN PELAYANAN</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Pendaftar Pelayanan</h1>
      </div>
      <ServiceApplications initial={items} />
    </div>
  );
}
