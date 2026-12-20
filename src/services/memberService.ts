import type { MemberRegistration, Prisma, RegistrationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { generateCardToken, getWibPeriod, MAX_MONTHLY_QUOTA, nextCardNumber } from "@/services/cardNumberService";
import type { AdminMemberListQuery, MemberRegistrationBody } from "@/validators/member";

const wibDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Jakarta",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export class DuplicateRegistrationError extends Error {
  constructor() {
    super("Pendaftaran dengan data yang sama sudah tercatat dan sedang diproses atau disetujui.");
    this.name = "DuplicateRegistrationError";
  }
}

export class InvalidStatusTransitionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidStatusTransitionError";
  }
}

export interface RegisterMemberResult {
  id: string;
  status: RegistrationStatus;
  submittedAt: string;
}

export interface AdminMemberDto {
  id: string;
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  residence: string;
  waNumber: string;
  status: RegistrationStatus;
  rejectReason: string | null;
  cardNumber: string | null;
  cardToken: string | null;
  cardUrl: string | null;
  approvedAt: string | null;
  submittedAt: string; // YYYY-MM-DD (WIB)
  createdAt: string;
}

export interface AdminMemberCounts {
  ALL: number;
  PENDING: number;
  APPROVED: number;
  REJECTED: number;
}

export interface AdminMemberListResult {
  items: AdminMemberDto[];
  counts: AdminMemberCounts;
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/**
 * DTO kartu untuk endpoint/halaman publik. Sengaja TANPA `residence` dan `waNumber`:
 * link kartu dibagikan lewat WhatsApp, jadi data pribadi jemaat tidak boleh ikut terbuka.
 */
export interface MonthlyQuotaDto {
  period: string; // YYYY-MM (WIB)
  label: string; // mis. "Desember 2026"
  used: number;
  max: number;
}

export interface PublicMemberCardDto {
  cardNumber: string;
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  approvedAt: string;
}

function toBirthDateUtc(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

function toAdminDto(row: MemberRegistration): AdminMemberDto {
  return {
    id: row.id,
    fullName: row.fullName,
    birthDate: row.birthDate.toISOString().slice(0, 10),
    residence: row.residence,
    waNumber: row.waNumber,
    status: row.status,
    rejectReason: row.rejectReason,
    cardNumber: row.cardNumber,
    cardToken: row.cardToken,
    cardUrl: row.cardToken ? `/api/kartu/${row.cardToken}` : null,
    approvedAt: row.approvedAt ? row.approvedAt.toISOString() : null,
    submittedAt: wibDate.format(row.createdAt),
    createdAt: row.createdAt.toISOString(),
  };
}

export async function registerMember(body: MemberRegistrationBody): Promise<RegisterMemberResult> {
  const birthDate = toBirthDateUtc(body.birthDate);

  const duplicate = await prisma.memberRegistration.findFirst({
    where: {
      fullName: { equals: body.fullName, mode: "insensitive" },
      birthDate,
      waNumber: body.waNumber,
      status: { in: ["PENDING", "APPROVED"] },
    },
    select: { id: true },
  });

  if (duplicate) {
    throw new DuplicateRegistrationError();
  }

  const row = await prisma.memberRegistration.create({
    data: {
      fullName: body.fullName,
      birthDate,
      residence: body.residence,
      waNumber: body.waNumber,
      status: "PENDING",
    },
  });

  return {
    id: row.id,
    status: row.status,
    submittedAt: wibDate.format(row.createdAt),
  };
}

export async function listAdminRegistrations(
  q: AdminMemberListQuery,
): Promise<AdminMemberListResult> {
  const where: Prisma.MemberRegistrationWhereInput = {
    ...(q.status ? { status: q.status } : {}),
    ...(q.q
      ? {
          OR: [
            { fullName: { contains: q.q, mode: "insensitive" } },
            { waNumber: { contains: q.q, mode: "insensitive" } },
            { cardNumber: { contains: q.q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const skip = (q.page - 1) * q.pageSize;

  const [rows, total, grouped] = await prisma.$transaction([
    prisma.memberRegistration.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: q.pageSize,
    }),
    prisma.memberRegistration.count({ where }),
    prisma.memberRegistration.groupBy({
      by: ["status"],
      orderBy: { status: "asc" },
      _count: { _all: true },
    }),
  ]);

  const counts: AdminMemberCounts = {
    ALL: 0,
    PENDING: 0,
    APPROVED: 0,
    REJECTED: 0,
  };

  for (const g of grouped) {
    const n = typeof g._count === "object" && g._count ? (g._count._all ?? 0) : 0;
    counts[g.status] = n;
    counts.ALL += n;
  }

  return {
    items: rows.map(toAdminDto),
    counts,
    page: q.page,
    pageSize: q.pageSize,
    total,
    totalPages: Math.ceil(total / q.pageSize),
  };
}

export async function approveRegistration(id: string): Promise<AdminMemberDto | null> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT "id" FROM "member_registrations" WHERE "id" = ${id} FOR UPDATE
    `;

    const existing = await tx.memberRegistration.findUnique({ where: { id } });
    if (!existing) return null;

    if (existing.status === "APPROVED") {
      return toAdminDto(existing);
    }

    if (existing.status === "REJECTED") {
      throw new InvalidStatusTransitionError(
        "Pendaftaran yang sudah ditolak tidak dapat disetujui.",
      );
    }

    const now = new Date();
    const cardNumber = await nextCardNumber(tx, now);
    const cardToken = generateCardToken();

    const updated = await tx.memberRegistration.update({
      where: { id },
      data: {
        status: "APPROVED",
        cardNumber,
        cardToken,
        approvedAt: now,
        rejectReason: null,
      },
    });

    return toAdminDto(updated);
  });
}

export async function rejectRegistration(
  id: string,
  reason: string,
): Promise<AdminMemberDto | null> {
  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT "id" FROM "member_registrations" WHERE "id" = ${id} FOR UPDATE
    `;

    const existing = await tx.memberRegistration.findUnique({ where: { id } });
    if (!existing) return null;

    if (existing.status === "APPROVED") {
      throw new InvalidStatusTransitionError(
        "Pendaftaran yang sudah disetujui tidak dapat ditolak.",
      );
    }

    const updated = await tx.memberRegistration.update({
      where: { id },
      data: {
        status: "REJECTED",
        rejectReason: reason,
      },
    });

    return toAdminDto(updated);
  });
}

export async function getPublicCardByToken(token: string): Promise<PublicMemberCardDto | null> {
  if (!token || token.length < 32) {
    return null;
  }

  const row = await prisma.memberRegistration.findFirst({
    where: {
      cardToken: token,
      status: "APPROVED",
      cardNumber: { not: null },
      approvedAt: { not: null },
    },
    select: {
      cardNumber: true,
      fullName: true,
      birthDate: true,
      approvedAt: true,
    },
  });

  if (!row || !row.cardNumber || !row.approvedAt) {
    return null;
  }

  return {
    cardNumber: row.cardNumber,
    fullName: row.fullName,
    birthDate: row.birthDate.toISOString().slice(0, 10),
    approvedAt: row.approvedAt.toISOString(),
  };
}

const monthLabel = new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", month: "long", year: "numeric" });

/** Jumlah nomor kartu yang sudah terbit pada bulan berjalan (WIB) dibanding kuota bulanan. */
export async function getMonthlyCardQuota(now = new Date()): Promise<MonthlyQuotaDto> {
  const period = getWibPeriod(now);
  const row = await prisma.cardSequence.findUnique({ where: { period } });
  return {
    period,
    label: monthLabel.format(now),
    // Approve ke-100 di-rollback, jadi lastNumber tidak pernah melebihi kuota.
    used: Math.min(row?.lastNumber ?? 0, MAX_MONTHLY_QUOTA),
    max: MAX_MONTHLY_QUOTA,
  };
}
