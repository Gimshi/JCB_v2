export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED";
export type PublishStatus = "DRAFT" | "PUBLISHED";

export type WorshipCategory =
  | "Ibadah Raya"
  | "Youth & Pemuda"
  | "Anak & Keluarga"
  | "Doa & Puasa";

export interface MemberCardRequest {
  id: string;
  fullName: string;
  birthDate: string; // YYYY-MM-DD
  waNumber: string; // format ternormalisasi: 628...
  residence: string;
  status: RequestStatus;
  cardNumber?: string | null;
  cardToken?: string | null;
  cardUrl?: string | null;
  rejectReason?: string | null;
  approvedAt?: string | null;
  submittedAt: string; // YYYY-MM-DD
}

export interface WorshipSchedule {
  id: string;
  title?: string;
  category?: WorshipCategory;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  location: string;
  speaker: string;
}

export interface Bulletin {
  id: string;
  title: string;
  publishedAt: string; // YYYY-MM-DD
  fileName: string;
  fileSize?: number;
  fileSizeKb: number;
  mimeType?: string;
  fileUrl?: string;
  summary?: string | null;
}

export interface Devotional {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  verse: string;
  content: string;
  status: PublishStatus;
}
