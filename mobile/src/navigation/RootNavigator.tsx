import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthNavigator } from './AuthNavigator';
import { AdminNavigator } from './AdminNavigator';
import { PatientNavigator } from './PatientNavigator';
import { useAuth } from '@/context/AuthContext';
import { LoadingView } from '@/components/LoadingView';

export function RootNavigator() {
  const { isLoading, role } = useAuth();

  if (isLoading) return <LoadingView label="Starting up..." />;

  return (
    <NavigationContainer>
      {role === 'admin' ? <AdminNavigator /> : role === 'patient' ? <PatientNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
