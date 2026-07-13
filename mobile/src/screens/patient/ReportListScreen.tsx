import React, { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PatientStackParamList } from '@/navigation/types';
import { LoadingView, EmptyView } from '@/components/LoadingView';
import { ReportCard } from '@/components/ReportCard';
import { colors } from '@/constants/colors';
import { Report } from '@/api/types';
import { fetchOwnReportGroups } from '@/api/reports';
import { extractErrorMessage } from '@/api/client';

type Props = NativeStackScreenProps<PatientStackParamList, 'ReportList'>;

export function ReportListScreen({ route, navigation }: Props) {
  const { categoryId } = route.params;
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const groups = await fetchOwnReportGroups();
      const group = groups.find((g) => g.category.id === categoryId);
      setReports(group?.reports ?? []);
    } catch (err) {
      Alert.alert('Could not load reports', extractErrorMessage(err));
    }
  }, [categoryId]);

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

  if (loading) return <LoadingView label="Loading reports..." />;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={reports}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      ListEmptyComponent={<EmptyView label="No reports in this category yet" />}
      renderItem={({ item }) => (
        <View>
          <ReportCard report={item} onPress={() => navigation.navigate('ReportDetail', { reportId: item.id })} />
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
});
