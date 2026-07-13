import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AuthStackParamList } from './types';
import { RoleSelectScreen } from '@/screens/auth/RoleSelectScreen';
import { AdminLoginScreen } from '@/screens/auth/AdminLoginScreen';
import { PatientLoginScreen } from '@/screens/auth/PatientLoginScreen';
import { PatientOtpScreen } from '@/screens/auth/PatientOtpScreen';

const Stack = createNativeStackNavigator<AuthStackParamList>();

export function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="RoleSelect" component={RoleSelectScreen} />
      <Stack.Screen name="AdminLogin" component={AdminLoginScreen} options={{ headerShown: true, title: 'Staff Login' }} />
      <Stack.Screen name="PatientLogin" component={PatientLoginScreen} options={{ headerShown: true, title: 'Patient Login' }} />
      <Stack.Screen name="PatientOtp" component={PatientOtpScreen} options={{ headerShown: true, title: 'Verify OTP' }} />
    </Stack.Navigator>
  );
}
