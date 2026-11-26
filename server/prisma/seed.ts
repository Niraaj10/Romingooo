import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const traveller = await prisma.user.upsert({
    where: { email: 'traveller@example.com' },
    update: {},
    create: {
      id: 'demo-traveller-id',
      email: 'traveller@example.com',
      name: 'Demo Traveller',
      role: 'TRAVELLER',
      emailVerified: true,
    },
  });

  const creatorUser = await prisma.user.upsert({
    where: { email: 'creator@example.com' },
    update: {},
    create: {
      id: 'demo-creator-user-id',
      email: 'creator@example.com',
      name: 'Aarav Trails',
      role: 'CREATOR',
      emailVerified: true,
    },
  });

  const creator = await prisma.creatorProfile.upsert({
    where: { userId: creatorUser.id },
    update: {},
    create: {
      userId: creatorUser.id,
      handle: 'aaravtrails',
      bio: 'Himalayan trekker & slow travel storyteller.',
      socialLinks: { instagram: 'https://instagram.com/aaravtrails' },
      whatsappNumber: '919876543210',
      followers: 42000,
      status: 'APPROVED',
    },
  });

  await prisma.trip.upsert({
    where: { slug: 'spiti-valley-7-days-demo' },
    update: {},
    create: {
      creatorId: creator.id,
      slug: 'spiti-valley-7-days-demo',
      title: 'Spiti Valley Winter Expedition — 7 Days',
      destination: 'Spiti Valley, Himachal Pradesh',
      startDate: new Date('2026-12-15T06:00:00Z'),
      endDate: new Date('2026-12-21T18:00:00Z'),
      description:
        'A small-group winter road expedition across Kaza, Key Monastery, Kibber, and Chicham Bridge with heated homestays and local guides.',
      pricePerSlotInr: 18500,
      totalSlots: 12,
      slotsLeft: 5,
      status: 'PUBLISHED',
      costs: {
        create: [
          { category: 'Stay (6 nights heated homestays)', amountInr: 7500 },
          { category: 'Transport (4x4 Tempo Traveller from Shimla)', amountInr: 6500 },
          { category: 'Breakfast & Dinner', amountInr: 3000 },
          { category: 'Permits & Local Guide', amountInr: 1500 },
        ],
      },
    },
  });

  console.log('Seeded users:', traveller.email, creatorUser.email);
}

main().finally(() => prisma.$disconnect());
