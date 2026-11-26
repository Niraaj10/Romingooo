export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

export async function fetchTripBySlug(slug: string) {
  const res = await fetch(`${API_URL}/trips/${slug}`, { next: { revalidate: 60 } });
  if (!res.ok) return null;
  return res.json();
}
