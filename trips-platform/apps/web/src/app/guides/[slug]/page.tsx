import { getSharedGuideBySlug, SharedGuideSection } from "@/components/guides";

export default async function SharedGuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getSharedGuideBySlug(slug);

  return <SharedGuideSection guide={guide} />;
}
