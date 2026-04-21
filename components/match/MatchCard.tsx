import React from 'react';
import { View, Text, Pressable, Animated } from 'react-native';
import { BlurView } from 'expo-blur';
import { Clock, Footprints } from 'lucide-react-native';
import { MatchDocument } from '../../types/match';
import { COLORS, SHADOWS } from '../../constants/theme';
import { getInitials } from '../../lib/utils/formatters';

interface MatchCardProps {
  match: MatchDocument;
  groundName: string;
  hostDisplayName: string;
  hostUsername: string;
  onPress: () => void;
}

export const MatchCard: React.FC<MatchCardProps> = ({
  match,
  groundName,
  hostDisplayName,
  hostUsername,
  onPress,
}) => {
  const scaleAnim = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.98,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const getBorderColor = () => {
    switch (match.skill_level) {
      case 'competitive':
        return COLORS.primary;
      case 'open':
        return COLORS.secondaryFixedDim;
      default:
        return 'transparent';
    }
  };

  const getIconColor = () => {
    switch (match.skill_level) {
      case 'competitive':
        return COLORS.primary;
      case 'open':
        return COLORS.secondaryFixedDim;
      default:
        return COLORS.onSurfaceVariant;
    }
  };

  const skillLabel = match.skill_level.toUpperCase();
  const isCompetitive = match.skill_level === 'competitive';
  const isOpen = match.skill_level === 'open';

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        className="mb-3 overflow-hidden rounded-2xl"
        style={{
          backgroundColor: 'rgba(53, 53, 52, 0.85)',
          borderLeftWidth: match.skill_level === 'casual' ? 0 : 4,
          borderLeftColor: getBorderColor(),
        }}
      >
        <View className="p-6">
          {/* Top Row */}
          <View className="flex-row justify-between items-start">
            <View className="flex-row items-center flex-1">
              <View 
                className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center mr-4"
              >
                <Footprints size={24} color={getIconColor()} />
              </View>
              <View className="flex-1">
                <Text 
                  numberOfLines={1}
                  style={{
                    fontSize: 18,
                    fontWeight: '700',
                    color: COLORS.onSurface,
                    letterSpacing: -0.5,
                  }}
                >
                  {groundName}
                </Text>
                <View className="flex-row items-center mt-1">
                  <Clock size={14} color={COLORS.onSurfaceVariant} />
                  <Text 
                    className="ml-2"
                    style={{
                      fontSize: 12,
                      fontWeight: '500',
                      color: COLORS.onSurfaceVariant,
                      textTransform: 'uppercase',
                      letterSpacing: 0.5,
                    }}
                  >
                    Tonight • 09:30 PM
                  </Text>
                </View>
              </View>
            </View>
            
            <View 
              style={{
                backgroundColor: isCompetitive ? COLORS.primary : COLORS.surfaceContainerHighest,
                paddingHorizontal: 12,
                paddingVertical: 4,
                borderRadius: 9999,
              }}
            >
              <Text 
                style={{
                  fontSize: 10,
                  fontWeight: '900',
                  color: isCompetitive ? COLORS.onPrimary : (isOpen ? COLORS.secondaryFixedDim : COLORS.onSurfaceVariant),
                  textTransform: 'uppercase',
                  letterSpacing: -0.5,
                }}
              >
                {skillLabel}
              </Text>
            </View>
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
              {/* Host Avatar */}
              <View 
                className="w-8 h-8 rounded-full items-center justify-center"
                style={{
                  backgroundColor: COLORS.surfaceContainerHighest,
                  borderWidth: 2,
                  borderColor: COLORS.background,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: '700', color: COLORS.onSurface }}>
                  {getInitials(hostDisplayName)}
                </Text>
              </View>
              
              {/* Placeholder circles for stacking effect */}
              <View 
                className="w-8 h-8 rounded-full items-center justify-center -ml-3"
                style={{
                  backgroundColor: COLORS.surfaceContainerHighest,
                  borderWidth: 2,
                  borderColor: COLORS.background,
                }}
              >
                <Text style={{ fontSize: 10, fontWeight: '700', color: COLORS.onSurface }}>
                  +3
                </Text>
              </View>
            </View>

            <View 
              className="bg-surface-container-highest px-6 py-2 rounded-full"
            >
              <Text 
                style={{
                  fontSize: 12,
                  fontWeight: '700',
                  color: COLORS.secondaryFixedDim,
                }}
              >
                Join Match
              </Text>
            </View>
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
};
