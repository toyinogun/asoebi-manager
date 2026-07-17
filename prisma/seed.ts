import "dotenv/config";
import { auth } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";

const DEMO_USERS = [
  {
    name: "Adaeze Okonkwo",
    email: "adaeze@demo.ng",
    password: "AsoEbi2026!",
  },
  {
    name: "Funmilayo Adeyemi",
    email: "funmi@demo.ng",
    password: "AsoEbi2026!",
  },
] as const;

async function seedAdaeze(userId: string) {
  const traditional = await prisma.event.create({
    data: {
      userId,
      name: "Traditional Engagement (Igba Nkwu)",
      type: "TRADITIONAL",
      date: new Date("2026-11-14T11:00:00.000Z"),
      venue: "Nwosu Family Compound, Ogidi, Anambra State",
      notes: "Kola nut ceremony at noon. Umuada arrive by 10am.",
    },
  });
  await prisma.event.createMany({
    data: [
      {
        userId,
        name: "Introduction (Iku Aka)",
        type: "INTRODUCTION",
        date: new Date("2026-09-05T13:00:00.000Z"),
        venue: "Okonkwo Residence, Independence Layout, Enugu",
      },
      {
        userId,
        name: "White Wedding",
        type: "WHITE_WEDDING",
        date: new Date("2026-11-21T09:00:00.000Z"),
        venue: "Holy Ghost Cathedral, Enugu",
      },
      {
        userId,
        name: "Reception",
        type: "RECEPTION",
        date: new Date("2026-11-21T13:00:00.000Z"),
        venue: "Golden Royale Hotel, Enugu",
        notes: "Live band on stage by 12:30pm. Souvenirs at entrance.",
      },
      {
        userId,
        name: "Thanksgiving Service",
        type: "THANKSGIVING",
        date: new Date("2026-11-22T09:00:00.000Z"),
        venue: "Holy Ghost Cathedral, Enugu",
      },
    ],
  });

  const highTable = await prisma.seatingTable.create({
    data: { userId, name: "High Table", capacity: 12 },
  });
  const familyTable = await prisma.seatingTable.create({
    data: { userId, name: "Umunna Table 1", capacity: 10 },
  });
  await prisma.seatingTable.create({
    data: { userId, name: "Friends Table 1", capacity: 10 },
  });

  await prisma.guest.createMany({
    data: [
      { userId, name: "Chief Emeka Nwosu", phone: "+2348031234567", category: "FAMILY", rsvpStatus: "ATTENDING", partySize: 2, tableId: highTable.id },
      { userId, name: "Lolo Ngozi Nwosu", phone: "+2348032345678", category: "FAMILY", rsvpStatus: "ATTENDING", partySize: 1, tableId: highTable.id },
      { userId, name: "Ndubuisi Okafor", phone: "+2347051112233", category: "VILLAGE", rsvpStatus: "ATTENDING", partySize: 6, tableId: familyTable.id },
      { userId, name: "Umuada Ogidi Delegation", category: "VILLAGE", rsvpStatus: "PENDING", partySize: 12 },
      { userId, name: "Chinwe Eze", phone: "+2348123456789", category: "FRIENDS", rsvpStatus: "ATTENDING", partySize: 1 },
      { userId, name: "Somto Anyanwu", phone: "+2349011223344", category: "FRIENDS", rsvpStatus: "DECLINED", partySize: 1 },
      { userId, name: "Dr. Ifeanyi Obi (Zenith Bank)", phone: "+2348064455667", category: "COLLEAGUES", rsvpStatus: "PENDING", partySize: 2 },
      { userId, name: "Amaka Udeh", phone: "+2348177889900", category: "COLLEAGUES", rsvpStatus: "ATTENDING", partySize: 1 },
    ],
  });

  const brideGroup = await prisma.asoEbiGroup.create({
    data: {
      userId,
      name: "Bride's Friends",
      fabric: "Coral & Gold French Lace",
      priceNaira: 45000,
    },
  });
  const umuadaGroup = await prisma.asoEbiGroup.create({
    data: {
      userId,
      name: "Umuada",
      fabric: "George Wrapper with Blouse",
      priceNaira: 30000,
    },
  });
  await prisma.asoEbiMember.createMany({
    data: [
      { userId, groupId: brideGroup.id, name: "Chinwe Eze", paymentStatus: "PAID", amountPaidNaira: 45000 },
      { userId, groupId: brideGroup.id, name: "Adanna Chukwu", paymentStatus: "PARTIAL", amountPaidNaira: 20000 },
      { userId, groupId: brideGroup.id, name: "Oluchi Mbah", paymentStatus: "UNPAID", amountPaidNaira: 0 },
      { userId, groupId: umuadaGroup.id, name: "Mama Nkechi", paymentStatus: "PAID", amountPaidNaira: 30000 },
      { userId, groupId: umuadaGroup.id, name: "Auntie Obiageli", paymentStatus: "UNPAID", amountPaidNaira: 0 },
    ],
  });

  await prisma.vendor.createMany({
    data: [
      { userId, name: "Mama Put Royal Catering", category: "CATERER", budgetNaira: 2500000, paidNaira: 1000000, phone: "+2348033334444", notes: "Jollof, ofe nsala, abacha stations for 400 guests" },
      { userId, name: "MC Ogbuefi Talkative", category: "MC", budgetNaira: 350000, paidNaira: 350000, phone: "+2348022221111" },
      { userId, name: "Umu Obiligbo Live Band", category: "LIVE_BAND", budgetNaira: 1500000, paidNaira: 500000 },
      { userId, name: "Adorned Events Decor", category: "DECORATOR", budgetNaira: 1200000, paidNaira: 600000, notes: "Coral and gold theme" },
      { userId, name: "Kelechi Amadi Photos", category: "PHOTOGRAPHER", budgetNaira: 800000, paidNaira: 400000 },
      { userId, name: "Flawless by Ada Makeovers", category: "MAKEUP", budgetNaira: 250000, paidNaira: 0 },
    ],
  });

  await prisma.cashGift.createMany({
    data: [
      { userId, giverName: "Chief Emeka Nwosu", amountNaira: 500000, method: "SPRAY", note: "Sprayed during couple's first dance", eventId: traditional.id },
      { userId, giverName: "Okonkwo Family Friends", amountNaira: 250000, method: "ENVELOPE", eventId: traditional.id },
      { userId, giverName: "Dr. Ifeanyi Obi", amountNaira: 100000, method: "TRANSFER", note: "Sent via bank transfer" },
    ],
  });
}

