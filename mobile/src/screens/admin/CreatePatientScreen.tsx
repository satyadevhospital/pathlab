import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '@/navigation/types';
import { TextField } from '@/components/TextField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/constants/colors';
import { createPatient } from '@/api/patients';
import { extractErrorMessage } from '@/api/client';

type Props = NativeStackScreenProps<AdminStackParamList, 'CreatePatient'>;

const MOBILE_REGEX = /^[6-9]\d{9}$/;
const GENDERS: Array<'MALE' | 'FEMALE' | 'OTHER'> = ['MALE', 'FEMALE', 'OTHER'];

export function CreatePatientScreen({ navigation }: Props) {
  const [mobileNumber, setMobileNumber] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'MALE' | 'FEMALE' | 'OTHER' | undefined>();
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!MOBILE_REGEX.test(mobileNumber)) {
      Alert.alert('Invalid number', 'Enter a valid 10-digit mobile number');
      return;
    }
    if (!name.trim()) {
      Alert.alert('Missing name', 'Patient name is required');
      return;
    }

    setLoading(true);
    try {
      const patient = await createPatient({
        mobileNumber,
        name: name.trim(),
        age: age ? Number(age) : undefined,
        gender,
        address: address.trim() || undefined,
        notes: notes.trim() || undefined,
      });
      navigation.replace('PatientDetail', { patientId: patient.id });
    } catch (err) {
      Alert.alert('Could not create patient', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <TextField label="Mobile number" value={mobileNumber} onChangeText={setMobileNumber} keyboardType="number-pad" maxLength={10} />
      <TextField label="Full name" value={name} onChangeText={setName} />
      <TextField label="Age" value={age} onChangeText={setAge} keyboardType="number-pad" maxLength={3} />

      <Text style={styles.label}>Gender</Text>
      <View style={styles.genderRow}>
        {GENDERS.map((g) => (
          <PrimaryButton
            key={g}
            title={g.charAt(0) + g.slice(1).toLowerCase()}
            variant={gender === g ? 'primary' : 'outline'}
            onPress={() => setGender(g)}
          />
        ))}
      </View>

      <TextField label="Address" value={address} onChangeText={setAddress} multiline numberOfLines={3} />
      <TextField label="Notes (optional)" value={notes} onChangeText={setNotes} multiline numberOfLines={2} />

      <PrimaryButton title="Create patient" onPress={handleSubmit} loading={loading} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginBottom: 8 },
  genderRow: { flexDirection: 'row', gap: 8, marginBottom: 14 },
});
