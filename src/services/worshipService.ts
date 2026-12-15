import type { Prisma, WorshipSchedule } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { CATEGORY_LABEL, type ScheduleBody, type ScheduleListQuery } from "@/validators/worship";

const WIB_OFFSET = "+07:00";

export interface WorshipScheduleDto {
  id: string;
  title: string;
  category: string;
  date: string; // YYYY-MM-DD (WIB)
  time: string; // HH:mm (WIB)
  location: string;
  speaker: string;
}

/** "YYYY-MM-DD" + "HH:mm" (WIB) -> Date (UTC). */
export function toStartsAt(date: string, time: string): Date {
  return new Date(`${date}T${time}:00${WIB_OFFSET}`);
}

const wibParts = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function toDto(row: WorshipSchedule): WorshipScheduleDto {
  // sv-SE -> "YYYY-MM-DD HH:mm"
  const [date, time] = wibParts.format(row.startsAt).split(" ");
  return {
    id: row.id,
    title: row.title,
    category: CATEGORY_LABEL[row.category],
    date,
    time,
    location: row.location,
    speaker: row.speaker,
  };
}

export async function listSchedules(q: ScheduleListQuery): Promise<WorshipScheduleDto[]> {
  const startsAt: Prisma.DateTimeFilter = {};
  if (q.all !== "1") startsAt.gte = new Date();
  if (q.from) startsAt.gte = maxDate(startsAt.gte, toStartsAt(q.from, "00:00"));
  if (q.to) startsAt.lte = toStartsAt(q.to, "23:59");

  const rows = await prisma.worshipSchedule.findMany({
    where: { ...(q.category ? { category: q.category } : {}), startsAt },
    orderBy: { startsAt: "asc" },
    take: q.limit,
  });
  return rows.map(toDto);
}

function maxDate(a: Date | string | undefined, b: Date): Date {
  return a instanceof Date && a > b ? a : b;
}

export async function createSchedule(body: ScheduleBody): Promise<WorshipScheduleDto> {
  const row = await prisma.worshipSchedule.create({
    data: {
      title: body.title,
      category: body.category,
      startsAt: toStartsAt(body.date, body.time),
      location: body.location,
      speaker: body.speaker,
    },
  });
  return toDto(row);
}

/** Kembalikan null jika id tidak ada. */
export async function updateSchedule(id: string, body: ScheduleBody): Promise<WorshipScheduleDto | null> {
  const exists = await prisma.worshipSchedule.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return null;
  const row = await prisma.worshipSchedule.update({
    where: { id },
    data: {
      title: body.title,
      category: body.category,
      startsAt: toStartsAt(body.date, body.time),
      location: body.location,
      speaker: body.speaker,
    },
  });
  return toDto(row);
}

/** Kembalikan false jika id tidak ada. */
export async function deleteSchedule(id: string): Promise<boolean> {
  const { count } = await prisma.worshipSchedule.deleteMany({ where: { id } });
  return count > 0;
}
