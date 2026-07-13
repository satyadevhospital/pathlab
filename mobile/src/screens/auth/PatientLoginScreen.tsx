import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '@/navigation/types';
import { TextField } from '@/components/TextField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/constants/colors';
import { requestPatientOtp } from '@/api/auth';
import { extractErrorMessage } from '@/api/client';

type Props = NativeStackScreenProps<AuthStackParamList, 'PatientLogin'>;

const MOBILE_REGEX = /^[6-9]\d{9}$/;

export function PatientLoginScreen({ navigation }: Props) {
  const [mobileNumber, setMobileNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!MOBILE_REGEX.test(mobileNumber)) {
      Alert.alert('Invalid number', 'Enter a valid 10-digit mobile number');
      return;
    }
    setLoading(true);
    try {
      await requestPatientOtp(mobileNumber);
      navigation.navigate('PatientOtp', { mobileNumber });
    } catch (err) {
      Alert.alert('Could not send OTP', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.title}>Patient Login</Text>
      <Text style={styles.subtitle}>Enter the mobile number registered with the hospital</Text>
      <View style={styles.form}>
        <TextField
          label="Mobile number"
          value={mobileNumber}
          onChangeText={setMobileNumber}
          keyboardType="number-pad"
          maxLength={10}
          placeholder="9876543210"
        />
        <PrimaryButton title="Send OTP" onPress={handleSubmit} loading={loading} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 14, color: colors.textMuted, marginTop: 6, marginBottom: 24 },
  form: {},
});
