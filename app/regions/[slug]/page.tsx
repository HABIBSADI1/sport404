import { FacetPage, facetMetadata, facetParams } from "@/components/sport/facet-page";

export const dynamicParams = false;
export const generateStaticParams = () => facetParams("region").map((slug) => ({ slug }));

export async function generateMetadata({ params }: PageProps<"/regions/[slug]">) {
  return facetMetadata("region", (await params).slug);
}

export default async function RegionPage({ params }: PageProps<"/regions/[slug]">) {
  return <FacetPage facetKey="region" id={(await params).slug} />;
}
