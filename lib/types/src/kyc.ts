export type KycDocumentType =
  | "aadhaar"
  | "pan"
  | "passport"
  | "driving_license"
  | "voter_id";

export type KycSubmissionStatus = "pending" | "under_review" | "approved" | "rejected";

export interface KycDocument {
  id: number;
  userId: number;
  documentType: KycDocumentType;
  documentNumber: string;
  frontImageUrl: string;
  backImageUrl: string | null;
  selfieImageUrl: string | null;
  status: KycSubmissionStatus;
  rejectionReason: string | null;
  reviewedAt: string | null;
  createdAt: string;
}

export interface KycLevel {
  level: number;
  name: string;
  dailyWithdrawalLimit: string;
  monthlyWithdrawalLimit: string;
  requiredDocuments: KycDocumentType[];
}
