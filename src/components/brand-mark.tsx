import { StyleSheet, Text, View } from 'react-native';

type BrandMarkProps = {
  size?: number;
};

export function BrandMark({ size = 44 }: BrandMarkProps) {
  return (
    <View
      accessibilityLabel="BhonduAI logo"
      style={[
        styles.mark,
        {
          width: size,
          height: size,
          borderRadius: size * 0.36,
        },
      ]}>
      <Text style={[styles.letter, { fontSize: size * 0.4 }]}>b.</Text>
      <View
        style={[
          styles.dot,
          {
            width: size * 0.16,
            height: size * 0.16,
            borderRadius: size * 0.08,
            right: size * 0.08,
            top: size * 0.08,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mark: {
    backgroundColor: '#30203A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  letter: {
    color: '#FFF9F2',
    fontWeight: '900',
    letterSpacing: -1.5,
    marginTop: -2,
  },
  dot: {
    position: 'absolute',
    backgroundColor: '#F18C79',
  },
});
