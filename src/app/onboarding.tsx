import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  colors,
  MASCOTS,
  PERSONALITY_META,
  type PersonalityMode,
} from '@/constants/theme';

const ONBOARDING_KEY = 'bhonduai.onboarding-complete';

const steps: {
  personality: PersonalityMode;
  title: string;
  description: string;
  accent: string;
}[] = [
  {
    personality: 'funny',
    title: 'The Funny',
    description: 'Sarcasm, wit, and a tiny reality check—served with affection.',
    accent: colors.purpleNeon,
  },
  {
    personality: 'chaotic',
    title: 'The Chaotic',
    description: 'Big feelings get big energy. We bring the dramatic reality check.',
    accent: colors.orangeNeon,
  },
  {
    personality: 'playful',
    title: 'The Playful',
    description: 'Friendly teasing, soft landings, and support when you need it.',
    accent: colors.yellowAccent,
  },
];

export default function OnboardingScreen() {
  const { width, height } = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const [completionError, setCompletionError] = useState<string | null>(null);
  const heroHeight = Math.min(400, Math.max(270, height * 0.4));

  async function completeOnboarding() {
    if (isSaving) {
      return;
    }

    setIsSaving(true);
    setCompletionError(null);
    try {
      await AsyncStorage.setItem(ONBOARDING_KEY, 'true');
      router.replace('/home');
    } catch (error: unknown) {
      console.error('Could not save onboarding status:', error);
      setCompletionError('Your progress could not be saved. Tap below to continue anyway.');
      setIsSaving(false);
    }
  }

  function goNext() {
    if (stepIndex === steps.length - 1) {
      void completeOnboarding();
      return;
    }

    const nextIndex = stepIndex + 1;
    setStepIndex(nextIndex);
    scrollRef.current?.scrollTo({ x: nextIndex * width, y: 0, animated: true });
  }

  return (
    <LinearGradient colors={[colors.bgDeep, colors.bgMid, colors.bgDeep]} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        <View style={styles.header}>
          <Text style={styles.brand}>MEET YOUR MOODS</Text>
          {completionError ? null : (
            <Pressable
              accessibilityRole="button"
              onPress={() => void completeOnboarding()}
              style={({ pressed }) => [styles.skipButton, pressed && styles.pressed]}>
              <Text style={styles.skipText}>Skip</Text>
            </Pressable>
          )}
        </View>
        <ScrollView
          ref={scrollRef}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={(event) => {
            setStepIndex(Math.round(event.nativeEvent.contentOffset.x / width));
          }}>
          {steps.map((step) => (
            <View key={step.personality} style={[styles.slide, { width }]}>
              <View style={styles.personalityPill}>
                <View style={[styles.pillDot, { backgroundColor: step.accent }]} />
                <Text style={[styles.pillText, { color: step.accent }]}>
                  {PERSONALITY_META[step.personality].label.toUpperCase()}
                </Text>
              </View>
              <Image
                source={MASCOTS[step.personality]}
                resizeMode="contain"
                accessibilityLabel={`${step.title} panda mascot`}
                style={[styles.mascot, { height: heroHeight }]}
              />
              <Text style={styles.title}>{step.title}</Text>
              <Text style={styles.description}>{step.description}</Text>
            </View>
          ))}
        </ScrollView>
        <View style={styles.footer}>
          <View style={styles.dots}>
            {steps.map((step, index) => (
              <View
                key={step.personality}
                style={[styles.dot, index === stepIndex && styles.dotActive]}
              />
            ))}
          </View>
          {completionError ? (
            <Text style={styles.errorText} accessibilityRole="alert">
              {completionError}
            </Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            disabled={isSaving}
            onPress={completionError ? () => router.replace('/home') : goNext}
            style={({ pressed }) => [styles.nextButton, pressed && styles.pressed]}>
            <LinearGradient
              colors={[colors.purpleGlow, colors.orangeNeon]}
              start={{ x: 0, y: 0.5 }}
              end={{ x: 1, y: 0.5 }}
              style={styles.nextGradient}>
              <Text style={styles.nextText}>
                {completionError
                  ? 'CONTINUE WITHOUT SAVING'
                  : stepIndex === steps.length - 1
                    ? "LET'S GO"
                    : 'NEXT'}
              </Text>
              <Text style={styles.nextArrow}>→</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradient: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 22,
    paddingTop: 8,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brand: {
    color: colors.lavender,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.7,
  },
  skipButton: {
    position: 'absolute',
    right: 22,
    padding: 8,
  },
  skipText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: '700',
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 27,
  },
  personalityPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
  },
  pillDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  pillText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  mascot: {
    width: '100%',
    maxWidth: 390,
    marginTop: 8,
  },
  title: {
    color: colors.white,
    fontSize: 29,
    lineHeight: 36,
    fontWeight: '900',
    textAlign: 'center',
    marginTop: 5,
  },
  description: {
    color: colors.muted,
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
    maxWidth: 330,
    marginTop: 8,
  },
  footer: {
    paddingHorizontal: 22,
    paddingBottom: 12,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 7,
    marginBottom: 17,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#58436B',
  },
  dotActive: {
    width: 22,
    backgroundColor: colors.purpleNeon,
  },
  errorText: {
    color: '#FFD1C2',
    fontSize: 12,
    lineHeight: 17,
    textAlign: 'center',
    marginBottom: 10,
  },
  nextButton: {
    overflow: 'hidden',
    borderRadius: 17,
    shadowColor: colors.purpleGlow,
    shadowOpacity: 0.36,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  nextGradient: {
    minHeight: 57,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  nextText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
  },
  nextArrow: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.985 }],
  },
});