async function seedFunmilayo(userId: string) {
  const engagement = await prisma.event.create({
    data: {
      userId,
      name: "Traditional Engagement",
      type: "TRADITIONAL",
      date: new Date("2026-12-12T10:00:00.000Z"),
      venue: "Adeyemi Family House, Bodija, Ibadan",
      notes: "Alaga Ijoko arrives 9am. Proposal letter reading at 11am.",
    },
  });
  await prisma.event.createMany({
    data: [
      {
        userId,
        name: "Introduction (Mo mi n mo e)",
        type: "INTRODUCTION",
        date: new Date("2026-10-03T12:00:00.000Z"),
        venue: "Adeyemi Residence, Bodija, Ibadan",
      },
      {
        userId,
        name: "White Wedding & Reception",
        type: "WHITE_WEDDING",
        date: new Date("2026-12-19T10:00:00.000Z"),
        venue: "Our Saviour's Church & The Dome, Ikeja, Lagos",
      },
      {
        userId,
        name: "Thanksgiving",
        type: "THANKSGIVING",
        date: new Date("2026-12-20T09:00:00.000Z"),
        venue: "Our Saviour's Church, Ikeja",
      },
    ],
  });

  const highTable = await prisma.seatingTable.create({
    data: { userId, name: "High Table", capacity: 10 },
  });
  await prisma.seatingTable.create({
    data: { userId, name: "Egbe Omo Ibadan Table", capacity: 12 },
  });

  await prisma.guest.createMany({
    data: [
      { userId, name: "Alhaji Kola Adeyemi", phone: "+2348055556666", category: "FAMILY", rsvpStatus: "ATTENDING", partySize: 2, tableId: highTable.id },
      { userId, name: "Iya Agba Wuraola", category: "FAMILY", rsvpStatus: "ATTENDING", partySize: 1, tableId: highTable.id },
      { userId, name: "Egbe Omo Ibadan Delegation", category: "VILLAGE", rsvpStatus: "PENDING", partySize: 15 },
      { userId, name: "Titilayo Bakare", phone: "+2348144556677", category: "FRIENDS", rsvpStatus: "ATTENDING", partySize: 1 },
      { userId, name: "Engr. Segun Oladipo (MTN)", phone: "+2348099887766", category: "COLLEAGUES", rsvpStatus: "PENDING", partySize: 2 },
      { userId, name: "Bisi Ogunleye", phone: "+2347066554433", category: "FRIENDS", rsvpStatus: "ATTENDING", partySize: 1 },
    ],
  });

  const asoOke = await prisma.asoEbiGroup.create({
    data: {
      userId,
      name: "Family Aso-Oke",
      fabric: "Magenta & Silver Aso-Oke",
      priceNaira: 60000,
    },
  });
  await prisma.asoEbiMember.createMany({
    data: [
      { userId, groupId: asoOke.id, name: "Titilayo Bakare", paymentStatus: "PAID", amountPaidNaira: 60000 },
      { userId, groupId: asoOke.id, name: "Bisi Ogunleye", paymentStatus: "PARTIAL", amountPaidNaira: 30000 },
      { userId, groupId: asoOke.id, name: "Auntie Ronke", paymentStatus: "UNPAID", amountPaidNaira: 0 },
    ],
  });

  await prisma.vendor.createMany({
    data: [
      { userId, name: "Iya Basira Amala Spot", category: "CATERER", budgetNaira: 1800000, paidNaira: 900000, notes: "Amala, gbegiri, ewedu + small chops for 300" },
      { userId, name: "MC Alaga Ijoko Adunni", category: "MC", budgetNaira: 400000, paidNaira: 200000 },
      { userId, name: "DJ Spinall Jr", category: "DJ", budgetNaira: 500000, paidNaira: 500000 },
      { userId, name: "Eleganza Decor Lagos", category: "DECORATOR", budgetNaira: 950000, paidNaira: 0 },
      { userId, name: "TY Bello Studios", category: "PHOTOGRAPHER", budgetNaira: 1000000, paidNaira: 500000 },
    ],
  });

  await prisma.cashGift.createMany({
    data: [
      { userId, giverName: "Alhaji Kola Adeyemi", amountNaira: 1000000, method: "SPRAY", note: "Crisp ₦200 notes", eventId: engagement.id },
      { userId, giverName: "Egbe Omo Ibadan", amountNaira: 300000, method: "ENVELOPE", eventId: engagement.id },
    ],
  });
}

async function main() {
  // Idempotent: remove previous demo users (cascade wipes their data), re-seed.
  await prisma.user.deleteMany({
    where: { email: { in: DEMO_USERS.map((u) => u.email) } },
  });

  const ids: string[] = [];
  for (const user of DEMO_USERS) {
    // Sign up through Better Auth so password hashing matches production auth.
    await auth.api.signUpEmail({
      body: { name: user.name, email: user.email, password: user.password },
    });
    const created = await prisma.user.findUnique({
      where: { email: user.email },
    });
    if (!created) throw new Error(`Seed failed to create user ${user.email}`);
    ids.push(created.id);
  }

  await seedAdaeze(ids[0]);
  await seedFunmilayo(ids[1]);

  const counts = {
    users: await prisma.user.count(),
    guests: await prisma.guest.count(),
    events: await prisma.event.count(),
    vendors: await prisma.vendor.count(),
    asoEbiGroups: await prisma.asoEbiGroup.count(),
    cashGifts: await prisma.cashGift.count(),
  };
  process.stdout.write(`Seed complete: ${JSON.stringify(counts)}\n`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    process.stderr.write(`Seed failed: ${e}\n`);
    await prisma.$disconnect();
    process.exit(1);
  });
