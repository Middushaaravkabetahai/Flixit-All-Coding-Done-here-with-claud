import * as ImagePicker from 'expo-image-picker';
import { useCallback, useState } from 'react';
import { useFocusEffect, useRouter } from 'expo-router';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Chips } from '../../src/components/Chips';
import { useAuth } from '../../src/contexts/AuthContext';
import { OCCASIONS, WEATHER } from '../../src/lib/occasions';
import {
  deleteWardrobeItem,
  getWardrobeImageUrl,
  listWardrobeItems,
  updateWardrobeItem,
  uploadWardrobeItem,
  type WardrobeItem,
} from '../../src/lib/wardrobe';

const CATEGORIES = ['Top', 'Bottom', 'Outerwear', 'Shoes', 'Accessory'];

export default function Wardrobe() {
  const router = useRouter();
  const { session } = useAuth();
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  // The add form, or the edit form when `editing` is set.
  const [formUri, setFormUri] = useState<string | null>(null);
  const [editing, setEditing] = useState<WardrobeItem | null>(null);
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [color, setColor] = useState('');
  const [brand, setBrand] = useState('');
  const [occasions, setOccasions] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<WardrobeItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(
    async (isRefresh = false) => {
      if (!session) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      try {
        const data = await listWardrobeItems(session.user.id);
        setItems(data);
        const urls = await Promise.all(
          data.map(async (item) => [item.id, await getWardrobeImageUrl(item.image_path)] as const)
        );
        setImageUrls(Object.fromEntries(urls));
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Failed to load wardrobe');
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [session]
  );

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const openForm = (uri: string, item: WardrobeItem | null) => {
    setError(null);
    setEditing(item);
    setCategory(item?.category ?? CATEGORIES[0]);
    setColor(item?.color ?? '');
    setBrand(item?.brand ?? '');
    setOccasions(item?.occasions ?? []);
    setFormUri(uri);
  };

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setError('Photo library access is needed to add wardrobe items.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      openForm(result.assets[0].uri, null);
    }
  };

  const toggleOccasion = (tag: string) =>
    setOccasions((prev) =>
      prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]
    );

  const handleSave = async () => {
    if (!session || formUri === null) return;
    setSaving(true);
    setError(null);
    try {
      if (editing) {
        await updateWardrobeItem(session.user.id, editing.id, {
          category,
          color: color.trim() || null,
          brand: brand.trim() || null,
          occasions,
        });
      } else {
        await uploadWardrobeItem({
          userId: session.user.id,
          localImageUri: formUri,
          category,
          color: color.trim() || undefined,
          brand: brand.trim() || undefined,
          occasions,
        });
      }
      setFormUri(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save item');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!session || !pendingDelete) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteWardrobeItem(session.user.id, pendingDelete);
      setPendingDelete(null);
      await load();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to delete item');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Wardrobe</Text>
        <View style={styles.headerButtons}>
          <Pressable
            style={styles.scanButton}
            onPress={() => router.push('/scan-closet')}
          >
            <Text style={styles.scanButtonText}>Scan Closet</Text>
          </Pressable>
          <Pressable style={styles.addButton} onPress={pickImage}>
            <Text style={styles.addButtonText}>+ Add item</Text>
          </Pressable>
        </View>
      </View>

      {error && <Text style={styles.error}>{error}</Text>}

      {loading ? (
        <ActivityIndicator style={{ marginTop: 32 }} />
      ) : items.length === 0 ? (
        <Text style={styles.empty}>
          No items yet. Photograph a piece of clothing to start building your
          closet.
        </Text>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={{ gap: 12 }}
          contentContainerStyle={{ gap: 12, paddingTop: 12 }}
          refreshing={refreshing}
          onRefresh={() => load(true)}
          renderItem={({ item }) => (
            <Pressable
              style={styles.card}
              onPress={() => openForm(imageUrls[item.id] ?? '', item)}
              accessibilityLabel={`Edit ${item.category}`}
            >
              <Pressable
                style={styles.deleteButton}
                onPress={() => setPendingDelete(item)}
                hitSlop={8}
              >
                <Text style={styles.deleteButtonText}>×</Text>
              </Pressable>
              {/* Boolean() rather than a bare `string &&`: an empty string is
                  falsy but still renders, and React Native throws on a text
                  node inside a View. Blank colour and brand are stored as null
                  today, so this is insurance against a future insert path that
                  stores '' instead. */}
              {Boolean(imageUrls[item.id]) && (
                <Image
                  source={{ uri: imageUrls[item.id] }}
                  style={styles.cardImage}
                />
              )}
              <Text style={styles.cardCategory}>{item.category}</Text>
              {Boolean(item.brand || item.color) && (
                <Text style={styles.cardMeta}>
                  {[item.brand, item.color].filter(Boolean).join(' · ')}
                </Text>
              )}
              {item.occasions?.length > 0 && (
                <Text style={styles.cardMeta} numberOfLines={1}>
                  {item.occasions.join(', ')}
                </Text>
              )}
            </Pressable>
          )}
        />
      )}

      <Modal
        visible={formUri !== null}
        animationType="slide"
        transparent
        onRequestClose={() => setFormUri(null)}
      >
        <KeyboardAvoidingView behavior="padding" style={styles.modalOverlay}>
          <ScrollView
            style={styles.formSheet}
            contentContainerStyle={styles.form}
            keyboardShouldPersistTaps="handled"
          >
            {Boolean(formUri) && (
              <Image source={{ uri: formUri! }} style={styles.previewImage} />
            )}

            <Text style={styles.label}>Category</Text>
            <Chips options={CATEGORIES} isOn={(c) => c === category} onPress={setCategory} />

            <Text style={styles.label}>Wear it to</Text>
            <Chips
              options={OCCASIONS}
              isOn={(o) => occasions.includes(o)}
              onPress={toggleOccasion}
            />
            <Text style={styles.label}>Good in</Text>
            <Chips
              options={WEATHER}
              isOn={(w) => occasions.includes(w)}
              onPress={toggleOccasion}
            />

            <TextInput
              style={styles.input}
              placeholder="Color (optional)"
              value={color}
              onChangeText={setColor}
            />
            <TextInput
              style={styles.input}
              placeholder="Brand (optional)"
              value={brand}
              onChangeText={setBrand}
            />

            {error && <Text style={styles.error}>{error}</Text>}

            <View style={styles.modalActions}>
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={() => setFormUri(null)}
                disabled={saving}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.button} onPress={handleSave} disabled={saving}>
                {saving ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Save</Text>
                )}
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>

      <Modal visible={pendingDelete !== null} animationType="fade" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.label}>Remove this item?</Text>
            <Text style={styles.cardMeta}>
              {pendingDelete
                ? [pendingDelete.category, pendingDelete.brand, pendingDelete.color]
                    .filter(Boolean)
                    .join(' · ')
                : ''}
            </Text>
            <View style={styles.modalActions}>
              <Pressable
                style={[styles.button, styles.cancelButton]}
                onPress={() => setPendingDelete(null)}
                disabled={deleting}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
              <Pressable
                style={[styles.button, styles.deleteConfirmButton]}
                onPress={handleDelete}
                disabled={deleting}
              >
                {deleting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.buttonText}>Remove</Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  title: { fontSize: 24, fontWeight: '700' },
  headerButtons: { flexDirection: 'row', gap: 8 },
  scanButton: {
    borderWidth: 1,
    borderColor: '#111',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  scanButtonText: { color: '#111', fontWeight: '600' },
  addButton: {
    backgroundColor: '#111',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  addButtonText: { color: '#fff', fontWeight: '600' },
  empty: { textAlign: 'center', color: '#666', marginTop: 48, paddingHorizontal: 24 },
  error: { color: '#d33', textAlign: 'center', marginTop: 12 },
  card: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 8,
    position: 'relative',
  },
  deleteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    zIndex: 1,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: { color: '#fff', fontSize: 16, lineHeight: 18, fontWeight: '700' },
  cardImage: {
    width: '100%',
    aspectRatio: 1,
    borderRadius: 8,
    marginBottom: 6,
    backgroundColor: '#e5e5e5',
  },
  cardCategory: { fontWeight: '600' },
  cardMeta: { color: '#666', fontSize: 12 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 20,
    gap: 10,
  },
  formSheet: {
    flexGrow: 0,
    maxHeight: '88%',
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  form: { padding: 20, paddingBottom: 32, gap: 10 },
  previewImage: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    backgroundColor: '#e5e5e5',
    marginBottom: 8,
  },
  label: { fontWeight: '600', marginTop: 4 },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  modalActions: { flexDirection: 'row', gap: 12, marginTop: 8 },
  button: {
    flex: 1,
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontWeight: '600' },
  cancelButton: { backgroundColor: '#eee' },
  cancelButtonText: { color: '#111', fontWeight: '600' },
  deleteConfirmButton: { backgroundColor: '#d33' },
});
