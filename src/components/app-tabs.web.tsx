import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ flex: 1 }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="home" selectedIcon="house.fill">Home</TabButton>
          </TabTrigger>
          <TabTrigger name="chat" href="/chat" asChild>
            <TabButton icon="chat_bubble" selectedIcon="bubble.left.fill">Chat</TabButton>
          </TabTrigger>
          <TabTrigger name="history" href="/history" asChild>
            <TabButton icon="history" selectedIcon="clock.arrow.circlepath">History</TabButton>
          </TabTrigger>
          <TabTrigger name="profile" href="/profile" asChild>
            <TabButton icon="person" selectedIcon="person.fill">Profile</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

type TabButtonProps = Omit<TabTriggerSlotProps, 'ref'> & Pick<ComponentProps<typeof Pressable>, 'ref'>;

type TabIconName = 'home' | 'chat_bubble' | 'history' | 'person';
type TabSelectedIcon = 'house.fill' | 'bubble.left.fill' | 'clock.arrow.circlepath' | 'person.fill';

export function TabButton({
  children,
  icon,
  selectedIcon,
  isFocused,
  ...props
}: TabButtonProps & { icon: TabIconName; selectedIcon: TabSelectedIcon }) {
  return (
    <Pressable
      {...props}
      accessibilityRole="tab"
      accessibilityState={{ selected: isFocused }}
      style={({ pressed }) => [
        styles.tabButton,
        isFocused && styles.tabButtonSelected,
        pressed && styles.pressed,
      ]}>
      <SymbolView
        name={{
          ios: selectedIcon,
          android: icon,
          web: icon,
        }}
        tintColor={isFocused ? '#493551' : '#9A909D'}
        size={18}
      />
      <Text style={[styles.tabButtonText, isFocused && styles.tabButtonTextSelected]}>
        {children}
      </Text>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  return (
    <View {...props} style={[styles.tabListContainer, props.style]}>
      <View style={styles.innerContainer}>{props.children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    width: '100%',
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  innerContainer: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 22,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    width: '100%',
    maxWidth: 560,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EEE8E2',
  },
  tabButton: {
    minWidth: 68,
    minHeight: 46,
    paddingHorizontal: 7,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  tabButtonSelected: {
    backgroundColor: '#F3EDF7',
  },
  tabButtonText: {
    color: '#9A909D',
    fontSize: 10,
    fontWeight: '600',
  },
  tabButtonTextSelected: {
    color: '#493551',
    fontWeight: '800',
  },
  pressed: {
    opacity: 0.78,
  },
});
