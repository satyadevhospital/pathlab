import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { PatientStackParamList } from '@/navigation/types';
import { LoadingView, EmptyView } from '@/components/LoadingView';
import { colors } from '@/constants/colors';
import { ReportGroup } from '@/api/types';
import { fetchOwnReportGroups } from '@/api/reports';
import { extractErrorMessage } from '@/api/client';

export function ReportCategoriesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<PatientStackParamList>>();
  const [groups, setGroups] = useState<ReportGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await fetchOwnReportGroups();
      setGroups(data);
    } catch (err) {
      Alert.alert('Could not load reports', extractErrorMessage(err));
    }
  }, []);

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

  if (loading) return <LoadingView label="Loading your reports..." />;

  return (
    <FlatList
      style={styles.container}
      contentContainerStyle={styles.content}
      data={groups}
      keyExtractor={(item) => item.category.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} />}
      ListEmptyComponent={<EmptyView label="No reports yet. Check back after your next visit." />}
      renderItem={({ item }) => (
        <Pressable
          style={styles.card}
          onPress={() =>
            navigation.navigate('ReportList', { categoryId: item.category.id, categoryName: item.category.name })
          }
        >
          <View>
            <Text style={styles.categoryName}>{item.category.name}</Text>
            <Text style={styles.categoryCount}>{item.reports.length} report(s)</Text>
          </View>
          <Text style={styles.chevron}>{'>'}</Text>
        </Pressable>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16 },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    marginBottom: 10,
  },
  categoryName: { fontSize: 16, fontWeight: '700', color: colors.text },
  categoryCount: { fontSize: 13, color: colors.textMuted, marginTop: 4 },
  chevron: { fontSize: 18, color: colors.textMuted },
});
