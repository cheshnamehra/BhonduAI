import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand-mark';
import { colors, MASCOTS } from '@/constants/theme';
import { useAuth } from '@/providers/auth-provider';
import type { AuthGender } from '@/services/api';

type AuthMode = 'login' | 'signup';

const genderOptions: { label: string; value: AuthGender }[] = [
  { label: 'Male', value: 'male' },
  { label: 'Female', value: 'female' },
  { label: 'Non-binary', value: 'non_binary' },
  { label: 'Prefer not to say', value: 'prefer_not_to_say' },
];

export default function AuthScreen() {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [gender, setGender] = useState<AuthGender>('prefer_not_to_say');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (isSubmitting) {
      return;
    }
    if (!email.trim() || !password || (mode === 'signup' && !name.trim())) {
      setError('Please complete all required fields.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await signup(name.trim(), email.trim(), password, gender);
      }
    } catch (requestError: unknown) {
      console.error('[BhonduAI] Login/signup request failed:', requestError);
      setError(
        requestError instanceof Error
          ? requestError.message
          : 'We could not complete that request. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setError(null);
  }

  return (
    <LinearGradient
      colors={[colors.bgDeep, colors.bgMid, colors.bgDeep]}
      locations={[0, 0.55, 1]}
      style={styles.gradient}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        <KeyboardAvoidingView
          style={styles.keyboardLayout}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            <View style={styles.content}>
              <View style={styles.brandRow}>
                <BrandMark size={46} />
                <View>
                  <Text style={styles.brandName}>BhonduAI</Text>
                  <Text style={styles.brandTagline}>YOUR SPACE, NO JUDGMENT</Text>
                </View>
              </View>

              <Image
                source={MASCOTS.playful}
                resizeMode="contain"
                accessibilityLabel="The Playful panda"
                style={styles.mascot}
              />
              <Text style={styles.title}>
                {mode === 'login' ? 'Good to see you again.' : 'Let’s get to know you.'}
              </Text>
              <Text style={styles.subtitle}>
                {mode === 'login'
                  ? 'Your feelings are still welcome here.'
                  : 'A little context helps Bhondu get your vibe.'}
              </Text>

              <View style={styles.authCard}>
                <View style={styles.modeToggle}>
                  {(['login', 'signup'] as const).map((nextMode) => {
                    const selected = mode === nextMode;
                    return (
                      <Pressable
                        accessibilityRole="tab"
                        accessibilityState={{ selected }}
                        key={nextMode}
                        onPress={() => changeMode(nextMode)}
                        style={[styles.modeButton, selected && styles.modeButtonSelected]}>
                        <Text style={[styles.modeText, selected && styles.modeTextSelected]}>
                          {nextMode === 'login' ? 'Log In' : 'Sign Up'}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>

                {mode === 'signup' ? (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>NAME</Text>
                    <TextInput
                      accessibilityLabel="Name"
                      autoCapitalize="words"
                      autoComplete="name"
                      editable={!isSubmitting}
                      maxLength={100}
                      onChangeText={setName}
                      placeholder="What should we call you?"
                      placeholderTextColor="#A18EAF"
                      returnKeyType="next"
                      style={styles.input}
                      value={name}
                    />
                  </View>
                ) : null}

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>EMAIL</Text>
                  <TextInput
                    accessibilityLabel="Email"
                    autoCapitalize="none"
                    autoComplete="email"
                    editable={!isSubmitting}
                    keyboardType="email-address"
                    onChangeText={setEmail}
                    placeholder="you@example.com"
                    placeholderTextColor="#A18EAF"
                    returnKeyType="next"
                    style={styles.input}
                    textContentType="emailAddress"
                    value={email}
                  />
                </View>

                <View style={styles.fieldGroup}>
                  <Text style={styles.fieldLabel}>PASSWORD</Text>
                  <TextInput
                    accessibilityLabel="Password"
                    autoCapitalize="none"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    editable={!isSubmitting}
                    onChangeText={setPassword}
                    onSubmitEditing={() => void submit()}
                    placeholder="At least 8 characters"
                    placeholderTextColor="#A18EAF"
                    returnKeyType="done"
                    secureTextEntry
                    style={styles.input}
                    textContentType={mode === 'login' ? 'password' : 'newPassword'}
                    value={password}
                  />
                </View>

                {mode === 'signup' ? (
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>HOW SHOULD BHONDU ADDRESS YOU?</Text>
                    <View style={styles.genderOptions}>
                      {genderOptions.map((option) => {
                        const selected = gender === option.value;
                        return (
                          <Pressable
                            accessibilityRole="radio"
                            accessibilityState={{ selected }}
                            key={option.value}
                            onPress={() => setGender(option.value)}
                            style={[styles.genderPill, selected && styles.genderPillSelected]}>
                            <Text
                              style={[
                                styles.genderText,
                                selected && styles.genderTextSelected,
                              ]}>
                              {option.label}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </View>
                ) : null}

                {error ? (
                  <Text style={styles.errorText} accessibilityRole="alert">
                    {error}
                  </Text>
                ) : null}

                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ disabled: isSubmitting }}
                  disabled={isSubmitting}
                  onPress={() => void submit()}
                  style={({ pressed }) => [
                    styles.submitButton,
                    pressed && !isSubmitting && styles.pressed,
                  ]}>
                  <LinearGradient
                    colors={[colors.purpleGlow, '#D626C2', colors.orangeNeon]}
                    start={{ x: 0, y: 0.5 }}
                    end={{ x: 1, y: 0.5 }}
                    style={styles.submitGradient}>
                    {isSubmitting ? (
                      <ActivityIndicator color={colors.white} />
                    ) : (
                      <Text style={styles.submitText}>
                        {mode === 'login' ? 'LOG IN' : 'CREATE ACCOUNT'}
                      </Text>
                    )}
                  </LinearGradient>
                </Pressable>
              </View>
              <Text style={styles.footer}>No shame. No judgment. Just BhonduAI.</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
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
  keyboardLayout: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 18,
  },
  content: {
    width: '100%',
    maxWidth: 470,
    paddingHorizontal: 22,
    alignItems: 'center',
  },
  brandRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  brandName: {
    color: colors.white,
    fontSize: 19,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  brandTagline: {
    color: colors.lavender,
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: 3,
  },
  mascot: {
    width: 112,
    height: 112,
    marginTop: 12,
    marginBottom: 2,
  },
  title: {
    color: colors.white,
    fontSize: 24,
    lineHeight: 30,
    fontWeight: '900',
    letterSpacing: -0.6,
    textAlign: 'center',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 17,
  },
  authCard: {
    width: '100%',
    padding: 16,
    borderRadius: 23,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
  },
  modeToggle: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 14,
    backgroundColor: '#0F041C',
    marginBottom: 16,
  },
  modeButton: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
  },
  modeButtonSelected: {
    backgroundColor: '#3A1760',
    borderWidth: 1,
    borderColor: colors.purpleNeon,
  },
  modeText: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '800',
  },
  modeTextSelected: {
    color: colors.white,
  },
  fieldGroup: {
    marginBottom: 13,
  },
  fieldLabel: {
    color: colors.lavender,
    fontSize: 9,
    lineHeight: 13,
    fontWeight: '900',
    letterSpacing: 0.75,
    marginBottom: 6,
    marginLeft: 2,
  },
  input: {
    minHeight: 47,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
    backgroundColor: '#10051D',
    paddingHorizontal: 13,
    color: colors.white,
    fontSize: 14,
  },
  genderOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  genderPill: {
    minHeight: 36,
    justifyContent: 'center',
    borderRadius: 18,
    paddingHorizontal: 11,
    backgroundColor: '#10051D',
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
  },
  genderPillSelected: {
    backgroundColor: '#3A1760',
    borderColor: colors.purpleNeon,
  },
  genderText: {
    color: '#D5C5E5',
    fontSize: 10,
    fontWeight: '700',
  },
  genderTextSelected: {
    color: colors.white,
  },
  errorText: {
    color: '#FFD1C2',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  submitButton: {
    overflow: 'hidden',
    borderRadius: 14,
    marginTop: 2,
  },
  submitGradient: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  footer: {
    color: '#8E779F',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 17,
  },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
});
