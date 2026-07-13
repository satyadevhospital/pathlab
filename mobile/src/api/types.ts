export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface Category {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  sortOrder: number;
}

export interface Patient {
  id: string;
  mobileNumber: string;
  name: string;
  age?: number | null;
  gender?: Gender | null;
  address?: string | null;
  notes?: string | null;
  createdAt: string;
  _count?: { reports: number };
}

export interface ReportImage {
  id: string;
  imageUrl: string;
  orderIndex: number;
}

export interface Report {
  id: string;
  userId: string;
  title?: string | null;
  doctorName?: string | null;
  reportDate?: string | null;
  createdAt: string;
  category: Category;
  images: ReportImage[];
  uploadedByAdmin: { id: string; name: string };
}

export interface ReportGroup {
  category: Category;
  reports: Report[];
}

export interface AdminProfile {
  id: string;
  username: string;
  name: string;
  role: 'SUPER_ADMIN' | 'STAFF';
}

export interface PatientProfile {
  id: string;
  mobileNumber: string;
  name: string;
  age?: number | null;
  gender?: Gender | null;
  address?: string | null;
}
