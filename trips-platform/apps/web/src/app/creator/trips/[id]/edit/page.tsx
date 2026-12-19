import { TripEditSection } from "@/components/trip";

export default async function EditTripPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TripEditSection tripId={id} />;
}
