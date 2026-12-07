import { evaluate } from "@mdx-js/mdx";
import Link from "next/link";
import * as runtime from "react/jsx-runtime";
import { isVisibleSport, slugify } from "./content";

const textOf = (node: React.ReactNode): string =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : Array.isArray(node)
      ? node.map(textOf).join("")
      : "";

/** Headings get stable ids (matching `extractHeadings`) so the TOC can link to them. Internal links use next/link. */
type WithChildren = { children?: React.ReactNode };

const components = {
  h2: ({ children }: WithChildren) => <h2 id={slugify(textOf(children))}>{children}</h2>,
  h3: ({ children }: WithChildren) => <h3 id={slugify(textOf(children))}>{children}</h3>,
  a: ({ href = "", children }: React.ComponentProps<"a">) =>
    // A link to a draft sport would 404 for visitors: print its text instead.
    href.startsWith("/sports/") && !isVisibleSport(href.slice(8).split(/[#?]/)[0]!) ? (
      <>{children}</>
    ) : href.startsWith("/") ? (
      <Link href={href}>{children}</Link>
    ) : (
      <a href={href} rel="noopener" target="_blank">
        {children}
      </a>
    ),
};

/** Compiles trusted, repo-owned MDX at build time (pages are statically generated). */
export async function Mdx({ source }: { source: string }) {
  const { default: Content } = await evaluate(source, { ...runtime, baseUrl: import.meta.url });
  return <Content components={components} />;
}
