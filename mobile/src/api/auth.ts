import { apiClient } from './client';
import { AdminProfile, PatientProfile } from './types';

export async function adminLogin(username: string, password: string) {
  const { data } = await apiClient.post<{ token: string; admin: AdminProfile }>('/admin/auth/login', {
    username,
    password,
  });
  return data;
}

export async function requestPatientOtp(mobileNumber: string) {
  await apiClient.post('/auth/otp/request', { mobileNumber });
}

export async function verifyPatientOtp(mobileNumber: string, code: string) {
  const { data } = await apiClient.post<{ token: string; user: PatientProfile }>('/auth/otp/verify', {
    mobileNumber,
    code,
  });
  return data;
}

export async function fetchPatientProfile() {
  const { data } = await apiClient.get<{ user: PatientProfile }>('/patient/profile');
  return data.user;
}
