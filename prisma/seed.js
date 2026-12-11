import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL must be set to run the seed.");
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString })
});

async function main() {
  await prisma.book.deleteMany();
  await prisma.author.deleteMany();

  const bat = await prisma.author.create({ data: { name: "Бат" } });
  const saraa = await prisma.author.create({ data: { name: "Сараа" } });
  const bold = await prisma.author.create({ data: { name: "Болд" } });

  await prisma.book.createMany({
    data: [
      { title: "Node.js Testing", price: 58000, authorId: bat.id },
      { title: "REST API Design", price: 39000, authorId: saraa.id, isAvailable: false },
      { title: "SQL Joins", price: 27000, authorId: saraa.id },
      { title: "Express Security", price: 66000, authorId: bold.id },
      { title: "Prisma Relations", price: 48000, authorId: bold.id },
      { title: "Node Streams", price: 72000, authorId: bold.id, isAvailable: false }
    ]
  });

  console.log("Seeded 3 authors and 6 books.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
