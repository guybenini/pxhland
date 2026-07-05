export type TransactionStatus =
  | 'Pending'
  | 'Processing'
  | 'Completed'
  | 'Failed'
  | 'Cancelled';

export interface Contact {
  title: string;
  value: string;
}

export interface PageData {
  id: string;
  slug: string;
  logo: string;
  logoDark: string;
  title: string;
  progress: number;
  transactionDetails: string;
  status: TransactionStatus;
  description: string;
  contacts: Contact[];
  footerText: string;
  showSocialProof?: boolean;
  createdAt: any;
  updatedAt: any;
  views?: number;
  lastViewed?: any;
  password?: string;
  expiresAt?: any;
  scheduledStatus?: { status: TransactionStatus; at: any };
  scheduledProgress?: { progress: number; at: any };
}

export interface PageFormData {
  logo: string;
  logoDark: string;
  title: string;
  progress: number;
  transactionDetails: string;
  status: TransactionStatus;
  description: string;
  contacts: Contact[];
  footerText: string;
  showSocialProof?: boolean;
}

export type SortField = 'title' | 'status' | 'progress' | 'createdAt';
export type SortOrder = 'asc' | 'desc';
