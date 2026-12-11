export type RequestStatus = "PENDING" | "APPROVED" | "REJECTED";
export type PublishStatus = "DRAFT" | "PUBLISHED";

export interface MemberCardRequest {
  id: string;
  fullName: string;
  birthPlace: string;
  birthDate: string; // YYYY-MM-DD
  phone: string;
  address: string;
  status: RequestStatus;
  cardNumber?: string;
  rejectReason?: string;
  submittedAt: string; // YYYY-MM-DD
}

export interface WorshipSchedule {
  id: string;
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
  fileSizeKb: number;
}

export interface Devotional {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  verse: string;
  content: string;
  status: PublishStatus;
}
