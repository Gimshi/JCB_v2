import MemberRequests from "@/components/admin/MemberRequests";
import { MOCK_MEMBER_REQUESTS } from "@/services/mockChurchData";

export default function AdminKartuJemaatPage() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">KEANGGOTAAN</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Pengajuan Kartu Jemaat</h1>
      </div>
      <MemberRequests initial={MOCK_MEMBER_REQUESTS} />
    </div>
  );
}
