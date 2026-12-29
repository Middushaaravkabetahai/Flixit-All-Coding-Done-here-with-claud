import { Redirect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { PriceList } from '../../src/components/PriceList';
import { SHOW_SHOP_FEED } from '../../src/config/features';
import { useAuth } from '../../src/contexts/AuthContext';
import { openExternal } from '../../src/lib/openExternal';
import { findListings, type Listing } from '../../src/lib/shop';
import { addPage, feedSearches, SHOP_CATEGORIES, twoColumns } from '../../src/lib/shopFeed';
import { getCategoryPreferences } from '../../src/lib/swipes';

export default function FypRoute() {
  if (!SHOW_SHOP_FEED) return <Redirect href="/" />;
  return <Fyp />;
}

// Uneven tiles are what make it read as a feed. Taken from the id so a tile
// keeps its shape while more load in around it.
function tileRatio(listing: Listing): number {
  let sum = 0;
  for (const char of listing.id) sum += char.charCodeAt(0);
  return [1.35, 1.05, 1.2][sum % 3];
}

/** Clothes from different stores, endless scroll. Tap one to compare prices. */
function Fyp() {
  const { session, profile } = useAuth();
  const [category, setCategory] = useState<string | undefined>();
  const [typed, setTyped] = useState('');
  const [search, setSearch] = useState('');
  const [feed, setFeed] = useState<Listing[]>([]);
  const [open, setOpen] = useState<Listing | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const queue = useRef<string[]>([]);
  const busy = useRef(false);
  // Bumped on every new feed, so a slow answer for the last one is ignored.
  const run = useRef(0);

  const loadMore = useCallback(async () => {
    const next = queue.current[0];
    if (!next || busy.current) return;
    const mine = run.current;
    busy.current = true;
    setLoading(true);
    setError(null);
    try {
      const page = await findListings(next);
      if (mine !== run.current) return;
      queue.current.shift();
      setFeed((current) => addPage(current, page));
    } catch (e) {
      if (mine === run.current) setError(e instanceof Error ? e.message : 'Could not load the feed.');
    } finally {
      if (mine === run.current) {
        busy.current = false;
        setLoading(false);
      }
    }
  }, []);

  const styleTags = profile?.style_tags?.join(',') ?? '';
  useEffect(() => {
    if (!session) return;
    const mine = ++run.current;
    busy.current = false;
    setFeed([]);
    setLoading(true);
    getCategoryPreferences(session.user.id).then((scores) => {
      if (mine !== run.current) return;
      queue.current = search
        ? [search]
        : feedSearches(styleTags.split(',').filter(Boolean), scores, category);
      loadMore();
    });
  }, [session, styleTags, category, search, loadMore]);

  const columns = twoColumns(feed, (item) => tileRatio(item) + 0.4);

  return (
    <View style={styles.container}>
      <TextInput
        style={styles.search}
        placeholder="Search clothes from every store"
        value={typed}
        onChangeText={setTyped}
        onSubmitEditing={() => setSearch(typed.trim())}
        returnKeyType="search"
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipRow}>
        {[undefined, ...SHOP_CATEGORIES].map((name) => {
          const on = !search && category === name;
          return (
            <Pressable
              key={name ?? 'all'}
              style={[styles.chip, on && styles.chipOn]}
              onPress={() => {
                setTyped('');
                setSearch('');
                setCategory(name);
              }}
            >
              <Text style={[styles.chipText, on && styles.chipTextOn]}>{name ?? 'For you'}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <ScrollView
        contentContainerStyle={styles.feed}
        scrollEventThrottle={100}
        onScroll={({ nativeEvent: { contentOffset, contentSize, layoutMeasurement } }) => {
          if (contentOffset.y + layoutMeasurement.height > contentSize.height - 900) loadMore();
        }}
      >
        <View style={styles.columns}>
          {columns.map((column, i) => (
            <View key={i} style={styles.column}>
              {column.map((item) => (
                <Pressable key={item.id} onPress={() => setOpen(item)}>
                  <Image
                    source={{ uri: item.image }}
                    resizeMode="cover"
                    style={[styles.tile, { aspectRatio: 1 / tileRatio(item) }]}
                  />
                  <Text style={styles.name} numberOfLines={2}>{item.title}</Text>
                  <Text style={styles.priceLine}>
                    <Text style={styles.price}>${item.price.toFixed(2)}</Text>{' '}
                    {item.wasPrice !== undefined && (
                      <Text style={styles.was}>${item.wasPrice.toFixed(2)}</Text>
                    )}
                  </Text>
                  <Text style={styles.store} numberOfLines={1}>{item.store}</Text>
                </Pressable>
              ))}
            </View>
          ))}
        </View>
        {loading && <ActivityIndicator style={{ marginTop: 28 }} />}
        {error && (
          <Pressable onPress={loadMore}>
            <Text style={styles.error}>{error} Tap to retry.</Text>
          </Pressable>
        )}
        {!loading && !error && feed.length === 0 && (
          <Text style={styles.empty}>Nothing found. Try a different search.</Text>
        )}
      </ScrollView>

      <Modal visible={open !== null} animationType="slide" transparent onRequestClose={() => setOpen(null)}>
        <Pressable style={styles.shade} onPress={() => setOpen(null)} />
        {open && (
          <View style={styles.sheet}>
            <ScrollView contentContainerStyle={styles.sheetContent}>
              <View style={styles.sheetTop}>
                <Image source={{ uri: open.image }} style={styles.sheetImage} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.sheetTitle}>{open.title}</Text>
                  <Text style={styles.store}>{open.store}</Text>
                  <Text style={styles.sheetPrice}>${open.price.toFixed(2)}</Text>
                </View>
              </View>
              <Pressable style={styles.visit} onPress={() => openExternal(open.url)}>
                <Text style={styles.visitText}>See it at {open.store}</Text>
              </Pressable>
              <Text style={styles.compare}>Similar at other stores</Text>
              <PriceList search={open.title} />
            </ScrollView>
          </View>
        )}
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  search: { margin: 16, marginBottom: 10, backgroundColor: '#fff', borderWidth: 1, borderColor: '#ddd', borderRadius: 24, paddingHorizontal: 18, paddingVertical: 12, fontSize: 15 },
  chips: { flexGrow: 0, flexShrink: 0 },
  chipRow: { gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  chip: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 8, backgroundColor: '#e6e6e6' },
  chipOn: { backgroundColor: '#18181b' },
  chipText: { fontWeight: '600', fontSize: 13, color: '#18181b' },
  chipTextOn: { color: '#fff' },
  feed: { paddingHorizontal: 12, paddingBottom: 40 },
  columns: { flexDirection: 'row', gap: 10 },
  column: { flex: 1, gap: 18 },
  tile: { width: '100%', borderRadius: 16, backgroundColor: '#e5e5e5' },
  name: { fontSize: 13, marginTop: 7, marginHorizontal: 4 },
  priceLine: { marginHorizontal: 4, marginTop: 2 },
  price: { fontWeight: '700', fontSize: 15 },
  was: { color: '#777', fontSize: 13, textDecorationLine: 'line-through' },
  store: { color: '#666', fontSize: 12, marginHorizontal: 4 },
  error: { color: '#b3261e', textAlign: 'center', marginTop: 28 },
  empty: { color: '#666', textAlign: 'center', marginTop: 48 },
  shade: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '75%', backgroundColor: '#fff', borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  sheetContent: { padding: 20, paddingBottom: 40, gap: 14 },
  sheetTop: { flexDirection: 'row', gap: 14 },
  sheetImage: { width: 96, height: 120, borderRadius: 12, backgroundColor: '#e5e5e5' },
  sheetTitle: { fontSize: 17, fontWeight: '700', marginBottom: 4, marginHorizontal: 4 },
  sheetPrice: { fontSize: 22, fontWeight: '700', marginTop: 6, marginHorizontal: 4 },
  visit: { backgroundColor: '#18181b', borderRadius: 10, padding: 14, alignItems: 'center' },
  visitText: { color: '#fff', fontWeight: '600' },
  compare: { fontWeight: '700', fontSize: 15, marginTop: 4 },
});
