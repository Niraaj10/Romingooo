import { apiRequest } from "@/lib/api/client";

interface PresignResponse {
  provider: "cloudinary";
  uploadUrl: string;
  fields: {
    api_key: string;
    timestamp: number;
    signature: string;
    folder: string;
    public_id: string;
  };
  expectedBaseUrl: string;
}

export async function uploadToCloudinary(file: File): Promise<string> {
  // 1. Get short-lived signed upload params from your backend
  const fallbackType = file.name.toLowerCase().endsWith(".png")
  ? "image/png"
  : file.name.toLowerCase().endsWith(".webp")
  ? "image/webp"
  : file.name.toLowerCase().endsWith(".avif")
  ? "image/avif"
  : "image/jpeg";

const contentType = file.type || fallbackType;

const presign = await apiRequest<PresignResponse>("/media/presign", {
  method: "POST",
  body: {
    contentType,
    sizeBytes: file.size,
  },
});

  // 2. Upload the raw file directly to Cloudinary using the exact signed fields
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", presign.fields.api_key);
  formData.append("timestamp", String(presign.fields.timestamp));
  formData.append("signature", presign.fields.signature);
  formData.append("folder", presign.fields.folder);
  formData.append("public_id", presign.fields.public_id);

  const res = await fetch(presign.uploadUrl, {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.error?.message || "Cloudinary image upload failed.");
  }

  const data = (await res.json()) as { secure_url: string };
  return data.secure_url;
}
