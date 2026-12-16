export interface UserSession {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
}

export * from "./church";
