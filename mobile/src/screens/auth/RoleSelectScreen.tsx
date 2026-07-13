import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '@/navigation/types';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/constants/colors';

type Props = NativeStackScreenProps<AuthStackParamList, 'RoleSelect'>;

export function RoleSelectScreen({ navigation }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Hospital Reports</Text>
      <Text style={styles.subtitle}>Choose how you'd like to sign in</Text>

      <View style={styles.actions}>
        <PrimaryButton title="Patient Login" onPress={() => navigation.navigate('PatientLogin')} />
        <View style={{ height: 12 }} />
        <PrimaryButton
          title="Hospital Staff Login"
          variant="outline"
          onPress={() => navigation.navigate('AdminLogin')}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 24, justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, textAlign: 'center' },
  subtitle: { fontSize: 15, color: colors.textMuted, textAlign: 'center', marginTop: 8, marginBottom: 40 },
  actions: { marginTop: 20 },
});
