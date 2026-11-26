import { Worker } from 'bullmq';
import { PLANNER_QUEUE_NAME, PlannerInputSchema } from '@trips/shared';
import { prisma } from '../lib/prisma.js';
import { redis } from '../lib/redis.js';
import { MockLlmProvider } from './llm/mockProvider.js';

const llm = new MockLlmProvider();

export function startPlannerWorker() {
  const worker = new Worker(
    PLANNER_QUEUE_NAME,
    async (job) => {
      const { requestId } = job.data as { requestId: string };
      const req = await prisma.plannerRequest.findUnique({ where: { id: requestId } });
      if (!req) return;

      await prisma.plannerRequest.update({
        where: { id: requestId },
        data: { status: 'RUNNING' },
      });

      const input = PlannerInputSchema.parse(req.preferences);
      const styles = ['budget', 'balanced', 'comfort'] as const;

      const plans = await Promise.all(styles.map((style) => llm.generateItinerary(input, style)));

      await prisma.$transaction(async (tx) => {
        await tx.itinerary.deleteMany({ where: { plannerRequestId: requestId } });

        for (const plan of plans) {
          await tx.itinerary.create({
            data: {
              ownerUserId: req.userId,
              plannerRequestId: requestId,
              source: 'AI',
              style: plan.style,
              title: plan.title,
              summary: plan.summary,
              destination: input.destination,
              daysCount: input.days,
              totalCostMinInr: plan.totalCostMinInr,
              totalCostMaxInr: plan.totalCostMaxInr,
              days: {
                create: plan.days.map((d) => ({
                  dayNumber: d.dayNumber,
                  title: d.title,
                  notes: d.notes,
                  stops: {
                    create: d.stops.map((s, pos) => ({
                      name: s.name,
                      startTime: s.startTime,
                      durationMin: s.durationMin,
                      costEstimateInr: s.costEstimateInr,
                      notes: s.notes,
                      position: pos + 1,
                    })),
                  },
                })),
              },
            },
          });
        }

        await tx.plannerRequest.update({
          where: { id: requestId },
          data: { status: 'DONE', error: null },
        });
      });
    },
    {
      connection: redis,
      concurrency: 1,
      drainDelay: 300,
      stalledInterval: 300_000,
      lockDuration: 120_000,
    }
  );

  worker.on('failed', async (job, err) => {
    if (job && job.attemptsMade >= (job.opts.attempts || 3)) {
      const { requestId } = job.data as { requestId: string };
      await prisma.plannerRequest.update({
        where: { id: requestId },
        data: { status: 'FAILED', error: err.message.slice(0, 500) },
      });
    }
  });

  console.log('[worker] Embedded BullMQ worker started (Upstash low-command mode)');
  return worker;
}
