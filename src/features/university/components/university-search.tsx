"use client";

import { useMemo, useState, useTransition } from "react";
import { AlertTriangle, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { searchUniversities } from "@/server/actions/university";

type UniversityRow = {
  id: string;
  name: string;
  country: string;
  program: string;
  overallRequirement: number;
  listeningMinimum: number | null;
  readingMinimum: number | null;
  writingMinimum: number | null;
  speakingMinimum: number | null;
  source: string | null;
};

export function UniversitySearch({
  initialResults,
  countries,
}: {
  initialResults: UniversityRow[];
  countries: string[];
}) {
  const [query, setQuery] = useState("");
  const [country, setCountry] = useState("all");
  const [results, setResults] = useState(initialResults);
  const [, startTransition] = useTransition();

  const filtered = useMemo(() => {
    return results.filter((r) => {
      const matchesQuery =
        !query ||
        r.name.toLowerCase().includes(query.toLowerCase()) ||
        r.program.toLowerCase().includes(query.toLowerCase());
      const matchesCountry = country === "all" || r.country === country;
      return matchesQuery && matchesCountry;
    });
  }, [results, query, country]);

  function refresh(nextQuery: string, nextCountry: string) {
    startTransition(async () => {
      const rows = await searchUniversities(nextQuery, nextCountry);
      setResults(rows);
    });
  }

  return (
    <div>
      <div className="flex items-start gap-3 rounded-lg border border-amber-500/30 bg-amber-500/10 p-4 text-sm">
        <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-600" />
        <p>
          <strong>Sample data for demonstration.</strong> These entries illustrate how the tool
          works and are not verified current admissions requirements. Always confirm minimum
          IELTS scores directly with the institution before applying.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              refresh(e.target.value, country);
            }}
            placeholder="Search by university or program…"
            className="pl-9"
          />
        </div>
        <Select
          value={country}
          onValueChange={(v) => {
            setCountry(v);
            refresh(query, v);
          }}
        >
          <SelectTrigger className="w-full sm:w-56">
            <SelectValue placeholder="All countries" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All countries</SelectItem>
            {countries.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {filtered.length === 0 && (
          <p className="text-sm text-muted-foreground">No matching programs found.</p>
        )}
        {filtered.map((u) => (
          <Card key={u.id}>
            <CardContent>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{u.name}</p>
                  <p className="text-sm text-muted-foreground">{u.program}</p>
                </div>
                <Badge variant="secondary">{u.country}</Badge>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-2xl font-semibold text-primary">
                  {u.overallRequirement.toFixed(1)}
                </p>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  <span>L {u.listeningMinimum?.toFixed(1) ?? "—"}</span>
                  <span>R {u.readingMinimum?.toFixed(1) ?? "—"}</span>
                  <span>W {u.writingMinimum?.toFixed(1) ?? "—"}</span>
                  <span>S {u.speakingMinimum?.toFixed(1) ?? "—"}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
