import React from 'react';
import { View, Animated, StyleSheet } from 'react-native';

export const MatchCardSkeleton: React.FC = () => {
  const pulseAnim = React.useRef(new Animated.Value(0.3)).current;

  React.useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 0.6,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, [pulseAnim]);

  return (
    <View 
      className="mb-3 p-6 rounded-2xl bg-surface-container-high"
      style={{
        backgroundColor: 'rgba(53, 53, 52, 0.4)',
      }}
    >
      {/* Top Row */}
      <View className="flex-row justify-between items-start">
        <View className="flex-row items-center flex-1">
          <Animated.View 
            className="w-12 h-12 rounded-full bg-surface-container-high mr-4"
            style={{ opacity: pulseAnim }}
          />
          <View className="flex-1">
            <Animated.View 
              className="w-3/5 h-[18px] bg-surface-container-high rounded-md"
              style={{ opacity: pulseAnim }}
            />
            <Animated.View 
              className="w-2/5 h-[13px] bg-surface-container-high rounded-md mt-2"
              style={{ opacity: pulseAnim }}
            />
          </View>
        </View>
        
        <Animated.View 
          className="w-20 h-6 bg-surface-container-high rounded-full"
          style={{ opacity: pulseAnim }}
        />
      </View>

      {/* Bottom Row */}
      <View 
        className="flex-row items-center justify-between mt-4 pt-4"
        style={{
          borderTopWidth: 1,
          borderTopColor: 'rgba(255,255,255,0.05)',
        }}
      >
        <View className="flex-row">
          <Animated.View 
            className="w-8 h-8 rounded-full bg-surface-container-high"
            style={{ opacity: pulseAnim }}
          />
          <Animated.View 
            className="w-8 h-8 rounded-full bg-surface-container-high -ml-3"
            style={{ opacity: pulseAnim }}
          />
        </View>

        <Animated.View 
          className="w-24 h-8 bg-surface-container-high rounded-full"
          style={{ opacity: pulseAnim }}
        />
      </View>
    </View>
  );
};

export const MatchCardSkeletonList: React.FC = () => {
  return (
    <View>
      <MatchCardSkeleton />
      <MatchCardSkeleton />
      <MatchCardSkeleton />
    </View>
  );
};
