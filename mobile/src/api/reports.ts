import { Platform } from 'react-native';
import { apiClient } from './client';
import { Report, ReportGroup } from './types';

export interface PickedImage {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
}

export interface CreateReportInput {
  categoryId: string;
  title?: string;
  doctorName?: string;
  reportDate?: string; // ISO date
  images: PickedImage[];
}

// --- Admin -----------------------------------------------------------------

export async function listReportsForPatient(patientId: string) {
  const { data } = await apiClient.get<{ reports: Report[] }>(`/admin/patients/${patientId}/reports`);
  return data.reports;
}

export async function uploadReport(patientId: string, input: CreateReportInput) {
  const form = new FormData();
  form.append('categoryId', input.categoryId);
  if (input.title) form.append('title', input.title);
  if (input.doctorName) form.append('doctorName', input.doctorName);
  if (input.reportDate) form.append('reportDate', input.reportDate);

  for (const [index, image] of input.images.entries()) {
    const name = image.fileName || `report-${index}.jpg`;
    if (Platform.OS === 'web') {
      // Web FormData needs a real Blob/File - image.uri is a blob: URL from the file
      // input picker, not a path we can hand to the server as-is.
      const blob = await fetch(image.uri).then((r) => r.blob());
      form.append('images', blob, name);
    } else {
      // React Native's FormData expects this { uri, name, type } shape, not a Blob.
      form.append('images', {
        uri: image.uri,
        name,
        type: image.mimeType || 'image/jpeg',
      } as unknown as Blob);
    }
  }

  // On web, axios/the browser must generate the multipart boundary itself - setting
  // Content-Type manually here would produce a boundary-less header the server can't
  // parse. Native needs it set explicitly for the { uri, name, type } FormData shape.
  const { data } = await apiClient.post<{ report: Report }>(
    `/admin/patients/${patientId}/reports`,
    form,
    Platform.OS === 'web' ? undefined : { headers: { 'Content-Type': 'multipart/form-data' } }
  );
  return data.report;
}

export async function updateReport(reportId: string, input: Partial<Pick<CreateReportInput, 'title' | 'doctorName' | 'reportDate' | 'categoryId'>>) {
  const { data } = await apiClient.patch<{ report: Report }>(`/admin/reports/${reportId}`, input);
  return data.report;
}

export async function deleteReport(reportId: string) {
  await apiClient.delete(`/admin/reports/${reportId}`);
}

// --- Patient -----------------------------------------------------------------

export async function fetchOwnReportGroups() {
  const { data } = await apiClient.get<{ groups: ReportGroup[] }>('/patient/reports');
  return data.groups;
}

export async function fetchOwnReport(reportId: string) {
  const { data } = await apiClient.get<{ report: Report }>(`/patient/reports/${reportId}`);
  return data.report;
}
