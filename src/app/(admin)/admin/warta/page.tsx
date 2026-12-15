import Bulletins from "@/components/admin/Bulletins";
import { listBulletins } from "@/services/bulletinService";

export const dynamic = "force-dynamic";

export default async function AdminWartaPage() {
  const { items } = await listBulletins({ page: 1, pageSize: 100, q: undefined });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">INFORMASI JEMAAT</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Warta Jemaat</h1>
      </div>
      <Bulletins initial={items} />
    </div>
  );
}
