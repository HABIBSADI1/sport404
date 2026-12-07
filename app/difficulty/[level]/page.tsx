import { FacetPage, facetMetadata, facetParams } from "@/components/sport/facet-page";

export const dynamicParams = false;
export const generateStaticParams = () => facetParams("difficulty").map((level) => ({ level }));

export async function generateMetadata({ params }: PageProps<"/difficulty/[level]">) {
  return facetMetadata("difficulty", (await params).level);
}

export default async function DifficultyPage({ params }: PageProps<"/difficulty/[level]">) {
  return <FacetPage facetKey="difficulty" id={(await params).level} />;
}
