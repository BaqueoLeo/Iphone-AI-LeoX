import { useCallback } from 'react';
import * as ImagePicker from 'expo-image-picker';
import { MediaContent } from '@/types';

interface MediaPickerResult {
  pickFromGallery: (mediaType?: 'image' | 'video' | 'both') => Promise<MediaContent | null>;
  pickFromCamera: (mediaType?: 'image' | 'video') => Promise<MediaContent | null>;
}

export function useMediaPicker(): MediaPickerResult {
  const pickFromGallery = useCallback(
    async (mediaType: 'image' | 'video' | 'both' = 'both'): Promise<MediaContent | null> => {
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') return null;

      const mediaTypes =
        mediaType === 'image'
          ? ImagePicker.MediaTypeOptions.Images
          : mediaType === 'video'
          ? ImagePicker.MediaTypeOptions.Videos
          : ImagePicker.MediaTypeOptions.All;

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes,
        allowsEditing: false,
        quality: 0.8,
        base64: false,
        videoMaxDuration: 60,
      });

      if (result.canceled || !result.assets[0]) return null;

      const asset = result.assets[0];
      return {
        type: asset.type === 'video' ? 'video' : 'image',
        uri: asset.uri,
        mimeType: asset.mimeType || (asset.type === 'video' ? 'video/mp4' : 'image/jpeg'),
        duration: asset.duration ? Math.round(asset.duration) : undefined,
        fileName: asset.fileName || undefined,
      };
    },
    []
  );

  const pickFromCamera = useCallback(
    async (mediaType: 'image' | 'video' = 'image'): Promise<MediaContent | null> => {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') return null;

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes:
          mediaType === 'video'
            ? ImagePicker.MediaTypeOptions.Videos
            : ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 0.8,
        videoMaxDuration: 60,
      });

      if (result.canceled || !result.assets[0]) return null;

      const asset = result.assets[0];
      return {
        type: asset.type === 'video' ? 'video' : 'image',
        uri: asset.uri,
        mimeType: asset.mimeType || (asset.type === 'video' ? 'video/mp4' : 'image/jpeg'),
        duration: asset.duration ? Math.round(asset.duration) : undefined,
        fileName: asset.fileName || undefined,
      };
    },
    []
  );

  return { pickFromGallery, pickFromCamera };
}
