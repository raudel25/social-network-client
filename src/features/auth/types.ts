import type { Profile } from "@/features/profiles/types";

export interface Session {
  token: string;
  username: string;
  profile: Profile;
}

export interface Credentials {
  // A username or an email
  username: string;
  password: string;
}

export interface Registration {
  name: string;
  username: string;
  email: string;
  password: string;
}
