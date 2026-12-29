import { useCallback, useRef, useState } from 'react';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Chips } from '../../src/components/Chips';
import { useAuth } from '../../src/contexts/AuthContext';
import {
  BUDGETS,
  budgetSearch,
  itemsFor,
  missingPieces,
  OCCASIONS,
  type Occasion,
} from '../../src/lib/occasions';
import { openExternal, shoppingSearchUrl } from '../../src/lib/openExternal';
import {
  buildOutfit,
  dailySeed,
  hasEnoughForOutfit,
  outfitFromIds,
  outfitItems,
  OUTFIT_SLOTS,
  reRollableSlots,
  type Outfit,
} from '../../src/lib/outfitPlanner';
import {
  getWardrobeImageUrl,
  listWardrobeItems,
  type WardrobeItem,
} from '../../src/lib/wardrobe';

const FIND: Record<string, string> = { Top: 'a top', Bottom: 'a bottom', Shoes: 'shoes' };

export default function Planner() {
  const { session } = useAuth();
  // Set when a cover was picked on Today. `day` expires the pick at midnight;
  // `tap` makes picking the same cover again count as a new choice.
  const { ids, day, tap } = useLocalSearchParams<{ ids?: string; day?: string; tap?: string }>();
  const [items, setItems] = useState<WardrobeItem[]>([]);
  const [outfit, setOutfit] = useState<Outfit>({});
  const [imageUrls, setImageUrls] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // What the closet looked like when the outfit on screen was built. Leaving
  // the tab and coming back should NOT silently deal a new outfit — it is
  // "Today's Fit", so it only changes when the day changes, when the closet
  // changes, or when you ask for a new one.
  const builtFrom = useRef<string | null>(null);

  const [occasion, setOccasion] = useState<Occasion | null>(null);
  const [budget, setBudget] = useState<number>(50);
  // The day's outfit, to go back to when an occasion is switched off.
  const todaysFit = useRef<Outfit>({});
  const lastTap = useRef(tap);

  const loadImages = async (target: Outfit) => {
    const urls = await Promise.all(
      Object.values(target).map(
        async (item) => [item.id, await getWardrobeImageUrl(item.image_path)] as const
      )
    );
    setImageUrls((prev) => ({ ...prev, ...Object.fromEntries(urls) }));
  };

  const load = useCallback(async () => {
    if (!session) return;
    setError(null);
    try {
      const data = await listWardrobeItems(session.user.id);
      setItems(data);

      // Seeded on the user and today's local date, so the same outfit comes
      // back on every open until tomorrow.
      const seed = dailySeed(session.user.id);
      const picked = ids && day === String(seed) ? ids : '';
      const signature = `${seed}:${picked}:${picked && tap}:${data
        .map((item) => `${item.id}${item.occasions}`)
        .sort()
        .join(',')}`;
      if (builtFrom.current === signature) return;
      builtFrom.current = signature;

      const chosen = outfitFromIds(data, picked.split(','));
      todaysFit.current =
        outfitItems(chosen).length > 0 ? chosen : buildOutfit(data, { seed });
      // A cover just picked on Today wins over an occasion chosen earlier.
      const keep = lastTap.current === tap ? occasion : null;
      lastTap.current = tap;
      setOccasion(keep);
      const nextOutfit = keep
        ? buildOutfit(itemsFor(data, keep), { seed })
        : todaysFit.current;
      setOutfit(nextOutfit);
      await loadImages(nextOutfit);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load your closet');
    } finally {
      setLoading(false);
    }
  }, [session, ids, day, tap, occasion]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const pickOccasion = async (next: Occasion) => {
    if (!session) return;
    const chosen = next === occasion ? null : next;
    setOccasion(chosen);
    const nextOutfit = chosen
      ? buildOutfit(itemsFor(items, chosen), { seed: dailySeed(session.user.id) })
      : todaysFit.current;
    setOutfit(nextOutfit);
    await loadImages(nextOutfit);
  };

  const switchItUp = async () => {
    // `avoid` is what stops a re-roll dealing the identical outfit back. Every
    // slot with more than one item in it is guaranteed to change.
    const nextOutfit = buildOutfit(pool, { avoid: outfit });
    if (!occasion) todaysFit.current = nextOutfit;
    setOutfit(nextOutfit);
    await loadImages(nextOutfit);
  };

  const pool = itemsFor(items, occasion);
  const missing = missingPieces(outfit);

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator style={{ marginTop: 32 }} />
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>Today's Fit</Text>

      {error && <Text style={styles.error}>{error}</Text>}

      {!hasEnoughForOutfit(items) ? (
        <Text style={styles.empty}>
          Add at least a top and a bottom in the Closet tab, and your daily
          outfit planner shows up here.
        </Text>
      ) : (
        <>
          <Text style={styles.ask}>What's it for?</Text>
          <Chips options={OCCASIONS} isOn={(o) => o === occasion} onPress={pickOccasion} />

          {pool.length === 0 && (
            <Text style={styles.hint}>
              Nothing in your closet is marked for this yet. Tap a piece in the
              Closet tab to say where you'd wear it.
            </Text>
          )}

          <View style={styles.slots}>
            {OUTFIT_SLOTS.map((slot) => {
              const item = outfit[slot];
              if (!item) return null;
              return (
                <View key={slot} style={styles.slotCard}>
                  {/* Boolean() for the same reason as in the Closet tab: an
                      empty string is falsy but still renders, and a text node
                      inside a View throws on native. */}
                  {Boolean(imageUrls[item.id]) && (
                    <Image
                      source={{ uri: imageUrls[item.id] }}
                      style={styles.slotImage}
                    />
                  )}
                  <View>
                    <Text style={styles.slotLabel}>{slot}</Text>
                    {Boolean(item.brand || item.color) && (
                      <Text style={styles.slotMeta}>
                        {[item.brand, item.color].filter(Boolean).join(' · ')}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>

          {/* With one item per category there is nothing to swap to, so the
              button is replaced rather than left there doing nothing. */}
          {reRollableSlots(pool) > 0 && (
            <Pressable style={styles.switchButton} onPress={switchItUp}>
              <Text style={styles.switchButtonText}>Switch it up</Text>
            </Pressable>
          )}
          {!occasion && reRollableSlots(items) === 0 && (
            <Text style={styles.hint}>
              Add a second top, bottom or pair of shoes and you can switch this
              outfit up.
            </Text>
          )}

          {occasion && (
            <View style={styles.shop}>
              <Text style={styles.shopTitle}>Need something for it?</Text>
              <Chips
                options={BUDGETS.map((b) => `Under $${b}`)}
                isOn={(label) => label === `Under $${budget}`}
                onPress={(label) => setBudget(Number(label.replace(/\D/g, '')))}
              />
              {(missing.length > 0 && missing.length < 3 ? missing : [undefined]).map((piece) => (
                <Pressable
                  key={piece ?? 'outfit'}
                  style={styles.shopButton}
                  onPress={() =>
                    openExternal(shoppingSearchUrl(budgetSearch(occasion, budget, piece)))
                  }
                >
                  <Text style={styles.shopButtonText}>
                    {piece ? `Find ${FIND[piece]}` : 'Find an outfit'}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  content: { padding: 16 },
  title: { fontSize: 24, fontWeight: '700', marginBottom: 12 },
  empty: { textAlign: 'center', color: '#666', marginTop: 48, paddingHorizontal: 24 },
  error: { color: '#d33', textAlign: 'center', marginBottom: 12 },
  ask: { fontWeight: '600', marginBottom: 8 },
  shop: { marginTop: 24, gap: 10, borderTopWidth: 1, borderTopColor: '#ddd', paddingTop: 18 },
  shopTitle: { fontSize: 16, fontWeight: '700' },
  shopButton: { borderWidth: 1, borderColor: '#111', borderRadius: 8, padding: 14, alignItems: 'center' },
  shopButtonText: { color: '#111', fontWeight: '600' },
  slots: { gap: 12, marginTop: 14 },
  slotCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
    borderRadius: 12,
    padding: 10,
    gap: 12,
  },
  slotImage: {
    width: 64,
    height: 64,
    borderRadius: 8,
    backgroundColor: '#e5e5e5',
  },
  slotLabel: { fontWeight: '700' },
  slotMeta: { color: '#666', fontSize: 12 },
  switchButton: {
    backgroundColor: '#111',
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  switchButtonText: { color: '#fff', fontWeight: '600' },
  hint: {
    color: '#666',
    textAlign: 'center',
    marginTop: 20,
    paddingHorizontal: 24,
    lineHeight: 20,
  },
});
