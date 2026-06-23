export const KYC_STATUSES = {
  NONE: "none",
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;

export const KYC_LEVELS = {
  UNVERIFIED: 0,
  BASIC: 1,
  INTERMEDIATE: 2,
  ADVANCED: 3,
} as const;

export const KYC_DOCUMENT_TYPES = {
  AADHAAR: "aadhaar",
  PAN: "pan",
  PASSPORT: "passport",
  DRIVING_LICENSE: "driving_license",
  VOTER_ID: "voter_id",
} as const;

export const KYC_SUBMISSION_STATUSES = {
  PENDING: "pending",
  UNDER_REVIEW: "under_review",
  APPROVED: "approved",
  REJECTED: "rejected",
} as const;
