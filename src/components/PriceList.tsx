import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { openExternal } from '../lib/openExternal';
import { findListings, type Listing } from '../lib/shop';
import { bestPrices } from '../lib/shopFeed';

/** What different stores charge for a search, lowest first. Tapping opens the store. */
export function PriceList({ search }: { search: string }) {
  const [prices, setPrices] = useState<Listing[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stale = false;
    setPrices(null);
    setError(null);
    findListings(search)
      .then((listings) => !stale && setPrices(bestPrices(listings).slice(0, 8)))
      .catch((e) => !stale && setError(e.message));
    return () => {
      stale = true;
    };
  }, [search]);

  if (error) return <Text style={styles.note}>{error}</Text>;
  if (!prices) return <ActivityIndicator style={{ marginTop: 12 }} />;
  if (prices.length === 0) return <Text style={styles.note}>No other stores found for this one.</Text>;

  return (
    <View style={styles.list}>
      {prices.map((item, i) => (
        <Pressable key={item.store} style={styles.row} onPress={() => openExternal(item.url)}>
          <View style={styles.names}>
            <Text style={styles.store}>{item.store}</Text>
            <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
          </View>
          {i === 0 && <Text style={styles.best}>Lowest</Text>}
          <Text style={styles.price}>${item.price.toFixed(2)}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 8 },
  note: { color: '#666' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#f5f5f5', borderRadius: 10, padding: 14 },
  names: { flex: 1 },
  store: { fontSize: 16, fontWeight: '600' },
  title: { fontSize: 12, color: '#666', marginTop: 2 },
  best: { backgroundColor: '#0c6b4a', color: '#fff', fontSize: 11, fontWeight: '700', borderRadius: 6, overflow: 'hidden', paddingHorizontal: 7, paddingVertical: 3 },
  price: { fontSize: 16, fontWeight: '700' },
});
