import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react';
import { setUnauthorizedHandler } from '@/api/client';
import { saveSession, clearSession, getStoredToken, getStoredRole, Role } from '@/utils/tokenStorage';
import { AdminProfile, PatientProfile } from '@/api/types';

interface AuthState {
  isLoading: boolean;
  role: Role | null;
  admin: AdminProfile | null;
  patient: PatientProfile | null;
  loginAsAdmin: (token: string, admin: AdminProfile) => Promise<void>;
  loginAsPatient: (token: string, patient: PatientProfile) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [isLoading, setIsLoading] = useState(true);
  const [role, setRole] = useState<Role | null>(null);
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [patient, setPatient] = useState<PatientProfile | null>(null);

  const logout = useCallback(async () => {
    await clearSession();
    setRole(null);
    setAdmin(null);
    setPatient(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      setRole(null);
      setAdmin(null);
      setPatient(null);
    });
  }, []);

  useEffect(() => {
    (async () => {
      const [token, storedRole] = await Promise.all([getStoredToken(), getStoredRole()]);
      // NOTE: we only restore *which role* was logged in; profile data is re-fetched
      // by the relevant screen on mount (see PatientProfile flow) rather than cached here.
      if (token && storedRole) setRole(storedRole);
      setIsLoading(false);
    })();
  }, []);

  const loginAsAdmin = useCallback(async (token: string, adminProfile: AdminProfile) => {
    await saveSession(token, 'admin');
    setRole('admin');
    setAdmin(adminProfile);
  }, []);

  const loginAsPatient = useCallback(async (token: string, patientProfile: PatientProfile) => {
    await saveSession(token, 'patient');
    setRole('patient');
    setPatient(patientProfile);
  }, []);

  const value = useMemo(
    () => ({ isLoading, role, admin, patient, loginAsAdmin, loginAsPatient, logout }),
    [isLoading, role, admin, patient, loginAsAdmin, loginAsPatient, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
