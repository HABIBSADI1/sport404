"use client";

import { useState } from "react";
import Link from "next/link";
import { MenuIcon, SearchIcon } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { NavLinks } from "./nav-links";

export function MobileNav() {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label={t("Open menu")}>
          <MenuIcon aria-hidden />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetTitle className="font-display text-lg">{t("Menu")}</SheetTitle>
        <SheetDescription className="sr-only">Site navigation</SheetDescription>
        <nav aria-label="Mobile">
          <NavLinks
            className="-mx-3 flex flex-col gap-1 [&_a]:block [&_a]:text-base"
            onNavigate={() => setOpen(false)}
          />
        </nav>
        <Link
          href="/search"
          onClick={() => setOpen(false)}
          className="mt-2 flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm text-muted-foreground"
        >
          <SearchIcon className="size-4" aria-hidden /> {t("Search sports")}
        </Link>
      </SheetContent>
    </Sheet>
  );
}
