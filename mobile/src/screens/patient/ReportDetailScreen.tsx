import React, { useEffect, useState } from 'react';
import {
  Alert,
  Dimensions,
  FlatList,
  Image,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { PatientStackParamList } from '@/navigation/types';
import { LoadingView } from '@/components/LoadingView';
import { PrimaryButton } from '@/components/PrimaryButton';
import { colors } from '@/constants/colors';
import { Report } from '@/api/types';
import { fetchOwnReport } from '@/api/reports';
import { extractErrorMessage } from '@/api/client';
import { downloadImageToDevice } from '@/utils/download';

type Props = NativeStackScreenProps<PatientStackParamList, 'ReportDetail'>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export function ReportDetailScreen({ route }: Props) {
  const { reportId } = route.params;
  const [report, setReport] = useState<Report | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    fetchOwnReport(reportId)
      .then(setReport)
      .catch((err) => Alert.alert('Could not load report', extractErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [reportId]);

  if (loading || !report) return <LoadingView label="Loading report..." />;

  const handleDownload = async (imageId: string, imageUrl: string, index: number) => {
    setDownloadingId(imageId);
    try {
      await downloadImageToDevice(imageUrl, `${report.title || report.category.name}-${index + 1}.jpg`);
      Alert.alert('Saved', 'Image saved to your device');
    } catch (err) {
      Alert.alert('Download failed', extractErrorMessage(err, 'Could not save image'));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{report.title || report.category.name}</Text>
        {report.doctorName ? <Text style={styles.subtitle}>Dr. {report.doctorName}</Text> : null}
        <Text style={styles.subtitle}>
          {new Date(report.reportDate || report.createdAt).toLocaleDateString()}
        </Text>
      </View>

      <FlatList
        data={report.images}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        renderItem={({ item, index }) => (
          <View style={{ width: SCREEN_WIDTH }}>
            <Image source={{ uri: item.imageUrl }} style={styles.fullImage} resizeMode="contain" />
            <View style={styles.downloadRow}>
              <PrimaryButton
                title={report.images.length > 1 ? `Download page ${index + 1}` : 'Download'}
                onPress={() => handleDownload(item.id, item.imageUrl, index)}
                loading={downloadingId === item.id}
              />
            </View>
          </View>
        )}
      />

      {report.images.length > 1 ? (
        <Text style={styles.pageHint}>Swipe to view all {report.images.length} pages</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: { padding: 16, backgroundColor: colors.surface },
  title: { fontSize: 17, fontWeight: '700', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  fullImage: { width: '100%', height: '85%' },
  downloadRow: { padding: 16 },
  pageHint: { textAlign: 'center', color: '#fff', paddingBottom: 12, fontSize: 12 },
});
