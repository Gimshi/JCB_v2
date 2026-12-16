import type { Devotional as PrismaDevotional, Prisma, PublishStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { DevotionalBody, DevotionalListQuery } from "@/validators/devotional";

export interface DevotionalDto {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  verse: string;
  content: string;
  status: PublishStatus;
}

export interface DevotionalListResult {
  items: DevotionalDto[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

function toDateUtc(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

function toDto(row: PrismaDevotional): DevotionalDto {
  return {
    id: row.id,
    title: row.title,
    date: row.date.toISOString().slice(0, 10),
    verse: row.verse,
    content: row.content,
    status: row.status,
  };
}

export async function listDevotionals(q: DevotionalListQuery): Promise<DevotionalListResult> {
  const statusFilter: PublishStatus | undefined =
    q.status ?? (q.all === "1" ? undefined : "PUBLISHED");

  const where: Prisma.DevotionalWhereInput = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(q.q
      ? {
          OR: [
            { title: { contains: q.q, mode: "insensitive" } },
            { verse: { contains: q.q, mode: "insensitive" } },
            { content: { contains: q.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const skip = (q.page - 1) * q.pageSize;
  const [rows, total] = await prisma.$transaction([
    prisma.devotional.findMany({
      where,
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      skip,
      take: q.pageSize,
    }),
    prisma.devotional.count({ where }),
  ]);

  return {
    items: rows.map(toDto),
    page: q.page,
    pageSize: q.pageSize,
    total,
    totalPages: Math.ceil(total / q.pageSize),
  };
}

export async function createDevotional(body: DevotionalBody): Promise<DevotionalDto> {
  const row = await prisma.devotional.create({
    data: {
      title: body.title,
      date: toDateUtc(body.date),
      verse: body.verse,
      content: body.content,
      status: body.status,
    },
  });
  return toDto(row);
}

export async function updateDevotional(
  id: string,
  body: DevotionalBody,
): Promise<DevotionalDto | null> {
  const exists = await prisma.devotional.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return null;

  const row = await prisma.devotional.update({
    where: { id },
    data: {
      title: body.title,
      date: toDateUtc(body.date),
      verse: body.verse,
      content: body.content,
      status: body.status,
    },
  });
  return toDto(row);
}

export async function deleteDevotional(id: string): Promise<boolean> {
  const { count } = await prisma.devotional.deleteMany({ where: { id } });
  return count > 0;
}
