export type AuthStackParamList = {
  RoleSelect: undefined;
  AdminLogin: undefined;
  PatientLogin: undefined;
  PatientOtp: { mobileNumber: string };
};

export type AdminStackParamList = {
  PatientList: undefined;
  CreatePatient: undefined;
  PatientDetail: { patientId: string };
  UploadReport: { patientId: string };
};

export type PatientTabParamList = {
  Reports: undefined;
  Profile: undefined;
};

export type PatientStackParamList = {
  PatientTabs: undefined;
  ReportList: { categoryId: string; categoryName: string };
  ReportDetail: { reportId: string };
};
