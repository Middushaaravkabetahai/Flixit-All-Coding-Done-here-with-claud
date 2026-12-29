import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PriceList } from '../../src/components/PriceList';
import { SHOW_SHOP_FEED } from '../../src/config/features';
import { isLocalPricingAvailable } from '../../src/lib/localPricing';
import { openExternal, shoppingSearchUrl } from '../../src/lib/openExternal';
import { type DetectedItem, identifySingleItem } from '../../src/lib/scan';

export default function ScanPriceMatch() {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [item, setItem] = useState<DetectedItem | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const scan = async (source: 'camera' | 'library') => {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Camera/photo access is needed to scan an item.');
      return;
    }

    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ quality: 0.7 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.7 });
    if (result.canceled || !result.assets[0]) return;

    const uri = result.assets[0].uri;
    setPhotoUri(uri);
    setItem(null);
    setError(null);
    setScanning(true);
    try {
      const detected = await identifySingleItem(uri);
      if (!detected) {
        setError("Couldn't confidently identify that item. Try a clearer, closer photo.");
      }
      setItem(detected);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Scan failed.');
    } finally {
      setScanning(false);
    }
  };

  const reset = () => {
    setPhotoUri(null);
    setItem(null);
    setError(null);
  };

  if (!photoUri) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Scan & Price Match</Text>
        <Text style={styles.helper}>
          See something you like in a store? Scan it to compare prices online and nearby.
        </Text>
        <View style={styles.startButtons}>
          <Pressable style={styles.photoButton} onPress={() => scan('camera')}>
            <Text style={styles.photoButtonText}>Scan an Item</Text>
          </Pressable>
          <Pressable style={styles.photoButtonOutline} onPress={() => scan('library')}>
            <Text style={styles.photoButtonOutlineText}>Choose from Library</Text>
          </Pressable>
        </View>
        {error && <Text style={styles.error}>{error}</Text>}
      </View>
    );
  }

  // The description usually already names the colour and garment, so only the
  // brand is worth adding — and only when it isn't in there already.
  const searchQuery = (() => {
    if (!item) return '';
    const brand = item.brand?.trim();
    if (!brand || item.description.toLowerCase().includes(brand.toLowerCase())) {
      return item.description;
    }
    return `${brand} ${item.description}`;
  })();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Image source={{ uri: photoUri }} style={styles.preview} />

      {scanning && (
        <View style={styles.scanning}>
          <ActivityIndicator />
          <Text style={styles.helper}>Identifying item…</Text>
        </View>
      )}

      {error && <Text style={styles.error}>{error}</Text>}

      {item && (
        <>
          <Text style={styles.itemTitle}>{item.description}</Text>
          <Text style={styles.itemMeta}>
            {[item.category, item.color, item.brand].filter(Boolean).join(' · ')}
          </Text>

          <Text style={styles.sectionLabel}>Online</Text>
          {SHOW_SHOP_FEED ? (
            <PriceList search={searchQuery} />
          ) : (
            <>
              <Text style={styles.helper}>
                Search the web for this item and compare what it's going for.
              </Text>
              <Pressable
                style={styles.photoButton}
                onPress={() => openExternal(shoppingSearchUrl(searchQuery))}
              >
                <Text style={styles.photoButtonText}>Search prices for this</Text>
              </Pressable>
            </>
          )}

          <Text style={styles.sectionLabel}>Nearby stores</Text>
          {isLocalPricingAvailable ? null : (
            <View style={styles.comingSoon}>
              <Text style={styles.comingSoonTitle}>Coming soon</Text>
              <Text style={styles.comingSoonBody}>
                In-store price matching needs live inventory from the stores themselves. We're
                working on those partnerships. Until then, Flixit won't guess at local prices.
              </Text>
            </View>
          )}
        </>
      )}

      <Pressable style={styles.scanAgainButton} onPress={reset}>
        <Text style={styles.scanAgainButtonText}>Scan another item</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  content: { paddingBottom: 32, gap: 10 },
  title: { fontSize: 24, fontWeight: '700' },
  helper: { color: '#666', marginTop: 4 },
  startButtons: { gap: 10, marginTop: 24 },
  photoButton: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  photoButtonText: { color: '#fff', fontWeight: '600' },
  photoButtonOutline: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  photoButtonOutlineText: { color: '#111', fontWeight: '600' },
  preview: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 12,
    backgroundColor: '#e5e5e5',
  },
  scanning: { alignItems: 'center', gap: 8, paddingVertical: 16 },
  error: { color: '#d33', textAlign: 'center' },
  itemTitle: { fontSize: 18, fontWeight: '700', marginTop: 8 },
  itemMeta: { color: '#666' },
  sectionLabel: { fontWeight: '600', marginTop: 12 },
  comingSoon: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderStyle: 'dashed',
    borderRadius: 10,
    padding: 16,
    gap: 6,
  },
  comingSoonTitle: { fontWeight: '700', fontSize: 15 },
  comingSoonBody: { color: '#666', fontSize: 13.5, lineHeight: 19 },
  scanAgainButton: {
    borderWidth: 1,
    borderColor: '#111',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  scanAgainButtonText: { color: '#111', fontWeight: '600' },
});
