import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { WifiOff } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNetworkStore } from '../../stores/networkStore';
import { colors } from '../../constants/theme';

/**
 * Sticky banner shown at the top of the screen when the app is offline.
 * Slides down when offline, slides up when back online.
 * Reads directly from networkStore — no props needed.
 */
export function OfflineBanner() {
  const isOnline = useNetworkStore((s) => s.isOnline);
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-100)).current;

  useEffect(() => {
    Animated.timing(translateY, {
      toValue: isOnline ? -100 : 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [isOnline, translateY]);

  return (
    <Animated.View
      pointerEvents={isOnline ? 'none' : 'auto'}
      style={[
        styles.container,
        {
          paddingTop: insets.top + 8,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.content}>
        <WifiOff size={16} color="#000" />
        <Text style={styles.text}>
          You're offline — showing last saved data
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 9999,
    backgroundColor: colors.offline,
    paddingBottom: 10,
    paddingHorizontal: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  text: {
    color: '#000',
    fontSize: 13,
    fontWeight: '600',
  },
});
