import { apiClient } from './client';
import { Patient, Gender } from './types';

export async function searchPatients(search?: string) {
  const { data } = await apiClient.get<{ patients: Patient[] }>('/admin/patients', {
    params: search ? { search } : undefined,
  });
  return data.patients;
}

export async function getPatient(id: string) {
  const { data } = await apiClient.get<{ patient: Patient }>(`/admin/patients/${id}`);
  return data.patient;
}

export interface CreatePatientInput {
  mobileNumber: string;
  name: string;
  age?: number;
  gender?: Gender;
  address?: string;
  notes?: string;
}

export async function createPatient(input: CreatePatientInput) {
  const { data } = await apiClient.post<{ patient: Patient }>('/admin/patients', input);
  return data.patient;
}

export async function updatePatient(id: string, input: Partial<Omit<CreatePatientInput, 'mobileNumber'>>) {
  const { data } = await apiClient.patch<{ patient: Patient }>(`/admin/patients/${id}`, input);
  return data.patient;
}
