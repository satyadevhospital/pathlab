import { Platform } from 'react-native';
// SDK 54 moved downloadAsync/cacheDirectory to a legacy import; the new default export
// uses a File/Directory class API we'd otherwise have to rewrite this against.
import * as FileSystem from 'expo-file-system/legacy';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

async function downloadOnWeb(imageUrl: string, fileName: string): Promise<void> {
  const response = await fetch(imageUrl);
  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

// Downloads a report image to the device. On Android/iOS with media library permission
// it saves straight to the Photos gallery; otherwise it falls back to the share sheet
// so the user can save it manually. On web it triggers a normal browser download.
export async function downloadImageToDevice(imageUrl: string, fileName: string): Promise<void> {
  if (Platform.OS === 'web') {
    return downloadOnWeb(imageUrl, fileName);
  }

  const localUri = `${FileSystem.cacheDirectory}${fileName}`;
  const { uri } = await FileSystem.downloadAsync(imageUrl, localUri);

  try {
    const permission = await MediaLibrary.requestPermissionsAsync();
    if (permission.granted) {
      const asset = await MediaLibrary.createAssetAsync(uri);
      await MediaLibrary.createAlbumAsync('Hospital Reports', asset, false);
      return;
    }
  } catch {
    // Expo Go can't get full media library write access on modern Android even when
    // permission looks granted (Android scoped-storage changes) - fall through to the
    // share sheet instead of failing the whole download. A custom dev build wouldn't
    // hit this.
  }

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri);
    return;
  }

  throw new Error('Unable to save image: no storage permission and sharing is unavailable');
}
