import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '@/navigation/types';
import { TextField } from '@/components/TextField';
import { LoadingView, EmptyView } from '@/components/LoadingView';
import { colors } from '@/constants/colors';
import { Patient } from '@/api/types';
import { searchPatients } from '@/api/patients';
import { extractErrorMessage } from '@/api/client';
import { Alert } from 'react-native';

type Props = NativeStackScreenProps<AdminStackParamList, 'PatientList'>;

export function PatientListScreen({ navigation }: Props) {
  const [query, setQuery] = useState('');
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (search?: string) => {
    try {
      const results = await searchPatients(search);
      setPatients(results);
    } catch (err) {
      Alert.alert('Could not load patients', extractErrorMessage(err));
    }
  }, []);

  useEffect(() => {
    load().finally(() => setLoading(false));
  }, [load]);

  useEffect(() => {
    const timeout = setTimeout(() => load(query || undefined), 300);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const handleRefresh = async () => {
    setRefreshing(true);
    await load(query || undefined);
    setRefreshing(false);
  };

  if (loading) return <LoadingView label="Loading patients..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TextField
          label="Search"
          placeholder="Name or mobile number"
          value={query}
          onChangeText={setQuery}
        />
        <Pressable style={styles.addButton} onPress={() => navigation.navigate('CreatePatient')}>
          <Text style={styles.addButtonText}>+ New Patient</Text>
        </Pressable>
      </View>

      <FlatList
        data={patients}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
        ListEmptyComponent={<EmptyView label="No patients found" />}
        renderItem={({ item }) => (
          <Pressable
            style={styles.row}
            onPress={() => navigation.navigate('PatientDetail', { patientId: item.id })}
          >
            <View>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.mobile}>{item.mobileNumber}</Text>
            </View>
            <Text style={styles.reportCount}>{item._count?.reports ?? 0} reports</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { paddingHorizontal: 16, paddingTop: 16 },
  addButton: {
    alignSelf: 'flex-end',
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginBottom: 12,
  },
  addButtonText: { color: '#fff', fontWeight: '600' },
  listContent: { paddingHorizontal: 16, paddingBottom: 24 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    marginBottom: 8,
  },
  name: { fontSize: 15, fontWeight: '600', color: colors.text },
  mobile: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  reportCount: { fontSize: 12, color: colors.primary, fontWeight: '600' },
});
