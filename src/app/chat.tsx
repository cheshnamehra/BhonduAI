import { useLocalSearchParams } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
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
import { useChatSession } from '@/providers/chat-provider';
import type { ChatMessage } from '@/providers/chat-provider';

function isPersonalityMode(value: string | undefined): value is PersonalityMode {
  return value === 'funny' || value === 'chaotic' || value === 'playful';
}

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';
  const personality = message.mode ?? 'funny';

  if (isUser) {
    return (
      <View style={[styles.messageRow, styles.userMessageRow]}>
        <View style={styles.userMessageContent}>
          <Text style={[styles.messageSender, styles.userMessageSender]}>YOU</Text>
          <View style={[styles.messageBubble, styles.userBubble]}>
            <Text style={[styles.messageText, styles.userMessageText]} selectable>
              {message.text}
            </Text>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.messageRow}>
      <Image
        source={MASCOTS[personality]}
        resizeMode="contain"
        accessibilityLabel={`${PERSONALITY_META[personality].label} avatar`}
        style={styles.messageAvatar}
      />
      <View style={styles.assistantMessageContent}>
        <Text style={styles.messageSender}>
          {message.isSafety ? 'GENTLE SUPPORT' : PERSONALITY_META[personality].label.toUpperCase()}
        </Text>
        <View style={[styles.messageBubble, styles.assistantBubble]}>
          <Text style={styles.messageText} selectable>
            {message.text}
          </Text>
        </View>
      </View>
    </View>
  );
}

