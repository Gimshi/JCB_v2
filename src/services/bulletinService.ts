import type { Bulletin, Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateStorageKey, storage } from "@/lib/storage";
import type { BulletinListQuery, BulletinMetadata, ValidatedPdf } from "@/validators/bulletin";

const wibDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export interface BulletinDto {
  id: string;
  title: string;
  summary: string | null;
  publishedAt: string; // YYYY-MM-DD (WIB)
  fileName: string;
  fileSize: number;
  fileSizeKb: number;
  mimeType: string;
  fileUrl: string;
  createdAt: string;
  updatedAt: string;
}

export interface BulletinListResult {
  items: BulletinDto[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface BulletinFileResult {
  data: Buffer;
  fileName: string;
  mimeType: string;
}

function toPublishedDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00+07:00`);
}

function toDto(row: Bulletin): BulletinDto {
  return {
    id: row.id,
    title: row.title,
    summary: row.summary,
    publishedAt: wibDate.format(row.publishedAt),
    fileName: row.fileName,
    fileSize: row.fileSize,
    fileSizeKb: Math.max(1, Math.round(row.fileSize / 1024)),
    mimeType: row.mimeType,
    fileUrl: `/api/warta/${row.id}/file`,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listBulletins(q: BulletinListQuery): Promise<BulletinListResult> {
  const where: Prisma.BulletinWhereInput = q.q
    ? {
        OR: [
          { title: { contains: q.q, mode: "insensitive" } },
          { summary: { contains: q.q, mode: "insensitive" } },
        ],
      }
    : {};

  const skip = (q.page - 1) * q.pageSize;
  const [rows, total] = await prisma.$transaction([
    prisma.bulletin.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip,
      take: q.pageSize,
    }),
    prisma.bulletin.count({ where }),
  ]);

  return {
    items: rows.map(toDto),
    page: q.page,
    pageSize: q.pageSize,
    total,
    totalPages: Math.ceil(total / q.pageSize),
  };
}

export async function getBulletinFile(id: string): Promise<BulletinFileResult | null> {
  const row = await prisma.bulletin.findUnique({
    where: { id },
    select: { fileName: true, mimeType: true, storageKey: true },
  });
  if (!row) return null;

  const data = await storage.get(row.storageKey);
  if (!data) return null;

  return {
    data,
    fileName: row.fileName,
    mimeType: row.mimeType,
  };
}

export async function createBulletin(meta: BulletinMetadata, pdf: ValidatedPdf): Promise<BulletinDto> {
  const storageKey = generateStorageKey("warta", "pdf");
  await storage.put(storageKey, pdf.bytes);

  try {
    const row = await prisma.bulletin.create({
      data: {
        title: meta.title,
        summary: meta.summary,
        publishedAt: toPublishedDate(meta.publishedAt),
        storageKey,
        fileName: pdf.fileName,
        fileSize: pdf.fileSize,
        mimeType: pdf.mimeType,
      },
    });
    return toDto(row);
  } catch (err) {
    await storage.delete(storageKey).catch(() => {});
    throw err;
  }
}

export async function updateBulletin(
  id: string,
  meta: BulletinMetadata,
  pdf?: ValidatedPdf,
): Promise<BulletinDto | null> {
  const existing = await prisma.bulletin.findUnique({ where: { id } });
  if (!existing) return null;

  if (!pdf) {
    const row = await prisma.bulletin.update({
      where: { id },
      data: {
        title: meta.title,
        summary: meta.summary,
        publishedAt: toPublishedDate(meta.publishedAt),
      },
    });
    return toDto(row);
  }

  const newStorageKey = generateStorageKey("warta", "pdf");
  await storage.put(newStorageKey, pdf.bytes);

  try {
    const row = await prisma.bulletin.update({
      where: { id },
      data: {
        title: meta.title,
        summary: meta.summary,
        publishedAt: toPublishedDate(meta.publishedAt),
        storageKey: newStorageKey,
        fileName: pdf.fileName,
        fileSize: pdf.fileSize,
        mimeType: pdf.mimeType,
      },
    });
    await storage.delete(existing.storageKey).catch((err) => {
      console.error("[bulletin] gagal menghapus file lama:", err);
    });
    return toDto(row);
  } catch (err) {
    await storage.delete(newStorageKey).catch(() => {});
    throw err;
  }
}

export async function deleteBulletin(id: string): Promise<boolean> {
  const existing = await prisma.bulletin.findUnique({
    where: { id },
    select: { id: true, storageKey: true },
  });
  if (!existing) return false;

  await prisma.bulletin.delete({ where: { id } });
  await storage.delete(existing.storageKey).catch((err) => {
    console.error("[bulletin] gagal menghapus file dari storage:", err);
  });
  return true;
}
