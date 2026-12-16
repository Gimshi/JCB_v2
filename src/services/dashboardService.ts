import { prisma } from "@/lib/prisma";

export interface DashboardSummary {
  schedules: { upcoming: number; next: { id: string; title: string; startsAt: string } | null };
  bulletins: { total: number; latest: { id: string; title: string; publishedAt: string } | null };
  devotionals: {
    published: number;
    draft: number;
    drafts: { id: string; title: string; date: string; verse: string; content: string }[];
  };
  members: {
    pending: number;
    approved: number;
    pendingItems: { id: string; fullName: string; submittedAt: string }[];
  };
  applications: {
    fresh: number;
    freshItems: { id: string; fullName: string; department: string; submittedAt: string }[];
  };
}

/** `includePersonal`: hanya SUPER_ADMIN yang boleh melihat ringkasan data pribadi jemaat. */
export async function getDashboardSummary(includePersonal: boolean): Promise<DashboardSummary> {
  const now = new Date();
  const [
    upcoming,
    nextSchedule,
    bulletinTotal,
    latestBulletin,
    published,
    draft,
    drafts,
    pending,
    approved,
    pendingItems,
    fresh,
    freshItems,
  ] = await Promise.all([
    prisma.worshipSchedule.count({ where: { startsAt: { gte: now } } }),
    prisma.worshipSchedule.findFirst({ where: { startsAt: { gte: now } }, orderBy: { startsAt: "asc" } }),
    prisma.bulletin.count(),
    prisma.bulletin.findFirst({ orderBy: { publishedAt: "desc" } }),
    prisma.devotional.count({ where: { status: "PUBLISHED" } }),
    prisma.devotional.count({ where: { status: "DRAFT" } }),
    prisma.devotional.findMany({ where: { status: "DRAFT" }, orderBy: { date: "desc" }, take: 3 }),
    includePersonal ? prisma.memberRegistration.count({ where: { status: "PENDING" } }) : 0,
    includePersonal ? prisma.memberRegistration.count({ where: { status: "APPROVED" } }) : 0,
    includePersonal
      ? prisma.memberRegistration.findMany({ where: { status: "PENDING" }, orderBy: { createdAt: "asc" }, take: 3 })
      : [],
    includePersonal ? prisma.serviceApplication.count({ where: { status: "NEW" } }) : 0,
    includePersonal
      ? prisma.serviceApplication.findMany({ where: { status: "NEW" }, orderBy: { createdAt: "asc" }, take: 3 })
      : [],
  ]);

  return {
    schedules: {
      upcoming,
      next: nextSchedule
        ? { id: nextSchedule.id, title: nextSchedule.title, startsAt: nextSchedule.startsAt.toISOString() }
        : null,
    },
    bulletins: {
      total: bulletinTotal,
      latest: latestBulletin
        ? { id: latestBulletin.id, title: latestBulletin.title, publishedAt: latestBulletin.publishedAt.toISOString() }
        : null,
    },
    devotionals: {
      published,
      draft,
      drafts: drafts.map((d) => ({
        id: d.id,
        title: d.title,
        date: d.date.toISOString().slice(0, 10),
        verse: d.verse,
        content: d.content,
      })),
    },
    members: {
      pending,
      approved,
      pendingItems: pendingItems.map((m) => ({
        id: m.id,
        fullName: m.fullName,
        submittedAt: m.createdAt.toISOString(),
      })),
    },
    applications: {
      fresh,
      freshItems: freshItems.map((a) => ({
        id: a.id,
        fullName: a.fullName,
        department: a.department,
        submittedAt: a.createdAt.toISOString(),
      })),
    },
  };
}
