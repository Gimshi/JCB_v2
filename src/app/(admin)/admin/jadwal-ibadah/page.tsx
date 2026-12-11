import WorshipSchedules from "@/components/admin/WorshipSchedules";
import { MOCK_WORSHIP_SCHEDULES } from "@/services/mockChurchData";

export default function AdminJadwalIbadahPage() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">PELAYANAN</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Kelola Jadwal Ibadah</h1>
      </div>
      <WorshipSchedules initial={MOCK_WORSHIP_SCHEDULES} />
    </div>
  );
}
