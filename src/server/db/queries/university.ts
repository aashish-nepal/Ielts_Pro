import { prisma } from "@/server/db/client";

export async function searchUniversities(query: string, country: string) {
  return prisma.university.findMany({
    where: {
      ...(query
        ? { OR: [{ name: { contains: query, mode: "insensitive" } }, { program: { contains: query, mode: "insensitive" } }] }
        : {}),
      ...(country && country !== "all" ? { country } : {}),
    },
    orderBy: { name: "asc" },
    take: 50,
  });
}

export async function getUniversityCountries() {
  const rows = await prisma.university.findMany({
    distinct: ["country"],
    select: { country: true },
    orderBy: { country: "asc" },
  });
  return rows.map((r) => r.country);
}
