import Devotionals from "@/components/admin/Devotionals";
import { MOCK_DEVOTIONALS } from "@/services/mockChurchData";

export default function AdminSaatTeduhPage() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">RENUNGAN HARIAN</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Saat Teduh</h1>
      </div>
      <Devotionals initial={MOCK_DEVOTIONALS} />
    </div>
  );
}
