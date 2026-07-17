import "dotenv/config";
import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { auth } from "../src/lib/auth";
import { prisma } from "../src/lib/prisma";
import { gradientPng, type Rgb } from "./seed-assets";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");

// Deterministic filenames so re-seeding overwrites instead of orphaning files.
function writeSeedImage(name: string, w: number, h: number, top: Rgb, bottom: Rgb) {
  mkdirSync(UPLOAD_DIR, { recursive: true });
  writeFileSync(path.join(UPLOAD_DIR, name), gradientPng(w, h, top, bottom));
  return name;
}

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

async function seedAdaezePhase2(userId: string) {
  // Photo helper: writes a local gradient PNG and registers it.
  async function photo(
    name: string,
    caption: string | null,
    top: Rgb,
    bottom: Rgb,
    albumId?: string,
    size: [number, number] = [800, 600],
  ) {
    const filename = writeSeedImage(name, size[0], size[1], top, bottom);
    return prisma.photo.create({
      data: {
        userId,
        albumId: albumId ?? null,
        filename,
        originalName: name,
        mimeType: "image/png",
        caption,
      },
    });
  }

  // Photobook album with gallery photos.
  const album = await prisma.album.create({
    data: { userId, name: "Pre-Wedding Shoot" },
  });
  const gallery = [
    await photo("seed-ada-gallery-1.png", "Golden hour in Enugu", [217, 119, 6], [120, 53, 15], album.id),
    await photo("seed-ada-gallery-2.png", "The proposal at Miliken Hill", [6, 95, 70], [2, 44, 34], album.id),
    await photo("seed-ada-gallery-3.png", "Aso-ebi fabric selection", [190, 24, 93], [80, 7, 36], album.id),
    await photo("seed-ada-gallery-4.png", "Introduction day smiles", [180, 83, 9], [69, 26, 3], album.id),
    await photo("seed-ada-gallery-5.png", "Coral beads and lace", [15, 118, 110], [19, 78, 74], album.id),
    await photo("seed-ada-gallery-6.png", "Dancing practice", [146, 64, 14], [41, 37, 36], album.id),
  ];

  const hero = await photo("seed-ada-hero.png", null, [4, 120, 87], [2, 44, 34], undefined, [1600, 900]);

  await prisma.weddingProfile.create({
    data: {
      userId,
      slug: "adaeze-and-emeka",
      coupleNames: "Adaeze & Emeka",
      weddingDate: new Date("2026-11-21T09:00:00.000Z"),
      heroPhotoId: hero.id,
      story:
        "We met at a friend's traditional wedding in Enugu in 2021 — Emeka was " +
        "the best man, Adaeze led the aso-ebi train. One plate of abacha and " +
        "two hours of conversation later, we knew. Five years on, our families " +
        "have broken kola together and we are ready to dance into forever. " +
        "Join us from the Iku Aka in September to the thanksgiving in November.",
    },
  });

  // Default Nigerian wedding checklist.
  await prisma.checklistTask.createMany({
    data: [
      { userId, title: "Set wedding date with both families", dueDate: new Date("2026-06-01T00:00:00.000Z"), completed: true },
      { userId, title: "Agree bride price list with Umunna", dueDate: new Date("2026-07-15T00:00:00.000Z"), completed: true },
      { userId, title: "Book traditional engagement venue", dueDate: new Date("2026-08-01T00:00:00.000Z"), completed: true },
      { userId, title: "Order aso-ebi fabric for both families", dueDate: new Date("2026-08-20T00:00:00.000Z"), completed: false },
      { userId, title: "Book caterer and confirm menu tasting", dueDate: new Date("2026-09-10T00:00:00.000Z"), completed: false },
      { userId, title: "Print and share invitation cards", dueDate: new Date("2026-09-30T00:00:00.000Z"), completed: false },
      { userId, title: "Confirm MC, DJ and live band", dueDate: new Date("2026-10-10T00:00:00.000Z"), completed: false },
      { userId, title: "Order souvenirs for guests", dueDate: new Date("2026-10-25T00:00:00.000Z"), completed: false },
      { userId, title: "Final venue walkthrough and seating plan", dueDate: new Date("2026-11-10T00:00:00.000Z"), completed: false },
      { userId, title: "Collect wedding rings", dueDate: new Date("2026-11-15T00:00:00.000Z"), completed: false },
    ],
  });

  // Wishlist with one already-claimed item.
  const wishPhotos = [
    await photo("seed-ada-wish-1.png", null, [55, 65, 81], [17, 24, 39]),
    await photo("seed-ada-wish-2.png", null, [153, 27, 27], [69, 10, 10]),
    await photo("seed-ada-wish-3.png", null, [30, 64, 175], [23, 37, 84]),
  ];
  await prisma.wishlistItem.createMany({
    data: [
      { userId, name: "KitchenAid Stand Mixer", priceNaira: 850000, photoId: wishPhotos[0].id },
      { userId, name: "10kVA Generator", priceNaira: 1250000, photoId: wishPhotos[1].id },
      { userId, name: "Samsung 55\" Smart TV", priceNaira: 950000, photoId: wishPhotos[2].id, claimedByName: "Chinwe Eze", claimedAt: new Date("2026-07-01T12:00:00.000Z") },
      { userId, name: "Le Creuset Cookware Set", priceNaira: 680000 },
      { userId, name: "Honeymoon Contribution (Zanzibar)", priceNaira: 2000000 },
    ],
  });

  // Wedding party with photos.
  const partyDefs: Array<[string, string, Rgb, Rgb]> = [
    ["Chinwe Eze", "CHIEF_BRIDESMAID", [190, 24, 93], [131, 24, 67]],
    ["Somto Anyanwu", "BEST_MAN", [30, 58, 138], [23, 37, 84]],
    ["Adanna Chukwu", "BRIDESMAID", [219, 39, 119], [157, 23, 77]],
    ["Oluchi Mbah", "BRIDESMAID", [236, 72, 153], [190, 24, 93]],
    ["Ikenna Obi", "GROOMSMAN", [37, 99, 235], [30, 58, 138]],
    ["Kamsi Nwosu", "LITTLE_BRIDE", [251, 191, 36], [180, 83, 9]],
    ["Chidera Okafor", "PAGE_BOY", [16, 185, 129], [6, 95, 70]],
  ];
  for (const [i, [name, role, top, bottom]] of partyDefs.entries()) {
    const p = await photo(`seed-ada-party-${i + 1}.png`, null, top, bottom, undefined, [400, 400]);
    await prisma.weddingPartyMember.create({
      data: { userId, name, role, photoId: p.id },
    });
  }

  // Digital invitations for the two headline events.
  const events = await prisma.event.findMany({ where: { userId } });
  const trad = events.find((e) => e.type === "TRADITIONAL");
  const reception = events.find((e) => e.type === "RECEPTION");
  await prisma.invitation.createMany({
    data: [
      trad && {
        userId,
        eventId: trad.id,
        headline: "You are warmly invited to our Igba Nkwu",
        message:
          "The Okonkwo and Nwosu families request the honour of your presence " +
          "as Adaeze and Emeka take the first steps into forever. Come in your " +
          "finest coral and gold.",
      },
      reception && {
        userId,
        eventId: reception.id,
        headline: "Dance with us at our reception",
        message:
          "Owambe! Join Adaeze & Emeka at the Golden Royale Hotel — live band, " +
          "jollof and joy. Aso-ebi: coral and gold.",
      },
    ].filter((x): x is NonNullable<typeof x> => Boolean(x)),
  });

  return { gallery: gallery.length };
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
  // Also purge throwaway e2e sign-up users (email like `e2e-<ts>@demo.ng`) so
  // repeated test runs don't accumulate in the demo database.
  await prisma.user.deleteMany({
    where: {
      OR: [
        { email: { in: DEMO_USERS.map((u) => u.email) } },
        { email: { startsWith: "e2e-" } },
      ],
    },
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
  await seedAdaezePhase2(ids[0]);
  await seedFunmilayo(ids[1]);

  const counts = {
    users: await prisma.user.count(),
    guests: await prisma.guest.count(),
    events: await prisma.event.count(),
    vendors: await prisma.vendor.count(),
    asoEbiGroups: await prisma.asoEbiGroup.count(),
    cashGifts: await prisma.cashGift.count(),
    checklistTasks: await prisma.checklistTask.count(),
    profiles: await prisma.weddingProfile.count(),
    invitations: await prisma.invitation.count(),
    wishlistItems: await prisma.wishlistItem.count(),
    photos: await prisma.photo.count(),
    partyMembers: await prisma.weddingPartyMember.count(),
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
