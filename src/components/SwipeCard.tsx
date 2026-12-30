import { useImperativeHandle, useRef, type Ref } from 'react';
import {
  Animated,
  Image,
  PanResponder,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type ImageSourcePropType,
} from 'react-native';
import type { Style, Swipe } from '../lib/flixnder';

type Direction = Swipe['direction'];
export type SwipeCardHandle = { swipe: (direction: Direction) => void };

type Props = {
  item: Style & { background: string; image: ImageSourcePropType };
  onSwipe: (direction: Direction) => void;
  isTop: boolean;
  /** Lets the buttons under the deck throw the top card. */
  ref?: Ref<SwipeCardHandle>;
};

export function SwipeCard({ item, onSwipe, isTop, ref }: Props) {
  const { width } = useWindowDimensions();
  const threshold = width * 0.25;
  const pan = useRef(new Animated.ValueXY()).current;
  const gone = useRef(false);

  const fly = (direction: Direction, y = 0) => {
    // A second tap while the card is leaving would swipe the one under it.
    if (gone.current) return;
    gone.current = true;
    Animated.timing(pan, {
      toValue: { x: direction === 'like' ? width * 1.2 : -width * 1.2, y },
      duration: 200,
      useNativeDriver: false,
    }).start(() => onSwipe(direction));
  };
  useImperativeHandle(ref, () => ({ swipe: fly }));

  // The responder is made once, so it has to reach this render's values.
  const release = useRef<(dx: number, dy: number) => void>(() => {});
  release.current = (dx, dy) => {
    if (Math.abs(dx) > threshold) {
      fly(dx > 0 ? 'like' : 'pass', dy);
    } else {
      Animated.spring(pan, { toValue: { x: 0, y: 0 }, useNativeDriver: false }).start();
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => Math.abs(gesture.dx) > 5,
      onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, { dx, dy }) => release.current(dx, dy),
      onPanResponderTerminate: () => release.current(0, 0),
    })
  ).current;

  const rotate = pan.x.interpolate({
    inputRange: [-width / 2, 0, width / 2],
    outputRange: ['-10deg', '0deg', '10deg'],
  });
  const likeOpacity = pan.x.interpolate({
    inputRange: [10, threshold],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  });
  const nopeOpacity = pan.x.interpolate({
    inputRange: [-threshold, -10],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  return (
    <Animated.View
      style={[
        styles.card,
        { backgroundColor: item.background },
        isTop && {
          transform: [{ translateX: pan.x }, { translateY: pan.y }, { rotate }],
        },
      ]}
      {...(isTop ? panResponder.panHandlers : {})}
    >
      <Image source={item.image} style={styles.image} resizeMode="contain" />

      {isTop && (
        <>
          <Animated.View style={[styles.badge, styles.likeBadge, { opacity: likeOpacity }]}>
            <Text style={styles.badgeText}>LIKE</Text>
          </Animated.View>
          <Animated.View style={[styles.badge, styles.nopeBadge, { opacity: nopeOpacity }]}>
            <Text style={styles.badgeText}>NOPE</Text>
          </Animated.View>
        </>
      )}

      <View style={styles.info}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.category}>{item.category}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    ...StyleSheet.absoluteFill,
    borderRadius: 24,
    overflow: 'hidden',
  },
  image: { flex: 1, width: '88%', alignSelf: 'center' },
  info: { padding: 20, gap: 2 },
  title: { fontSize: 24, fontWeight: '800', color: '#18181b' },
  category: { fontSize: 15, color: '#18181b' },
  badge: {
    position: 'absolute',
    top: 24,
    borderRadius: 10,
    paddingVertical: 6,
    paddingHorizontal: 14,
    backgroundColor: '#18181b',
  },
  likeBadge: { left: 20, transform: [{ rotate: '-12deg' }] },
  nopeBadge: { right: 20, transform: [{ rotate: '12deg' }] },
  badgeText: { fontSize: 22, fontWeight: '800', color: '#fff' },
});
