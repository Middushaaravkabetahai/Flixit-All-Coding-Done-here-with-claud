import { Pressable, StyleSheet, Text, View } from 'react-native';

/** A wrapping row of pill buttons. */
export function Chips<T extends string>({
  options,
  isOn,
  onPress,
}: {
  options: readonly T[];
  isOn: (option: T) => boolean;
  onPress: (option: T) => void;
}) {
  return (
    <View style={styles.row}>
      {options.map((option) => (
        <Pressable
          key={option}
          onPress={() => onPress(option)}
          accessibilityRole="button"
          accessibilityState={{ selected: isOn(option) }}
          style={[styles.chip, isOn(option) && styles.on]}
        >
          <Text style={[styles.text, isOn(option) && styles.textOn]}>{option}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 20,
    paddingVertical: 7,
    paddingHorizontal: 14,
    backgroundColor: '#fff',
  },
  on: { backgroundColor: '#111', borderColor: '#111' },
  text: { color: '#111', fontSize: 13 },
  textOn: { color: '#fff' },
});