export default function ChatScreen() {
  const params = useLocalSearchParams<{ mood?: string; mode?: string }>();
  const mood = typeof params.mood === 'string' ? params.mood : undefined;
  const activeMode = isPersonalityMode(params.mode) ? params.mode : 'funny';
  const {
    messagesByMode,
    isGeneratingByMode,
    errorByMode,
    connectionStatus,
    hasPendingRetryByMode,
    sendMessage,
    retryLastMessage,
    retryConnection,
  } = useChatSession();
  const messages = messagesByMode[activeMode];
  const isGenerating = isGeneratingByMode[activeMode];
  const error = errorByMode[activeMode];
  const hasPendingRetry = hasPendingRetryByMode[activeMode];
  const [draft, setDraft] = useState('');
  const messageListRef = useRef<ScrollViewInstance>(null);
  const latestMessage = messages[messages.length - 1];
  const activeLabel = latestMessage?.role === 'assistant' && latestMessage.isSafety
    ? 'Gentle support mode'
    : PERSONALITY_META[activeMode].label;
  const canSend = draft.trim().length > 0 && !isGenerating && !hasPendingRetry;

  function handleSend() {
    if (!canSend) {
      return;
    }

    if (sendMessage(draft, mood ?? '', activeMode)) {
      setDraft('');
      Keyboard.dismiss();
    }
  }

  return (
    <LinearGradient colors={[colors.bgDeep, colors.bgMid, colors.bgDeep]} style={styles.gradient}>
      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <StatusBar style="light" />
        <KeyboardAvoidingView
          style={styles.keyboardLayout}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.screen}>
            <View style={styles.header}>
              <Image
                source={MASCOTS[activeMode]}
                resizeMode="contain"
                accessibilityLabel={`${activeLabel} mascot`}
                style={styles.headerAvatar}
              />
              <View style={styles.headerCopy}>
                <Text style={styles.eyebrow}>BHONDUAI · {activeLabel.toUpperCase()}</Text>
                <Text style={styles.title}>Let it out.</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  connectionStatus === 'offline' ? 'Retry backend connection' : 'Backend status'
                }
                disabled={connectionStatus !== 'offline'}
                onPress={retryConnection}
                style={styles.connectionBadge}>
                <View
                  style={[
                    styles.connectionBadgeDot,
                    connectionStatus === 'live' && styles.connectionBadgeDotLive,
                    connectionStatus === 'checking' && styles.connectionBadgeDotChecking,
                  ]}
                />
                <Text style={styles.connectionBadgeText}>
                  {connectionStatus === 'live'
                    ? 'LIVE'
                    : connectionStatus === 'checking'
                      ? 'CONNECTING'
                      : 'OFFLINE'}
                </Text>
              </Pressable>
            </View>

            <ScrollView
              ref={messageListRef}
              style={styles.messageList}
              contentContainerStyle={[
                styles.messageListContent,
                messages.length === 0 && styles.emptyMessageList,
              ]}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
              showsVerticalScrollIndicator={false}
              onContentSizeChange={() => messageListRef.current?.scrollToEnd({ animated: true })}>
              {messages.length === 0 ? (
                <View style={styles.welcomeCard}>
                  <Image
                    source={MASCOTS[activeMode]}
                    resizeMode="contain"
                    accessibilityLabel={`${activeLabel} panda`}
                    style={styles.welcomeAvatar}
                  />
                  <Text style={styles.welcomeTitle}>No fixing. No fake positivity.</Text>
                  <Text style={styles.welcomeText}>
                    Tell me what&apos;s on your mind. Your message and recent chat context are sent
                    to BhonduAI&apos;s backend and Gemini to create a reply. Avoid sharing sensitive
                    details.
                  </Text>
                  {mood ? (
                    <View style={styles.moodTag}>
                      <Text style={styles.moodTagLabel}>STARTING WITH</Text>
                      <Text style={styles.moodTagValue}>{mood}</Text>
                    </View>
                  ) : null}
                </View>
              ) : (
                messages.map((message) => <MessageBubble key={message.id} message={message} />)
              )}
              {isGenerating ? (
                <View style={styles.typingRow} accessibilityLiveRegion="polite">
                  <Image
                    source={MASCOTS[activeMode]}
                    resizeMode="contain"
                    style={styles.typingAvatar}
                  />
                  <ActivityIndicator size="small" color={colors.lavender} />
                  <Text style={styles.typingText}>Bhondu is thinking…</Text>
                </View>
              ) : null}
            </ScrollView>

            <View style={styles.composerArea}>
              {error ? (
                <View style={styles.errorBanner} accessibilityRole="alert">
                  <Text style={styles.errorText}>{error}</Text>
                  {hasPendingRetry ? (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => retryLastMessage(activeMode)}
                      style={({ pressed }) => [styles.retryButton, pressed && styles.pressed]}>
                      <Text style={styles.retryButtonText}>RETRY</Text>
                    </Pressable>
                  ) : null}
                </View>
              ) : null}
              <View style={styles.composer}>
                <TextInput
                  accessibilityLabel="Write a message"
                  value={draft}
                  onChangeText={setDraft}
                  placeholder="Type what’s on your mind…"
                  placeholderTextColor="#A18EAF"
                  style={styles.input}
                  multiline
                  maxLength={1500}
                  textAlignVertical="center"
                  returnKeyType="send"
                  submitBehavior="submit"
                  onSubmitEditing={handleSend}
                />
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Send message"
                  accessibilityState={{ disabled: !canSend }}
                  disabled={!canSend}
                  onPress={handleSend}
                  style={({ pressed }) => [
                    styles.sendButton,
                    !canSend && styles.sendButtonDisabled,
                    pressed && canSend && styles.pressed,
                  ]}>
                  <Text style={styles.sendButtonText}>↑</Text>
                </Pressable>
              </View>
            </View>
          </View>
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
  screen: {
    flex: 1,
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 17,
  },
  header: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.bgCardBorder,
  },
  headerAvatar: {
    width: 52,
    height: 58,
  },
  headerCopy: {
    flex: 1,
    minWidth: 0,
  },
  eyebrow: {
    color: colors.lavender,
    fontSize: 9,
    lineHeight: 13,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  title: {
    color: colors.white,
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: -0.35,
    marginTop: 2,
  },
  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 7,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
  },
  connectionBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#A18EAF',
  },
  connectionBadgeDotLive: {
    backgroundColor: '#7FE0A0',
  },
  connectionBadgeDotChecking: {
    backgroundColor: colors.orangeNeon,
  },
  connectionBadgeText: {
    color: '#E8DCF2',
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.35,
  },
  messageList: {
    flex: 1,
  },
  messageListContent: {
    paddingTop: 18,
    paddingBottom: 14,
    gap: 15,
  },
  emptyMessageList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  welcomeCard: {
    backgroundColor: colors.bgCard,
    padding: 20,
    borderRadius: 23,
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
    alignItems: 'flex-start',
  },
  welcomeAvatar: {
    width: 100,
    height: 100,
    alignSelf: 'center',
    marginBottom: 8,
  },
  welcomeTitle: {
    color: colors.white,
    fontSize: 20,
    lineHeight: 26,
    fontWeight: '900',
    letterSpacing: -0.35,
  },
  welcomeText: {
    color: '#D5C5E5',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  moodTag: {
    alignSelf: 'flex-start',
    backgroundColor: '#2A1042',
    borderRadius: 13,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 15,
  },
  moodTagLabel: {
    color: colors.lavender,
    fontSize: 9,
    letterSpacing: 0.6,
    fontWeight: '900',
  },
  moodTagValue: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 3,
  },
  messageRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
  },
  userMessageRow: {
    justifyContent: 'flex-end',
  },
  messageAvatar: {
    width: 42,
    height: 48,
    marginBottom: 2,
  },
  userMessageContent: {
    maxWidth: '88%',
    flexShrink: 1,
  },
  assistantMessageContent: {
    maxWidth: '84%',
    flexShrink: 1,
  },
  messageSender: {
    color: colors.lavender,
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 0.55,
    marginBottom: 5,
    marginLeft: 4,
  },
  userMessageSender: {
    color: '#C6ABD9',
    textAlign: 'right',
    marginLeft: 0,
    marginRight: 4,
  },
  messageBubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  userBubble: {
    backgroundColor: '#6420A0',
    borderBottomRightRadius: 6,
  },
  assistantBubble: {
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
    borderBottomLeftRadius: 6,
  },
  messageText: {
    color: colors.white,
    fontSize: 14,
    lineHeight: 21,
    flexShrink: 1,
  },
  userMessageText: {
    color: colors.white,
  },
  typingRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 7,
    paddingHorizontal: 4,
  },
  typingAvatar: {
    width: 35,
    height: 38,
  },
  typingText: {
    color: colors.muted,
    fontSize: 12,
  },
  composerArea: {
    paddingTop: 9,
    paddingBottom: 7,
    borderTopWidth: 1,
    borderTopColor: colors.bgCardBorder,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 13,
    backgroundColor: '#321825',
    borderWidth: 1,
    borderColor: '#6A3445',
  },
  errorText: {
    flex: 1,
    color: '#FFD1C2',
    fontSize: 12,
    lineHeight: 17,
  },
  retryButton: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: 11,
    borderRadius: 10,
    backgroundColor: '#5D2A44',
  },
  retryButtonText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  composer: {
    minHeight: 54,
    maxHeight: 128,
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    padding: 6,
    borderRadius: 19,
    backgroundColor: colors.bgCard,
    borderWidth: 1,
    borderColor: colors.bgCardBorder,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 112,
    paddingHorizontal: 9,
    paddingVertical: 9,
    color: colors.white,
    fontSize: 15,
    lineHeight: 21,
  },
  sendButton: {
    width: 42,
    height: 42,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.purpleGlow,
  },
  sendButtonDisabled: {
    backgroundColor: '#554361',
  },
  sendButtonText: {
    color: colors.white,
    fontSize: 23,
    fontWeight: '700',
    lineHeight: 27,
  },
  pressed: {
    opacity: 0.8,
    transform: [{ scale: 0.97 }],
  },
});
