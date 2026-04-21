import React from 'react';
import { View, Text, Pressable, Platform, Dimensions } from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Swords, Trophy, MessageSquare, User } from 'lucide-react-native';
import { COLORS } from '../../constants/theme';

const { width } = Dimensions.get('window');

export const BottomNavBar: React.FC<BottomTabBarProps> = ({ state, descriptors, navigation }) => {
  const insets = useSafeAreaInsets();

  const getIcon = (name: string, color: string) => {
    switch (name.toLowerCase()) {
      case 'index':
      case 'feed':
        return <Swords size={24} color={color} />;
      case 'arena':
        return <Trophy size={24} color={color} />;
      case 'chat':
        return <MessageSquare size={24} color={color} />;
      case 'profile':
        return <User size={24} color={color} />;
      default:
        return <Swords size={24} color={color} />;
    }
  };

  return (
    <View 
      className="absolute bottom-0 left-0 right-0 overflow-hidden"
      style={{
        borderTopLeftRadius: 40,
        borderTopRightRadius: 40,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.05)',
        shadowColor: COLORS.primary,
        shadowOffset: { width: 0, height: -10 },
        shadowOpacity: 0.06,
        shadowRadius: 40,
        elevation: 10,
      }}
    >
      {Platform.OS === 'ios' ? (
        <BlurView 
          intensity={80} 
          tint="dark"
          style={{
            paddingBottom: insets.bottom + 8,
            paddingTop: 16,
            paddingHorizontal: 16,
          }}
        >
          <View className="flex-row justify-around items-center">
            {renderTabs(state, descriptors, navigation, getIcon)}
          </View>
        </BlurView>
      ) : (
        <View 
          style={{
            backgroundColor: 'rgba(18,18,18,0.92)',
            paddingBottom: insets.bottom + 8,
            paddingTop: 16,
            paddingHorizontal: 16,
          }}
        >
          <View className="flex-row justify-around items-center">
            {renderTabs(state, descriptors, navigation, getIcon)}
          </View>
        </View>
      )}
    </View>
  );
};

const renderTabs = (
  state: BottomTabBarProps['state'],
  descriptors: BottomTabBarProps['descriptors'],
  navigation: BottomTabBarProps['navigation'],
  getIcon: (name: string, color: string) => React.ReactNode
) => {
  return state.routes.map((route, index) => {
    const { options } = descriptors[route.key];
    const label = options.title !== undefined ? options.title : route.name;
    const isFocused = state.index === index;

    const onPress = () => {
      const event = navigation.emit({
        type: 'tabPress',
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigation.navigate(route.name);
      }
    };

    const onLongPress = () => {
      navigation.emit({
        type: 'tabLongPress',
        target: route.key,
      });
    };

    const activeColor = '#131313';
    const inactiveColor = '#71717a';

    return (
      <Pressable
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={options.tabBarAccessibilityLabel}
        onPress={onPress}
        onLongPress={onLongPress}
        className={`flex-col items-center justify-center ${isFocused ? 'bg-primary px-6 py-2 rounded-full' : 'px-4 py-2'}`}
        style={isFocused ? {
          shadowColor: COLORS.primary,
          shadowOffset: { width: 0, height: 0 },
          shadowOpacity: 0.4,
          shadowRadius: 20,
          elevation: 8,
        } : {}}
      >
        {getIcon(route.name, isFocused ? activeColor : inactiveColor)}
        <Text 
          style={{
            color: isFocused ? activeColor : inactiveColor,
            fontSize: 10,
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: 1.5,
            marginTop: 2,
          }}
        >
          {label}
        </Text>
      </Pressable>
    );
  });
};
