import Link from "next/link";
import { SearchIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./logo";
import { NavLinks } from "./nav-links";
import { MobileNav } from "./mobile-nav";
import { ThemeToggle } from "./theme-toggle";
import { DevLangToggle } from "./dev-lang-toggle";
import { isFa } from "@/lib/i18n";

export function Header() {
  return (
    <header className="sticky top-0 z-40 h-(--header-h) border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-full max-w-screen-2xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-10">
        <Logo />
        <nav aria-label="Main" className="hidden md:block">
          <NavLinks className="flex items-center gap-1" />
        </nav>
        <div className="flex shrink-0 items-center sm:gap-1 [&_[data-slot=button]]:size-9 sm:[&_[data-slot=button]]:size-10">
          <Button asChild variant="ghost" size="icon">
            <Link href="/search" aria-label="Search">
              <SearchIcon aria-hidden />
            </Link>
          </Button>
          {process.env.NODE_ENV === "development" && <DevLangToggle fa={isFa()} />}
          <ThemeToggle />
          <MobileNav />
        </div>
      </div>
    </header>
  );
}
