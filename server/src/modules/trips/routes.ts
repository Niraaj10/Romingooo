import { Router } from 'express';
import { TripCreateSchema } from '@trips/shared';
import { prisma } from '../../lib/prisma.js';
import { requireAuth, requireRole } from '../../middleware/auth.js';

export const tripsRouter = Router();

tripsRouter.get('/:slug', async (req, res) => {
  const trip = await prisma.trip.findUnique({
    where: { slug: req.params.slug },
    include: {
      creator: { include: { user: { select: { name: true } } } },
      costs: true,
      itineraries: { include: { days: { include: { stops: true } } } },
    },
  });
  if (!trip) return res.status(404).json({ error: 'not_found' });
  res.json(trip);
});

tripsRouter.post('/:id/events', async (req, res) => {
  const type = req.body?.type === 'WHATSAPP_CLICK' ? 'WHATSAPP_CLICK' : 'VIEW';
  await prisma.tripEvent.create({
    data: { tripId: req.params.id, type },
  });
  res.status(201).json({ ok: true });
});

tripsRouter.post('/', requireAuth, requireRole('CREATOR', 'ADMIN'), async (req, res) => {
  const parsed = TripCreateSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'validation_failed', issues: parsed.error.issues });
  }

  const creator = await prisma.creatorProfile.findUnique({
    where: { userId: req.user!.id },
  });
  if (!creator || creator.status !== 'APPROVED') {
    return res.status(403).json({ error: 'not_approved' });
  }

  const slug = `${parsed.data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`;
  const trip = await prisma.trip.create({
    data: {
      creatorId: creator.id,
      slug,
      title: parsed.data.title,
      destination: parsed.data.destination,
      startDate: new Date(parsed.data.startDate),
      endDate: new Date(parsed.data.endDate),
      description: parsed.data.description,
      pricePerSlotInr: parsed.data.pricePerSlotInr,
      totalSlots: parsed.data.totalSlots,
      slotsLeft: parsed.data.totalSlots,
      status: 'DRAFT',
    },
  });

  res.status(201).json(trip);
});

tripsRouter.patch('/:id/slots', requireAuth, requireRole('CREATOR', 'ADMIN'), async (req, res) => {
  const slotsLeft = Number(req.body?.slotsLeft);
  const trip = await prisma.trip.findUnique({ where: { id: req.params.id } });
  if (!trip) return res.status(404).json({ error: 'not_found' });

  if (!Number.isInteger(slotsLeft) || slotsLeft < 0 || slotsLeft > trip.totalSlots) {
    return res.status(400).json({ error: 'invalid_slots' });
  }

  const updated = await prisma.trip.update({
    where: { id: trip.id },
    data: {
      slotsLeft,
      status: slotsLeft === 0 ? 'SOLD_OUT' : trip.status === 'SOLD_OUT' ? 'PUBLISHED' : trip.status,
    },
  });

  res.json(updated);
});
