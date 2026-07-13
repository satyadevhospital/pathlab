import React, { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '@/navigation/types';
import { LoadingView, EmptyView } from '@/components/LoadingView';
import { ReportCard } from '@/components/ReportCard';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/constants/colors';
import { Patient, Report } from '@/api/types';
import { getPatient } from '@/api/patients';
import { listReportsForPatient, deleteReport } from '@/api/reports';
import { extractErrorMessage } from '@/api/client';

type Props = NativeStackScreenProps<AdminStackParamList, 'PatientDetail'>;

export function PatientDetailScreen({ route, navigation }: Props) {
  const { patientId } = route.params;
  const [patient, setPatient] = useState<Patient | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [patientData, reportData] = await Promise.all([
        getPatient(patientId),
        listReportsForPatient(patientId),
      ]);
      setPatient(patientData);
      setReports(reportData);
    } catch (err) {
      Alert.alert('Could not load patient', extractErrorMessage(err));
    }
  }, [patientId]);

  useFocusEffect(
    useCallback(() => {
      load().finally(() => setLoading(false));
    }, [load])
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const handleOpenReportMenu = (report: Report) => {
    Alert.alert(report.title || report.category.name, 'What would you like to do?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete report',
        style: 'destructive',
        onPress: () => {
          Alert.alert('Delete report?', 'This cannot be undone.', [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Delete',
              style: 'destructive',
              onPress: async () => {
                try {
                  await deleteReport(report.id);
                  setReports((prev) => prev.filter((r) => r.id !== report.id));
                } catch (err) {
                  Alert.alert('Could not delete report', extractErrorMessage(err));
                }
              },
            },
          ]);
        },
      },
    ]);
    // TODO: replace this Alert-based menu with a proper edit screen for
    // title/doctorName/reportDate/category once product confirms the desired fields.
  };

  if (loading || !patient) return <LoadingView label="Loading patient..." />;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={reports}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      ListHeaderComponent={
        <View style={styles.profile}>
          <Text style={styles.name}>{patient.name}</Text>
          <Text style={styles.detail}>{patient.mobileNumber}</Text>
          {patient.age || patient.gender ? (
            <Text style={styles.detail}>
              {patient.age ? `${patient.age} yrs` : ''} {patient.gender ? `· ${patient.gender}` : ''}
            </Text>
          ) : null}
          {patient.address ? <Text style={styles.detail}>{patient.address}</Text> : null}

          <View style={{ height: 16 }} />
          <PrimaryButton
            title="Upload report"
            onPress={() => navigation.navigate('UploadReport', { patientId })}
          />

          <Text style={styles.sectionTitle}>Report history</Text>
        </View>
      }
      ListEmptyComponent={<EmptyView label="No reports uploaded yet" />}
      renderItem={({ item }) => (
        <View style={{ paddingHorizontal: 16 }}>
          <ReportCard report={item} onPress={() => handleOpenReportMenu(item)} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingBottom: 40 },
  profile: {
    padding: 16,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    marginBottom: 12,
  },
  name: { fontSize: 20, fontWeight: '700', color: colors.text },
  detail: { fontSize: 14, color: colors.textMuted, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: colors.text, marginTop: 20 },
});
