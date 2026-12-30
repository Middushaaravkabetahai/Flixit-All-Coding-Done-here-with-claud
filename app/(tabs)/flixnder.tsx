import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SwipeCard, type SwipeCardHandle } from '../../src/components/SwipeCard';
import { useAuth } from '../../src/contexts/AuthContext';
import { STYLES } from '../../src/data/styles';
import { dealNext, likedStyles, type Swipe } from '../../src/lib/flixnder';
import { openExternal, shoppingSearchUrl } from '../../src/lib/openExternal';
import { getSwipes, recordSwipe } from '../../src/lib/swipes';

/** Swipe on kinds of clothes. What you like decides what's dealt next. */
export default function FlixnderScreen() {
  const { session } = useAuth();
  const userId = session?.user.id;
  const [swipes, setSwipes] = useState<Swipe[] | null>(null);
  // The ones dealt this time round. "Swipe again" clears it but keeps `swipes`.
  const [seen, setSeen] = useState<string[]>([]);
  const topCard = useRef<SwipeCardHandle>(null);

  useEffect(() => {
    if (!userId) return;
    let current = true;
    getSwipes(userId).then((saved) => {
      if (!current) return;
      setSwipes(saved);
      setSeen([...new Set(saved.map((swipe) => swipe.id))]);
    });
    return () => {
      current = false;
    };
  }, [userId]);

  if (!swipes) return <ActivityIndicator style={styles.loading} />;

  const deck = dealNext(STYLES, swipes, seen);
  const liked = likedStyles(STYLES, swipes);

  const handleSwipe = (direction: Swipe['direction']) => {
    const style = deck[0];
    if (!style) return;
    if (userId) recordSwipe(userId, style, direction);
    setSwipes([...swipes, { id: style.id, direction }]);
    setSeen([...seen, style.id]);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Flixnder</Text>
      <Text style={styles.subtitle}>Swipe right on what you like, left on what you don't.</Text>

      <View style={styles.deck}>
        {deck.length === 0 ? (
          <View style={styles.done}>
            <Text style={styles.doneTitle}>You've seen them all</Text>
            <Text style={styles.subtitle}>Changed your mind about something? Go again.</Text>
            <Pressable style={styles.again} onPress={() => setSeen([])}>
              <Text style={styles.againText}>Swipe again</Text>
            </Pressable>
          </View>
        ) : (
          deck
            .slice(0, 2)
            .map((style, i) => (
              <SwipeCard
                key={style.id}
                ref={i === 0 ? topCard : undefined}
                item={style}
                isTop={i === 0}
                onSwipe={handleSwipe}
              />
            ))
            .reverse()
        )}
      </View>

      {deck.length > 0 && (
        <View style={styles.buttons}>
          <Pressable
            style={[styles.round, styles.pass]}
            accessibilityRole="button"
            accessibilityLabel={`Pass on ${deck[0].title}`}
            onPress={() => topCard.current?.swipe('pass')}
          >
            <Text style={styles.roundText}>✕</Text>
          </Pressable>
          <Pressable
            style={[styles.round, styles.like]}
            accessibilityRole="button"
            accessibilityLabel={`Like ${deck[0].title}`}
            onPress={() => topCard.current?.swipe('like')}
          >
            <Text style={[styles.roundText, styles.likeText]}>♥</Text>
          </Pressable>
        </View>
      )}

      {liked.length > 0 && (
        <View>
          <Text style={styles.likedTitle}>You liked. Tap one to see prices online.</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.likedRow}
          >
            {liked.map((style) => (
              <Pressable
                key={style.id}
                style={[styles.likedItem, { backgroundColor: style.background }]}
                accessibilityRole="link"
                accessibilityLabel={`See prices for ${style.title}`}
                onPress={() => openExternal(shoppingSearchUrl(style.title))}
              >
                <Image source={style.image} style={styles.likedImage} resizeMode="contain" />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  loading: { flex: 1 },
  container: { flex: 1, paddingTop: 16, paddingBottom: 12, paddingHorizontal: 16 },
  title: { fontSize: 28, fontWeight: '800', color: '#18181b' },
  subtitle: { fontSize: 14, color: '#666', marginTop: 2 },
  deck: { flex: 1, marginTop: 14, width: '100%', maxWidth: 460, alignSelf: 'center' },
  done: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6 },
  doneTitle: { fontSize: 20, fontWeight: '700' },
  again: {
    backgroundColor: '#18181b',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 24,
    marginTop: 12,
  },
  againText: { color: '#fff', fontWeight: '600' },
  buttons: { flexDirection: 'row', justifyContent: 'center', gap: 24, paddingVertical: 12 },
  round: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: '#18181b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pass: { backgroundColor: '#fff' },
  like: { backgroundColor: '#18181b' },
  roundText: { fontSize: 24, color: '#18181b' },
  likeText: { color: '#fff' },
  likedTitle: { fontSize: 13, fontWeight: '600', color: '#18181b' },
  likedRow: { gap: 8, paddingTop: 8 },
  likedItem: { width: 56, height: 56, borderRadius: 12, padding: 4 },
  likedImage: { width: '100%', height: '100%' },
});
