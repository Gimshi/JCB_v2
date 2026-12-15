"use client";

import { Image as ImageIcon, MapPin, Pencil, Star, Trash2 } from "lucide-react";
import type { ChurchEvent, EventStatus } from "@/types";
import { formatIndonesianDate, formatTimeWIB } from "@/utils/date";
import { EVENT_STATUS_BADGE } from "./constants";

interface EventsTableProps {
  events: ChurchEvent[];
  onToggleStatus: (evt: ChurchEvent, nextStatus: EventStatus) => void;
  onToggleFeatured: (evt: ChurchEvent) => void;
  onEdit: (evt: ChurchEvent) => void;
  onDelete: (evt: ChurchEvent) => void;
}

export default function EventsTable({
  events,
  onToggleStatus,
  onToggleFeatured,
  onEdit,
  onDelete,
}: EventsTableProps) {
  return (
    <div className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-outline-variant/30 bg-surface-container-low/60 text-[11px] font-bold uppercase tracking-wider text-secondary">
              <th className="py-3.5 px-5">Acara &amp; Poster</th>
              <th className="py-3.5 px-4">Waktu</th>
              <th className="py-3.5 px-4">Lokasi</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-5 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant/25 text-sm">
            {events.map((evt) => (
              <tr key={evt.id} className="hover:bg-surface-container-low/40 transition-colors">
                <td className="py-4 px-5">
                  <div className="flex items-start gap-3.5 min-w-[260px]">
                    <div className="w-20 h-14 rounded-xl bg-surface-container border border-outline-variant/40 overflow-hidden shrink-0 flex items-center justify-center">
                      {evt.bannerUrl ? (
                        <img
                          src={evt.bannerUrl}
                          alt={`Poster ${evt.title}`}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-5 h-5 text-outline" />
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-serif text-base font-medium text-primary leading-snug">
                          {evt.title}
                        </p>
                        {evt.featured && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-secondary-container text-secondary text-[10px] font-semibold">
                            <Star className="w-3 h-3 fill-current" />
                            Unggulan
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-secondary line-clamp-1">
                        {evt.category || "Umum"}
                        {evt.description ? ` (${evt.description})` : ""}
                      </p>
                    </div>
                  </div>
                </td>

                <td className="py-4 px-4 whitespace-nowrap">
                  <p className="font-medium text-on-surface text-xs">
                    {formatIndonesianDate(evt.dateStart)}
                  </p>
                  <p className="text-xs text-secondary mt-0.5">{formatTimeWIB(evt.dateStart)}</p>
                </td>

                <td className="py-4 px-4 min-w-[200px]">
                  <div className="flex items-start gap-1.5 text-xs text-on-surface">
                    <MapPin className="w-3.5 h-3.5 text-secondary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">{evt.location}</p>
                      {evt.campus && <p className="text-secondary">{evt.campus}</p>}
                    </div>
                  </div>
                </td>

                <td className="py-4 px-4 whitespace-nowrap">
                  <select
                    value={evt.status}
                    onChange={(e) => onToggleStatus(evt, e.target.value as EventStatus)}
                    aria-label={`Ubah status ${evt.title}`}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-semibold cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${EVENT_STATUS_BADGE[evt.status]}`}
                  >
                    <option value="PUBLISHED">Dipublikasikan</option>
                    <option value="DRAFT">Draf</option>
                    <option value="ARCHIVED">Diarsipkan</option>
                  </select>
                </td>

                <td className="py-4 px-5 whitespace-nowrap">
                  <div className="flex items-center justify-end gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleFeatured(evt)}
                      title={evt.featured ? "Hapus dari unggulan" : "Jadikan unggulan"}
                      aria-label={
                        evt.featured
                          ? `Hapus ${evt.title} dari unggulan`
                          : `Tandai ${evt.title} sebagai unggulan`
                      }
                      className={`p-2.5 rounded-lg border border-outline-variant/50 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                        evt.featured
                          ? "bg-secondary-container text-secondary"
                          : "hover:bg-surface-container text-secondary"
                      }`}
                    >
                      <Star className={`w-4 h-4 ${evt.featured ? "fill-current" : ""}`} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(evt)}
                      aria-label={`Ubah ${evt.title}`}
                      className="p-2.5 rounded-lg border border-outline-variant/50 hover:bg-surface-container text-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(evt)}
                      aria-label={`Hapus ${evt.title}`}
                      className="p-2.5 rounded-lg border border-outline-variant/50 hover:bg-red-50 text-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
