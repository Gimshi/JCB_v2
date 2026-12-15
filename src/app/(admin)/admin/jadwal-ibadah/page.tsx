import WorshipSchedules from "@/components/admin/WorshipSchedules";
import { listSchedules } from "@/services/worshipService";
import type { WorshipCategory, WorshipSchedule } from "@/types";

export const dynamic = "force-dynamic";

export default async function AdminJadwalIbadahPage() {
  const rows = await listSchedules({ all: "1", limit: 200 });
  const schedules: WorshipSchedule[] = rows.map((row) => ({
    ...row,
    category: row.category as WorshipCategory,
  }));

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">PELAYANAN</span>
        <h1 className="font-serif text-3xl font-medium text-primary">Kelola Jadwal Ibadah</h1>
      </div>
      <WorshipSchedules initial={schedules} />
    </div>
  );
}
