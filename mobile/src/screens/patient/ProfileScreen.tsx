import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { LoadingView } from '@/components/LoadingView';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/constants/colors';
import { PatientProfile } from '@/api/types';
import { fetchPatientProfile } from '@/api/auth';
import { extractErrorMessage } from '@/api/client';
import { useAuth } from '@/context/AuthContext';

export function ProfileScreen() {
  const { patient: cachedPatient, logout } = useAuth();
  const [patient, setPatient] = useState<PatientProfile | null>(cachedPatient);
  const [loading, setLoading] = useState(!cachedPatient);

  useEffect(() => {
    fetchPatientProfile()
      .then(setPatient)
      .catch((err) => Alert.alert('Could not load profile', extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading || !patient) return <LoadingView label="Loading profile..." />;

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Field label="Name" value={patient.name} />
        <Field label="Mobile number" value={patient.mobileNumber} />
        {patient.age ? <Field label="Age" value={String(patient.age)} /> : null}
        {patient.gender ? <Field label="Gender" value={patient.gender} /> : null}
        {patient.address ? <Field label="Address" value={patient.address} /> : null}
      </View>
      <Text style={styles.note}>
        Profile details are managed by the hospital. Contact reception to update them.
      </Text>
      <View style={{ flex: 1 }} />
      <PrimaryButton title="Log out" variant="outline" onPress={logout} />
    </View>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <Text style={styles.fieldValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 16 },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
  },
  field: { marginBottom: 14 },
  fieldLabel: { fontSize: 12, color: colors.textMuted, fontWeight: '600' },
  fieldValue: { fontSize: 16, color: colors.text, marginTop: 2 },
  note: { fontSize: 12, color: colors.textMuted, marginTop: 12 },
});
