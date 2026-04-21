import React from 'react';
import { View, Text, ImageBackground, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS } from '../../constants/theme';

export const HeroBanner: React.FC = () => {
  return (
    <View className="relative h-48 mb-6 rounded-2xl overflow-hidden bg-surface-container-low">
      {/* 
        Note: Using a placeholder color for the background as we don't have the assets/images yet.
        In a real app, this would be an ImageBackground or Image.
      */}
      <View style={StyleSheet.absoluteFill} className="bg-surface-container-high" />
      
      <LinearGradient
        colors={['transparent', 'rgba(19,19,19,0.8)', '#131313']}
        locations={[0, 0.6, 1]}
        style={StyleSheet.absoluteFill}
      />
      
      <View className="absolute bottom-4 left-6">
        <Text 
          style={{
            fontSize: 10,
            fontWeight: '700',
            color: COLORS.secondaryFixedDim,
            letterSpacing: 2,
            textTransform: 'uppercase',
            marginBottom: 4,
          }}
        >
          Live from the capital
        </Text>
        <Text 
          style={{
            fontSize: 30,
            fontWeight: '900',
            color: COLORS.onSurface,
            fontStyle: 'italic',
            letterSpacing: -1.5,
            textTransform: 'uppercase',
            lineHeight: 32,
          }}
        >
          Find Your{'\n'}
          <Text style={{ color: COLORS.primary }}>Pitchnight</Text>
        </Text>
      </View>
    </View>
  );
};
