import React, { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '@/navigation/types';
import { TextField } from '@/components/TextField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/constants/colors';
import { requestPatientOtp, verifyPatientOtp } from '@/api/auth';
import { extractErrorMessage } from '@/api/client';
import { useAuth } from '@/context/AuthContext';

type Props = NativeStackScreenProps<AuthStackParamList, 'PatientOtp'>;

export function PatientOtpScreen({ route }: Props) {
  const { mobileNumber } = route.params;
  const { loginAsPatient } = useAuth();
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async () => {
    if (code.trim().length < 4) {
      Alert.alert('Invalid code', 'Enter the OTP you received');
      return;
    }
    setLoading(true);
    try {
      const { token, user } = await verifyPatientOtp(mobileNumber, code.trim());
      await loginAsPatient(token, user);
    } catch (err) {
      Alert.alert('Verification failed', extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await requestPatientOtp(mobileNumber);
      Alert.alert('OTP sent', `A new code was sent to ${mobileNumber}`);
    } catch (err) {
      Alert.alert('Could not resend', extractErrorMessage(err));
    } finally {
      setResending(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Text style={styles.title}>Enter OTP</Text>
      <Text style={styles.subtitle}>Sent to {mobileNumber}</Text>
      <View style={styles.form}>
        <TextField
          label="OTP code"
          value={code}
          onChangeText={setCode}
          keyboardType="number-pad"
          maxLength={8}
          placeholder="123456"
        />
        <PrimaryButton title="Verify & continue" onPress={handleVerify} loading={loading} />
        <View style={{ height: 12 }} />
        <PrimaryButton title="Resend OTP" variant="outline" onPress={handleResend} loading={resending} />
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
