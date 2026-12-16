import Devotionals from "@/components/admin/Devotionals";
import { listDevotionals } from "@/services/devotionalService";

export const dynamic = "force-dynamic";

export default async function AdminSaatTeduhPage() {
  const { items } = await listDevotionals({
    all: "1",
    page: 1,
    pageSize: 100,
    q: undefined,
  });

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">RENUNGAN HARIAN</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Saat Teduh</h1>
      </div>
      <Devotionals initial={items} />
    </div>
  );
}
