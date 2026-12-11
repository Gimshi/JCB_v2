import Bulletins from "@/components/admin/Bulletins";
import { MOCK_BULLETINS } from "@/services/mockChurchData";

export default function AdminWartaPage() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">INFORMASI JEMAAT</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Warta Jemaat</h1>
      </div>
      <Bulletins initial={MOCK_BULLETINS} />
    </div>
  );
}
