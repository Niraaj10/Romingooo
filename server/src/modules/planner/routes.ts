import { Router } from 'express';
import { PlannerInputSchema } from '@trips/shared';
import { prisma } from '../../lib/prisma.js';
import { plannerQueue } from '../../lib/queue.js';
import { requireAuth } from '../../middleware/auth.js';

export const plannerRouter = Router();

plannerRouter.post('/generate', requireAuth, async (req, res) => {
  const parsed = PlannerInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'validation_failed', issues: parsed.error.issues });
  }

  const request = await prisma.plannerRequest.create({
    data: {
      userId: req.user!.id,
      preferences: parsed.data,
      status: 'QUEUED',
    },
  });

  await plannerQueue.add('generate-itineraries', { requestId: request.id }, { jobId: request.id });

  res.status(202).json({ requestId: request.id, status: request.status });
});

plannerRouter.get('/requests/:id', requireAuth, async (req, res) => {
  const request = await prisma.plannerRequest.findUnique({
    where: { id: req.params.id },
    include: {
      itineraries: {
        include: {
          days: {
            orderBy: { dayNumber: 'asc' },
            include: { stops: { orderBy: { position: 'asc' } } },
          },
        },
      },
    },
  });

  if (!request) return res.status(404).json({ error: 'not_found' });
  if (request.userId !== req.user!.id) return res.status(403).json({ error: 'forbidden' });

  res.json(request);
});
