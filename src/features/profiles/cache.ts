import type { InfiniteData } from "@tanstack/react-query";
import type { Profile } from "./types";

// What the queries under `profileKeys.all` hold: a profile, or pages of them.
export type ProfilesData = Profile | InfiniteData<{ rows: Profile[] | null }>;

export function updateProfiles<T extends ProfilesData>(
  data: T | undefined,
  id: number,
  update: (profile: Profile) => Profile,
): T | undefined {
  if (!data) return data;

  const apply = (profile: Profile) => (profile.id === id ? update(profile) : profile);

  if ("pages" in data) {
    return {
      ...data,
      pages: data.pages.map((page) => ({ ...page, rows: page.rows?.map(apply) ?? page.rows })),
    };
  }
  return apply(data) as T;
}

export const toggleFollow = (profile: Profile): Profile => ({
  ...profile,
  follow: !profile.follow,
});
