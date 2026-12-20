import { Calendar, Clock, MapPin, Mic } from "lucide-react";
import Badge from "@/components/ui/atoms/Badge";
import { categoryBadgeVariant } from "@/lib/worshipCategoryStyle";
import type { WorshipSchedule } from "@/types";
import { formatIndonesianDate } from "@/utils/date";

export default function ScheduleCard({ schedule }: { schedule: WorshipSchedule }) {
  return (
    <article className="bg-surface-container-lowest rounded-2xl border border-outline-variant/40 p-6 flex flex-col justify-between gap-5 hover:border-secondary/50 transition-colors">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <Badge variant={categoryBadgeVariant(schedule.category)}>{schedule.category || "Ibadah Raya"}</Badge>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
            <Clock className="w-3.5 h-3.5 text-secondary" />
            {schedule.time} WIB
          </span>
        </div>

        <h3 className="font-serif text-xl text-primary leading-snug">
          {schedule.title || "Ibadah Mingguan"}
        </h3>

        <p className="inline-flex items-center gap-1.5 text-xs text-secondary">
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          <span>{formatIndonesianDate(schedule.date)}</span>
        </p>
      </div>

      <div className="pt-4 border-t border-outline-variant/25 space-y-2 text-xs text-secondary">
        <div className="flex items-start gap-2">
          <MapPin className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
          <span className="text-on-surface font-medium">{schedule.location}</span>
        </div>
        <div className="flex items-start gap-2">
          <Mic className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
          <span>Pembicara: {schedule.speaker}</span>
        </div>
      </div>
    </article>
  );
}
