import EventsManager from "@/components/admin/EventsManager";
import { MOCK_EVENTS } from "@/services/eventService";

export default function AdminAcaraPage() {
  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-secondary">
          MODUL ACARA &amp; KEGIATAN
        </span>
        <h1 className="font-serif text-3xl font-medium text-primary mt-1">
          Manajemen Acara
        </h1>
        <p className="text-sm text-secondary mt-1">
          Kelola daftar kegiatan gereja, jadwal, lokasi, poster, serta status publikasi draf atau tayang.
        </p>
      </div>

      <EventsManager initialEvents={MOCK_EVENTS} />
    </div>
  );
}
