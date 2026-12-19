import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BrandMark } from '@/components/brand-mark';

const colors = {
  cream: '#FAF6F0',
  white: '#FFFFFF',
  plum: '#30203A',
  ink: '#29202F',
  muted: '#857B89',
  border: '#EEE8E2',
};

export default function ProfileScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={styles.header}>
            <BrandMark size={42} />
            <View>
              <Text style={styles.eyebrow}>YOUR CORNER OF THE CHAOS</Text>
              <Text style={styles.title}>Profile</Text>
            </View>
          </View>
          <View style={styles.profileCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>b.</Text>
            </View>
            <Text style={styles.profileTitle}>A work in progress. Like all of us.</Text>
            <Text style={styles.profileText}>
              Personal settings and account details will show up here when they&apos;re ready.
              No pretending they exist before they do.
            </Text>
          </View>
          <View style={styles.valuesCard}>
            <Text style={styles.valuesEyebrow}>THE BHONDUAI PROMISE</Text>
            <View style={styles.valueRow}>
              <Text style={styles.valueIcon}>♡</Text>
              <Text style={styles.valueText}>Kind honesty, never shame.</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.valueRow}>
              <Text style={styles.valueIcon}>✦</Text>
              <Text style={styles.valueText}>Humour that punches up, not at you.</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.valueRow}>
              <Text style={styles.valueIcon}>◎</Text>
              <Text style={styles.valueText}>Your feelings deserve real care.</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.cream,
  },
  scrollContent: {
    alignItems: 'center',
    flexGrow: 1,
  },
  content: {
    width: '100%',
    maxWidth: 560,
    paddingHorizontal: 22,
    paddingTop: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  eyebrow: {
    color: colors.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
  },
  title: {
    color: colors.ink,
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  profileCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    padding: 24,
  },
  avatar: {
    width: 76,
    height: 76,
    borderRadius: 27,
    backgroundColor: colors.plum,
    justifyContent: 'center',
    alignItems: 'center',
    transform: [{ rotate: '-4deg' }],
  },
  avatarText: {
    color: '#FFF9F2',
    fontSize: 31,
    fontWeight: '900',
    letterSpacing: -2,
  },
  profileTitle: {
    color: colors.plum,
    fontSize: 18,
    lineHeight: 23,
    fontWeight: '800',
    letterSpacing: -0.4,
    textAlign: 'center',
    marginTop: 19,
  },
  profileText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 8,
  },
  valuesCard: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 21,
    paddingHorizontal: 17,
    paddingVertical: 18,
    marginTop: 14,
  },
  valuesEyebrow: {
    color: '#A184B0',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 7,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 12,
  },
  valueIcon: {
    color: colors.plum,
    fontSize: 17,
    width: 23,
    textAlign: 'center',
  },
  valueText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
});
