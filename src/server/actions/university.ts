"use server";

import { searchUniversities as searchUniversitiesQuery } from "@/server/db/queries/university";

export async function searchUniversities(query: string, country: string) {
  return searchUniversitiesQuery(query, country);
}
