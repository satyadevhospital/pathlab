import React, { useEffect, useState } from 'react';
import { Alert, Image, Platform, ScrollView, StyleSheet, Text, View, Pressable } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AdminStackParamList } from '@/navigation/types';
import { TextField } from '@/components/TextField';
import { PrimaryButton } from '@/components/PrimaryButton';
import { LoadingView } from '@/components/LoadingView';
import { colors } from '@/constants/colors';
import { Category } from '@/api/types';
import { fetchCategories } from '@/api/categories';
import { uploadReport, PickedImage } from '@/api/reports';
import { extractErrorMessage } from '@/api/client';

type Props = NativeStackScreenProps<AdminStackParamList, 'UploadReport'>;

export function UploadReportScreen({ route, navigation }: Props) {
  const { patientId } = route.params;
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [doctorName, setDoctorName] = useState('');
  const [images, setImages] = useState<PickedImage[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCategories()
      .then((data) => {
        setCategories(data);
        if (data.length > 0) setCategoryId(data[0].id);
      })
      .catch((err) => Alert.alert('Could not load categories', extractErrorMessage(err)))
      .finally(() => setLoadingCategories(false));
  }, []);

  const addImages = (assets: ImagePicker.ImagePickerAsset[]) => {
    setImages((prev) => [
      ...prev,
      ...assets.map((asset) => ({ uri: asset.uri, fileName: asset.fileName, mimeType: asset.mimeType })),
    ]);
  };

  const handleCapture = async () => {
    if (Platform.OS === 'web') {
      Alert.alert('Camera unavailable', 'Camera capture is not supported in the web preview - use Gallery instead.');
      return;
    }
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Camera permission needed', 'Enable camera access to capture report images');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({ quality: 0.9 });
    if (!result.canceled) addImages(result.assets);
  };

  const handlePickFromGallery = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Photos permission needed', 'Enable photo library access to pick images');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.9,
    });
    if (!result.canceled) addImages(result.assets);
  };

  const removeImage = (uri: string) => setImages((prev) => prev.filter((img) => img.uri !== uri));

  const handleSubmit = async () => {
    if (!categoryId) {
      Alert.alert('Select a category', 'Choose a report category first');
      return;
    }
    if (images.length === 0) {
      Alert.alert('Add at least one image', 'Capture or pick an image for this report');
      return;
    }

    setSubmitting(true);
    try {
      await uploadReport(patientId, {
        categoryId,
        title: title.trim() || undefined,
        doctorName: doctorName.trim() || undefined,
        images,
      });
      navigation.goBack();
    } catch (err) {
      Alert.alert('Upload failed', extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingCategories) return <LoadingView label="Loading categories..." />;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.label}>Category</Text>
      <View style={styles.categoryRow}>
        {categories.map((c) => (
          <Pressable
            key={c.id}
            onPress={() => setCategoryId(c.id)}
            style={[styles.categoryChip, categoryId === c.id && styles.categoryChipActive]}
          >
            <Text style={[styles.categoryChipText, categoryId === c.id && styles.categoryChipTextActive]}>
              {c.name}
            </Text>
          </Pressable>
        ))}
      </View>

      <TextField label="Title / description (optional)" value={title} onChangeText={setTitle} />
      <TextField label="Doctor name (optional)" value={doctorName} onChangeText={setDoctorName} />

      <Text style={styles.label}>Images ({images.length})</Text>
      <View style={styles.imageRow}>
        {images.map((img) => (
          <Pressable key={img.uri} onLongPress={() => removeImage(img.uri)} style={styles.imageWrapper}>
            <Image source={{ uri: img.uri }} style={styles.imageThumb} />
          </Pressable>
        ))}
      </View>
      <Text style={styles.hint}>Long-press an image to remove it</Text>

      <View style={styles.pickerRow}>
        <View style={{ flex: 1 }}>
          <PrimaryButton title="Camera" variant="outline" onPress={handleCapture} />
        </View>
        <View style={{ width: 12 }} />
        <View style={{ flex: 1 }}>
          <PrimaryButton title="Gallery" variant="outline" onPress={handlePickFromGallery} />
        </View>
      </View>

      <View style={{ height: 20 }} />
      <PrimaryButton title="Save report" onPress={handleSubmit} loading={submitting} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 13, fontWeight: '600', color: colors.textMuted, marginBottom: 8, marginTop: 4 },
  categoryRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  categoryChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  categoryChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  categoryChipText: { color: colors.text, fontSize: 13, fontWeight: '600' },
  categoryChipTextActive: { color: '#fff' },
  imageRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 6 },
  imageWrapper: { borderRadius: 8, overflow: 'hidden' },
  imageThumb: { width: 72, height: 72, borderRadius: 8, backgroundColor: colors.border },
  hint: { fontSize: 11, color: colors.textMuted, marginBottom: 16 },
  pickerRow: { flexDirection: 'row', marginTop: 8 },
});
