import { router } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  colors,
  MASCOTS,
  PERSONALITY_META,
  type PersonalityMode,
} from '@/constants/theme';
import { useAuth } from '@/providers/auth-provider';

const moods = [
  { label: 'Overthinking', emoji: '🌀' },
  { label: 'Angry', emoji: '🔥' },
  { label: 'Sad', emoji: '🌧️' },
  { label: 'Anxious', emoji: '🫧' },
  { label: 'Confused', emoji: '🤔' },
  { label: 'Just bored', emoji: '🫠' },
];

const personalityCopy = {
  funny: {
    headline: "What's cooking in that overthinking brain?",
    description: 'Bring the messy version. We’ll sort through it with a little wit.',
    badge: 'THE FUNNY IS READY',
    imageLabel: 'The Funny panda with sunglasses and a megaphone',
    gradient: ['#32115A', '#1B0A30', '#32120F'],
  },
  chaotic: {
    headline: 'Need a dramatic reality check?',
    description: 'Big energy, honest perspective, and absolutely no sugar-coating.',
    badge: 'THE CHAOTIC IS READY',
    imageLabel: 'The Chaotic panda with a burning phone and airhorn',
    gradient: ['#451A12', '#24102F', '#411324'],
  },
  playful: {
    headline: 'Want to talk it through?',
    description: 'Chill vibes, gentle teasing, and support without the judgment.',
    badge: 'THE PLAYFUL IS READY',
    imageLabel: 'The Playful panda with a phone and U MAD sign',
    gradient: ['#352050', '#1A1234', '#292044'],
  },
} as const;

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [selectedPersonality, setSelectedPersonality] = useState<PersonalityMode>('funny');
  const activeCopy = personalityCopy[selectedPersonality];

  function openChat(personality: PersonalityMode) {
    router.push({
      pathname: '/chat',
      params: {
        ...(selectedMood ? { mood: selectedMood } : {}),
        mode: personality,
      },
    });
  }

  function handleLogout() {
    void logout().catch((error: unknown) => {
      console.error('Could not clear the saved login session:', error);
    });
  }

  return (
    <LinearGradient colors={[colors.bgDeep, colors.bgMid, colors.bgDeep]} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <StatusBar style="light" />
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}>
          <View style={styles.content}>
            <View style={styles.topRow}>
              <View style={styles.greetingCopy}>
                <Text style={styles.eyebrow}>BHONDUAI · YOUR SPACE</Text>
                <Text style={styles.greeting}>Hey, overthinker.</Text>
                <Text style={styles.greetingSub}>Back again?</Text>
              </View>
              <View style={styles.avatarRing}>
                <Image
                  source={MASCOTS.playful}
                  resizeMode="contain"
                  accessibilityLabel="The Playful panda"
                  style={styles.greetingAvatar}
                />
              </View>
            </View>

            <View style={styles.accountBar}>
              <Text numberOfLines={1} style={styles.accountName}>
                {user?.name}
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={handleLogout}
                style={({ pressed }) => [styles.logoutButton, pressed && styles.pressed]}>
                <Text style={styles.logoutText}>LOG OUT</Text>
              </Pressable>
            </View>

            <View style={styles.personalitySection}>
              <Text style={styles.personalitySectionLabel}>PICK YOUR BHONDU</Text>
              <View style={styles.personalitySwitcher}>
                {(['funny', 'chaotic', 'playful'] as const).map((personality) => {
                  const selected = selectedPersonality === personality;
                  const accent = PERSONALITY_META[personality].accent;
                  return (
                    <Pressable
                      accessibilityRole="tab"
                      accessibilityState={{ selected }}
                      key={personality}
                      onPress={() => setSelectedPersonality(personality)}
                      style={({ pressed }) => [
                        styles.personalityTab,
                        selected && { backgroundColor: `${accent}20`, borderColor: accent },
                        pressed && styles.pressed,
                      ]}>
                      <Image
                        source={MASCOTS[personality]}
                        resizeMode="contain"
                        accessibilityElementsHidden
                        importantForAccessibility="no"
                        style={styles.personalityTabMascot}
                      />
                      <Text
                        numberOfLines={1}
                        style={[styles.personalityTabText, selected && { color: accent }]}>
                        {PERSONALITY_META[personality].label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text
                style={[
                  styles.personalityDescription,
                  { color: PERSONALITY_META[selectedPersonality].accent },
                ]}>
                {PERSONALITY_META[selectedPersonality].description}
              </Text>
            </View>

            <LinearGradient
              colors={activeCopy.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.chatCard}>
              <View style={styles.chatCopy}>
                <View style={styles.cardLabel}>
                  <View
                    style={[
                      styles.labelDot,
                      { backgroundColor: PERSONALITY_META[selectedPersonality].accent },
                    ]}
                  />
                  <Text style={styles.cardEyebrow}>{activeCopy.badge}</Text>
                </View>
                <Text style={styles.chatTitle}>{activeCopy.headline}</Text>
                <Text style={styles.chatDescription}>{activeCopy.description}</Text>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => openChat(selectedPersonality)}
                  style={({ pressed }) => [styles.chatButtonOuter, pressed && styles.pressed]}>
                  <LinearGradient
                    colors={[colors.purpleGlow, colors.orangeNeon]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.chatButton}>
                    <Text style={styles.chatButtonText}>TALK TO BHONDU →</Text>
                  </LinearGradient>
                </Pressable>
              </View>
              <Image
                source={MASCOTS[selectedPersonality]}
                resizeMode="contain"
                accessibilityLabel={activeCopy.imageLabel}
                style={styles.funnyMascot}
              />
            </LinearGradient>

            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionTitle}>Mood check-in</Text>
                <Text style={styles.sectionSubtitle}>Pick the vibe. No wrong answers.</Text>
              </View>
              <Text style={styles.sectionMark}>01 / 02</Text>
            </View>
            <View style={styles.moodGrid}>
              {moods.map((mood) => {
                const selected = selectedMood === mood.label;
                return (
                  <Pressable
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    key={mood.label}
                    onPress={() => setSelectedMood(selected ? null : mood.label)}
                    style={({ pressed }) => [
                      styles.moodChip,
                      selected && styles.moodChipSelected,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={styles.moodEmoji}>{mood.emoji}</Text>
                    <Text style={[styles.moodLabel, selected && styles.moodLabelSelected]}>
                      {mood.label}
                    </Text>
                    {selected ? <Text style={styles.moodCheck}>✓</Text> : null}
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.sectionHeading}>
              <View>
                <Text style={styles.sectionTitle}>Daily Reality Check</Text>
                <Text style={styles.sectionSubtitle}>A little truth, with a lot of heart.</Text>
              </View>
              <Text style={styles.sectionMark}>02 / 02</Text>
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => openChat('chaotic')}
              style={({ pressed }) => [styles.realityCard, pressed && styles.pressed]}>
              <View style={styles.realityCopy}>
                <Text style={styles.realityEyebrow}>
                  {PERSONALITY_META.chaotic.label.toUpperCase()} SAYS
                </Text>
                <Text style={styles.realityTitle}>
                  Your brain is not a reliable narrator after midnight.
                </Text>
                <Text style={styles.realityAction}>GET A REALITY CHECK →</Text>
              </View>
              <Image
                source={MASCOTS.chaotic}
                resizeMode="contain"
                accessibilityLabel="The Chaotic panda with a burning phone"
                style={styles.chaoticMascot}
              />
            </Pressable>
            <Text style={styles.footer}>No shame. No judgment. Just BhonduAI.</Text>
          </View>
        </ScrollView>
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
  scrollContent: {
    alignItems: 'center',
    paddingBottom: 26,
  },
  content: {
    width: '100%',
    maxWidth: 600,
    paddingHorizontal: 20,
    paddingTop: 13,
  },
  topRow: {
    minHeight: 92,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 19,
  },
  accountBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: -13,
    marginBottom: 12,
  },
  accountName: {
    flexShrink: 1,
    color: colors.lavender,
    fontSize: 10,
    fontWeight: '700',
  },
  logoutButton: {
    minHeight: 30,
    justifyContent: 'center',
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#24103A',
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
  },
  logoutText: {
    color: colors.lavender,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  greetingCopy: {
    flex: 1,
    minWidth: 0,
    paddingRight: 8,
  },
  eyebrow: {
    color: colors.lavender,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1.15,
    marginBottom: 7,
  },
  greeting: {
    color: colors.white,
    fontSize: 26,
    lineHeight: 31,
    fontWeight: '900',
    letterSpacing: -0.7,
  },
  greetingSub: {
    color: colors.yellowAccent,
    fontSize: 23,
    lineHeight: 29,
    fontWeight: '800',
  },
  avatarRing: {
    width: 76,
    height: 76,
    borderRadius: 27,
    overflow: 'hidden',
    backgroundColor: colors.bgCard,
    borderColor: colors.bgCardBorder,
    borderWidth: 1,
  },
  greetingAvatar: {
    width: '100%',
    height: '100%',
  },
  personalitySection: {
    marginBottom: 13,
  },
  personalitySectionLabel: {
    color: '#A990BC',
    fontSize: 9,
    lineHeight: 13,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 2,
  },
  personalitySwitcher: {
    flexDirection: 'row',
    gap: 7,
  },
  personalityTab: {
    flex: 1,
    minWidth: 0,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingHorizontal: 5,
    borderRadius: 14,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
  },
  personalityTabMascot: {
    width: 29,
    height: 34,
  },
  personalityTabText: {
    flexShrink: 1,
    color: '#DED0E9',
    fontSize: 10,
    fontWeight: '800',
  },
  personalityDescription: {
    fontSize: 10,
    lineHeight: 15,
    fontWeight: '800',
    marginTop: 6,
    marginLeft: 2,
  },
  chatCard: {
    minHeight: 256,
    borderRadius: 25,
    paddingHorizontal: 19,
    paddingVertical: 19,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
    marginBottom: 27,
  },
  chatCopy: {
    width: '72%',
    zIndex: 1,
  },
  cardLabel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginBottom: 13,
  },
  labelDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: colors.yellowAccent,
  },
  cardEyebrow: {
    color: '#E4CFFF',
    fontSize: 9,
    lineHeight: 13,
    fontWeight: '900',
    letterSpacing: 0.85,
  },
  chatTitle: {
    color: colors.white,
    fontSize: 22,
    lineHeight: 27,
    fontWeight: '900',
    letterSpacing: -0.55,
  },
  chatDescription: {
    color: '#D5C5E5',
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
  },
  chatButtonOuter: {
    alignSelf: 'flex-start',
    marginTop: 17,
    borderRadius: 13,
    overflow: 'hidden',
  },
  chatButton: {
    minHeight: 43,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  chatButtonText: {
    color: colors.white,
    fontSize: 11,
    lineHeight: 15,
    fontWeight: '900',
    letterSpacing: 0.35,
  },
  funnyMascot: {
    position: 'absolute',
    right: -13,
    bottom: -3,
    width: '48%',
    height: 204,
  },
  sectionHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionTitle: {
    color: colors.white,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '900',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    color: colors.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  sectionMark: {
    color: '#9F83B7',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.6,
    paddingBottom: 2,
  },
  moodGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: 9,
    marginBottom: 25,
  },
  moodChip: {
    width: '48.5%',
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 11,
    borderRadius: 15,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
  },
  moodChipSelected: {
    backgroundColor: '#30114D',
    borderColor: colors.purpleNeon,
  },
  moodEmoji: {
    fontSize: 17,
  },
  moodLabel: {
    flex: 1,
    color: '#E9DFF1',
    fontSize: 12,
    fontWeight: '700',
  },
  moodLabelSelected: {
    color: colors.white,
  },
  moodCheck: {
    color: colors.lavender,
    fontSize: 13,
    fontWeight: '900',
  },
  realityCard: {
    minHeight: 166,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    borderRadius: 21,
    paddingLeft: 17,
    paddingVertical: 14,
    backgroundColor: '#23102F',
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
  },
  realityCopy: {
    flex: 1,
    zIndex: 1,
    paddingRight: 0,
  },
  realityEyebrow: {
    color: colors.orangeNeon,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.8,
  },
  realityTitle: {
    color: colors.white,
    fontSize: 16,
    lineHeight: 21,
    fontWeight: '800',
    marginTop: 7,
  },
  realityAction: {
    color: colors.lavender,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.5,
    marginTop: 12,
  },
  chaoticMascot: {
    width: 123,
    height: 148,
    marginLeft: -7,
    alignSelf: 'flex-end',
  },
  footer: {
    color: '#8E779F',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 18,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.985 }],
  },
});
