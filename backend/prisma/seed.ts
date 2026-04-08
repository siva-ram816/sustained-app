import "dotenv/config";
import bcrypt from "bcryptjs";
import { prisma } from "../src/lib/prisma";

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@sustained.local";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "Admin@12345";

  const adminHash = await bcrypt.hash(adminPassword, 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: { passwordHash: adminHash, role: "ADMIN", name: "Platform Admin" },
    create: {
      email: adminEmail,
      passwordHash: adminHash,
      role: "ADMIN",
      name: "Platform Admin",
    },
  });

  await prisma.lesson.upsert({
    where: { slug: "renewable-energy-basics" },
    update: {},
    create: {
      title: "Renewable Energy Basics",
      slug: "renewable-energy-basics",
      topic: "Renewable Energy",
      level: "Beginner",
      contentMarkdown:
        "## Why renewables matter\nRenewable energy reduces emissions and improves long-term resilience.\n\n### Key actions\n- Understand local solar and wind potential\n- Reduce unnecessary electricity usage\n- Support community clean energy initiatives",
      quiz: {
        questions: [
          {
            question: "Which source is renewable?",
            options: ["Coal", "Solar", "Diesel"],
            correctIndex: 1,
          },
          {
            question: "Why use renewable energy?",
            options: ["Increase emissions", "Reduce emissions", "Waste electricity"],
            correctIndex: 1,
          },
        ],
      },
    },
  });

  await prisma.lesson.upsert({
    where: { slug: "waste-reduction-in-daily-life" },
    update: {},
    create: {
      title: "Waste Reduction in Daily Life",
      slug: "waste-reduction-in-daily-life",
      topic: "Waste Reduction",
      level: "Beginner",
      contentMarkdown:
        "## Reduce, Reuse, Repair\nSmall daily changes lower landfill pressure and save resources.\n\n### Try this week\n- Carry reusable bottles and bags\n- Segregate waste at home\n- Repair before replacing",
      quiz: {
        questions: [
          {
            question: "Which is best practice?",
            options: ["Single-use plastic daily", "Repair before buying new", "Ignore sorting waste"],
            correctIndex: 1,
          },
        ],
      },
    },
  });

  const projectSeeds = [
    {
      title: "7-Day Home Energy Audit",
      topic: "Renewable Energy",
      descriptionMarkdown: "Track daily energy usage and identify opportunities to reduce consumption.",
      instructionsMarkdown:
        "1. Record appliance usage daily.\n2. Note peak consumption periods.\n3. Implement two energy-saving interventions.\n4. Submit your results.",
    },
    {
      title: "Zero-Waste Week Starter",
      topic: "Waste Reduction",
      descriptionMarkdown: "Minimize household waste for 7 days and document your actions.",
      instructionsMarkdown:
        "1. Categorize waste streams.\n2. Replace disposables with reusable options.\n3. Share before/after waste totals.",
    },
  ];
  for (const p of projectSeeds) {
    const existing = await prisma.project.findFirst({ where: { title: p.title } });
    if (!existing) await prisma.project.create({ data: p });
  }

  const resourceSeeds = [
    {
      title: "UN Sustainable Development Goals",
      url: "https://sdgs.un.org/goals",
      topic: "General",
      description: "Global sustainability goals and educational resources.",
    },
    {
      title: "IEA - Clean Energy Transitions",
      url: "https://www.iea.org/topics/clean-energy-transitions",
      topic: "Renewable Energy",
      description: "Data and guidance for clean energy pathways.",
    },
    {
      title: "US EPA - Reduce, Reuse, Recycle",
      url: "https://www.epa.gov/recycle",
      topic: "Waste Reduction",
      description: "Practical waste reduction guidance and references.",
    },
  ];
  for (const r of resourceSeeds) {
    const existing = await prisma.resource.findFirst({ where: { url: r.url } });
    if (!existing) await prisma.resource.create({ data: r });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    // eslint-disable-next-line no-console
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

