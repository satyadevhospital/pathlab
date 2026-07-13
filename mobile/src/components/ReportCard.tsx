import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '@/constants/colors';
import { Report } from '@/api/types';

export function ReportCard({ report, onPress }: { report: Report; onPress: () => void }) {
  const thumbnail = report.images[0]?.imageUrl;
  const dateLabel = report.reportDate || report.createdAt;

  return (
    <Pressable style={styles.card} onPress={onPress}>
      {thumbnail ? (
        <Image source={{ uri: thumbnail }} style={styles.thumbnail} />
      ) : (
        <View style={[styles.thumbnail, styles.thumbnailPlaceholder]} />
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {report.title || report.category.name}
        </Text>
        {report.doctorName ? (
          <Text style={styles.subtitle} numberOfLines={1}>
            Dr. {report.doctorName}
          </Text>
        ) : null}
        <Text style={styles.date}>{new Date(dateLabel).toLocaleDateString()}</Text>
        {report.images.length > 1 ? (
          <Text style={styles.pageCount}>{report.images.length} pages</Text>
        ) : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  thumbnail: { width: 56, height: 56, borderRadius: 8, backgroundColor: colors.border },
  thumbnailPlaceholder: { alignItems: 'center', justifyContent: 'center' },
  info: { marginLeft: 12, flex: 1, justifyContent: 'center' },
  title: { fontSize: 15, fontWeight: '600', color: colors.text },
  subtitle: { fontSize: 13, color: colors.textMuted, marginTop: 2 },
  date: { fontSize: 12, color: colors.textMuted, marginTop: 2 },
  pageCount: { fontSize: 11, color: colors.primary, marginTop: 2, fontWeight: '600' },
});
