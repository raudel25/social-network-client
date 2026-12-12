import type { RichText } from "@/lib/richText";

export interface Profile {
  id: number;
  name: string;
  username: string;
  profilePhotoId: number | null;
  bannerPhotoId: number | null;
  richText: RichText | null;
  // Whether the viewer follows this profile
  follow: boolean;
}

export interface ProfileUpdate {
  name: string;
  profilePhotoId: number | null;
  bannerPhotoId: number | null;
  richText: RichText | null;
}
