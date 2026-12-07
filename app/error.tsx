"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error); // hook an error tracker (e.g. Sentry) in here
  }, [error]);

  return (
    <Container className="py-24">
      <div className="mx-auto max-w-xl text-center">
        <p className="font-display text-8xl font-semibold text-primary">500</p>
        <h1 className="mt-4 text-3xl font-semibold">Something went wrong on our side</h1>
        <p className="mt-4 text-muted-foreground">
          The error has been logged. Try again, or head back to the home page.
          {error.digest && <span className="mt-2 block text-xs">Reference: {error.digest}</span>}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Button onClick={reset}>Try again</Button>
          <Button asChild variant="outline">
            <Link href="/">Home</Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}
