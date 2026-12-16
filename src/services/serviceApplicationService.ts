import type { ServiceApplication, ServiceApplicationStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { ServiceApplicationBody, ServiceListQuery } from "@/validators/service";

export interface ServiceApplicationDto {
  id: string;
  fullName: string;
  waNumber: string;
  email: string;
  department: string;
  cgName: string | null;
  status: ServiceApplicationStatus;
  submittedAt: string; // ISO
}

function toDto(row: ServiceApplication): ServiceApplicationDto {
  return {
    id: row.id,
    fullName: row.fullName,
    waNumber: row.waNumber,
    email: row.email,
    department: row.department,
    cgName: row.cgName,
    status: row.status,
    submittedAt: row.createdAt.toISOString(),
  };
}

export class DuplicateApplicationError extends Error {
  constructor() {
    super("Anda sudah mendaftar di departemen ini dan sedang diproses.");
  }
}

export async function createApplication(body: ServiceApplicationBody): Promise<{ id: string }> {
  const existing = await prisma.serviceApplication.findFirst({
    where: {
      waNumber: body.waNumber,
      department: body.department,
      status: { in: ["NEW", "CONTACTED"] },
    },
    select: { id: true },
  });
  if (existing) throw new DuplicateApplicationError();

  const row = await prisma.serviceApplication.create({
    data: {
      fullName: body.fullName,
      waNumber: body.waNumber,
      email: body.email,
      department: body.department,
      cgName: body.cgName ?? null,
    },
    select: { id: true },
  });
  return row;
}

export async function listApplications(q: ServiceListQuery) {
  const where = q.status ? { status: q.status } : {};
  const [rows, total] = await prisma.$transaction([
    prisma.serviceApplication.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    }),
    prisma.serviceApplication.count({ where }),
  ]);
  return {
    items: rows.map(toDto),
    page: q.page,
    pageSize: q.pageSize,
    total,
    totalPages: Math.max(1, Math.ceil(total / q.pageSize)),
  };
}

export async function updateApplicationStatus(
  id: string,
  status: ServiceApplicationStatus,
): Promise<ServiceApplicationDto | null> {
  const found = await prisma.serviceApplication.findUnique({ where: { id }, select: { id: true } });
  if (!found) return null;
  return toDto(await prisma.serviceApplication.update({ where: { id }, data: { status } }));
}

export async function deleteApplication(id: string): Promise<boolean> {
  const { count } = await prisma.serviceApplication.deleteMany({ where: { id } });
  return count > 0;
}
