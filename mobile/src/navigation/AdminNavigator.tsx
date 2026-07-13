import React from 'react';
import { Pressable, Text } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdminStackParamList } from './types';
import { PatientListScreen } from '@/screens/admin/PatientListScreen';
import { CreatePatientScreen } from '@/screens/admin/CreatePatientScreen';
import { PatientDetailScreen } from '@/screens/admin/PatientDetailScreen';
import { UploadReportScreen } from '@/screens/admin/UploadReportScreen';
import { useAuth } from '@/context/AuthContext';
import { colors } from '@/constants/colors';

const Stack = createNativeStackNavigator<AdminStackParamList>();

function LogoutButton() {
  const { logout } = useAuth();
  return (
    <Pressable onPress={logout} hitSlop={10}>
      <Text style={{ color: colors.primary, fontWeight: '600' }}>Log out</Text>
    </Pressable>
  );
}

export function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerRight: () => <LogoutButton /> }}>
      <Stack.Screen name="PatientList" component={PatientListScreen} options={{ title: 'Patients' }} />
      <Stack.Screen name="CreatePatient" component={CreatePatientScreen} options={{ title: 'New Patient' }} />
      <Stack.Screen name="PatientDetail" component={PatientDetailScreen} options={{ title: 'Patient' }} />
      <Stack.Screen name="UploadReport" component={UploadReportScreen} options={{ title: 'Upload Report' }} />
    </Stack.Navigator>
  );
}
