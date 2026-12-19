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

export default function HistoryScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={styles.header}>
            <BrandMark size={42} />
            <View>
              <Text style={styles.eyebrow}>YOUR JOURNEY</Text>
              <Text style={styles.title}>History</Text>
            </View>
          </View>
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Text style={styles.emptyEmoji}>📖</Text>
            </View>
            <Text style={styles.emptyTitle}>No spirals on record. Yet.</Text>
            <Text style={styles.emptyText}>
              Your conversations will live here when chat history is available. Nothing is being
              saved behind your back.
            </Text>
            <View style={styles.privacyNote}>
              <Text style={styles.privacyStar}>✦</Text>
              <Text style={styles.privacyText}>Your privacy comes before a pretty timeline.</Text>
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
  emptyCard: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    marginTop: 27,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 25,
    backgroundColor: '#F0E9F5',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 19,
  },
  emptyEmoji: {
    fontSize: 31,
  },
  emptyTitle: {
    color: colors.plum,
    fontSize: 19,
    textAlign: 'center',
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 19,
    textAlign: 'center',
    marginTop: 9,
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 20,
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 13,
    backgroundColor: '#FAF6F0',
  },
  privacyStar: {
    color: '#9A7EAB',
    fontSize: 12,
  },
  privacyText: {
    color: colors.plum,
    fontSize: 10,
    fontWeight: '600',
    flexShrink: 1,
  },
});
