import { API_URL, http } from "./http";

// Accepted by the API, which checks the content and not the name.
export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
export const MAX_PHOTO_SIZE = 5 * 1024 * 1024;

// Photos are public: the URL carries no token, which would end up in logs.
export function photoUrl(id: number | null | undefined): string | undefined {
  return id ? `${API_URL}/photo/${id}` : undefined;
}

// Checked before uploading, so the user does not wait for a rejection.
export function validatePhoto(file: File): string | null {
  if (!PHOTO_TYPES.includes(file.type)) return "The photo must be a JPEG, PNG, GIF or WebP";
  if (file.size > MAX_PHOTO_SIZE) return "The photo must be at most 5 MB";
  return null;
}

export function uploadPhoto(file: File): Promise<number> {
  const form = new FormData();
  form.append("file", file);
  return http.post<number>("photo/upload", form);
}
