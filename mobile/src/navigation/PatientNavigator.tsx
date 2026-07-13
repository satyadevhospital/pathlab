import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { PatientStackParamList, PatientTabParamList } from './types';
import { ReportCategoriesScreen } from '@/screens/patient/ReportCategoriesScreen';
import { ProfileScreen } from '@/screens/patient/ProfileScreen';
import { ReportListScreen } from '@/screens/patient/ReportListScreen';
import { ReportDetailScreen } from '@/screens/patient/ReportDetailScreen';
import { colors } from '@/constants/colors';

const Tab = createBottomTabNavigator<PatientTabParamList>();
const Stack = createNativeStackNavigator<PatientStackParamList>();

function PatientTabs() {
  return (
    <Tab.Navigator screenOptions={{ tabBarActiveTintColor: colors.primary }}>
      <Tab.Screen name="Reports" component={ReportCategoriesScreen} options={{ title: 'My Reports' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export function PatientNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="PatientTabs" component={PatientTabs} options={{ headerShown: false }} />
      <Stack.Screen
        name="ReportList"
        component={ReportListScreen}
        options={({ route }) => ({ title: route.params.categoryName })}
      />
      <Stack.Screen
        name="ReportDetail"
        component={ReportDetailScreen}
        options={{ title: 'Report', headerStyle: { backgroundColor: '#000' }, headerTintColor: '#fff' }}
      />
    </Stack.Navigator>
  );
}
