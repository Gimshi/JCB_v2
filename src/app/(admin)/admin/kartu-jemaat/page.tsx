import MemberRequests from "@/components/admin/MemberRequests";
import { requireSession } from "@/lib/auth";
import { listAdminRegistrations } from "@/services/memberService";

export const dynamic = "force-dynamic";

export default async function AdminKartuJemaatPage() {
  await requireSession("/admin/kartu-jemaat");
  const { items } = await listAdminRegistrations({ page: 1, pageSize: 100, q: undefined });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">KEANGGOTAAN</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Pengajuan Kartu Jemaat</h1>
      </div>
      <MemberRequests initial={items} />
    </div>
  );
}
