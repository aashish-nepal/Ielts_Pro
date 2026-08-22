import type { Metadata } from "next";
import { searchUniversities, getUniversityCountries } from "@/server/db/queries/university";
import { UniversitySearch } from "@/features/university/components/university-search";

export const metadata: Metadata = {
  title: "IELTS University Requirements",
  description:
    "Search minimum IELTS band requirements by university, program, and country to plan your study-abroad application.",
  alternates: { canonical: "/ielts-university-requirements" },
};

export default async function UniversityRequirementsPage() {
  const [results, countries] = await Promise.all([
    searchUniversities("", "all"),
    getUniversityCountries(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
          IELTS University Requirements
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-lg text-muted-foreground">
          Search minimum IELTS scores by university, program, and country.
        </p>
      </div>

      <div className="mt-10">
        <UniversitySearch initialResults={results} countries={countries} />
      </div>
    </div>
  );
}
