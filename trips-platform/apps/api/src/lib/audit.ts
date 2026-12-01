import { prisma, type Prisma } from "@trips/db";

/** Records who did what. Used for admin actions, approvals and later refunds. */
export async function audit(
  actorId: string | null,
  action: string,
  entity: string,
  entityId?: string,
  meta?: Prisma.InputJsonValue,
): Promise<void> {
  await prisma.auditLog.create({ data: { actorId, action, entity, entityId, meta } });
}
