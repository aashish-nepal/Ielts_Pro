"use client";

import type { ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function ModuleSwitcher({
  defaultModule,
  academic,
  general,
}: {
  defaultModule: "ACADEMIC" | "GENERAL_TRAINING";
  academic: ReactNode;
  general: ReactNode;
}) {
  return (
    <Tabs defaultValue={defaultModule}>
      <TabsList className="h-11 w-full max-w-sm gap-1 bg-muted p-1 sm:max-w-md">
        <TabsTrigger
          value="ACADEMIC"
          className="h-full flex-1 cursor-pointer text-sm font-medium data-active:bg-primary data-active:font-semibold data-active:text-primary-foreground data-active:shadow-md data-active:hover:text-primary-foreground data-[state=inactive]:hover:bg-background/70 data-[state=inactive]:hover:text-foreground/60"
        >
          Academic
        </TabsTrigger>
        <TabsTrigger
          value="GENERAL_TRAINING"
          className="h-full flex-1 cursor-pointer text-sm font-medium data-active:bg-primary data-active:font-semibold data-active:text-primary-foreground data-active:shadow-md data-active:hover:text-primary-foreground data-[state=inactive]:hover:bg-background/70 data-[state=inactive]:hover:text-foreground/60"
        >
          General Training
        </TabsTrigger>
      </TabsList>
      <TabsContent value="ACADEMIC" className="mt-8">
        {academic}
      </TabsContent>
      <TabsContent value="GENERAL_TRAINING" className="mt-8">
        {general}
      </TabsContent>
    </Tabs>
  );
}
