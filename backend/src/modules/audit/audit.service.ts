import type { Prisma, PrismaClient } from '@prisma/client';

type DbClient = PrismaClient | Prisma.TransactionClient;

export interface AuditEntryInput {
  actorId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  beforeState?: Prisma.InputJsonValue;
  afterState?: Prisma.InputJsonValue;
  metadata?: Prisma.InputJsonValue;
}

export async function recordAuditLog(db: DbClient, entry: AuditEntryInput): Promise<void> {
  await db.auditLog.create({
    data: {
      actorId: entry.actorId ?? null,
      action: entry.action,
      entityType: entry.entityType,
      entityId: entry.entityId ?? null,
      beforeState: entry.beforeState ?? undefined,
      afterState: entry.afterState ?? undefined,
      metadata: entry.metadata ?? {},
    },
  });
}
