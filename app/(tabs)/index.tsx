import React, { useState, useMemo } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  Pressable, 
  RefreshControl, 
  Platform,
  ScrollView
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { MapPin, ChevronRight, Activity } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { format, isWithinInterval, addDays } from 'date-fns';

import { COLORS, TYPOGRAPHY } from '../../constants/theme';
import { useAuthStore } from '../../stores/authStore';
import { useOpenMatches } from '../../hooks/useMatches';
import { useGrounds } from '../../hooks/useGrounds';
import { useRealtimeMatchFeed } from '../../hooks/useRealtimeSubscription';
import { HeroBanner } from '../../components/match/HeroBanner';
import { MatchCardWrapper } from '../../components/match/MatchCardWrapper';
import { MatchCardSkeletonList } from '../../components/match/MatchCardSkeleton';
import { FloatingActionButton } from '../../components/ui/FloatingActionButton';
import { getInitials } from '../../lib/utils/formatters';
import { MatchDocument } from '../../types/match';
import { MVP_CITY_NAME } from '../../constants/mvp';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'today', label: 'Today' },
  { id: 'this_week', label: 'This Week' },
  { id: 'casual', label: 'Casual' },
  { id: 'competitive', label: 'Competitive' },
];

export default function FeedScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const { matches, isLoading, refetch } = useOpenMatches();
  const { grounds } = useGrounds();
  
  const [activeFilter, setActiveFilter] = useState('all');

  // Realtime updates
  useRealtimeMatchFeed(() => refetch());

  const filteredMatches = useMemo(() => {
    if (!matches) return [];
    
    return matches.filter((match) => {
      if (activeFilter === 'all') return true;
      
      if (activeFilter === 'today') {
        return match.match_date === format(new Date(), 'yyyy-MM-dd');
      }
      
      if (activeFilter === 'this_week') {
        const matchDate = new Date(match.match_date);
        return isWithinInterval(matchDate, {
          start: new Date(),
          end: addDays(new Date(), 7),
        });
      }
      
      if (activeFilter === 'casual') {
        return match.skill_level === 'casual';
      }
      
      if (activeFilter === 'competitive') {
        return match.skill_level === 'competitive';
      }
      
      return true;
    });
  }, [matches, activeFilter]);

  const handleMatchPress = (match: MatchDocument) => {
    // Navigate to match detail (to be implemented)
    console.log('Match pressed:', match.$id);
  };

  const hasCompletedProfile = user?.whatsapp_number && user?.username;

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-background">
      <FeedHeader user={user} />
      
      <View className="flex-1">
        <FlatList
          data={isLoading ? [] : filteredMatches}
          keyExtractor={(item) => item.$id}
          renderItem={({ item }) => (
            <MatchCardWrapper 
              match={item} 
              grounds={grounds} 
              onPress={handleMatchPress} 
            />
          )}
          ListHeaderComponent={
            <View className="pt-20">
              {!hasCompletedProfile && <WhatsAppBanner />}
              <HeroBanner />
              <FilterBar 
                activeFilter={activeFilter} 
                onFilterChange={setActiveFilter} 
              />
              <SectionHeader count={filteredMatches.length} />
            </View>
          }
          ListEmptyComponent={
            isLoading ? <MatchCardSkeletonList /> : <EmptyState />
          }
          contentContainerStyle={{ 
            paddingHorizontal: 16, 
            paddingBottom: 140 
          }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={refetch}
              tintColor={COLORS.primary}
              colors={[COLORS.primary]}
            />
          }
        />
      </View>

      <FloatingActionButton />
    </SafeAreaView>
  );
}

const FeedHeader = ({ user }: { user: any }) => {
  const insets = useSafeAreaInsets();
  
  return (
    <View 
      className="absolute top-0 left-0 right-0 z-50 overflow-hidden"
      style={{ height: 64 + insets.top }}
    >
      {Platform.OS === 'ios' ? (
        <BlurView 
          intensity={60} 
          tint="dark"
          style={{
            flex: 1,
            paddingTop: insets.top,
            paddingHorizontal: 24,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <HeaderContent user={user} />
        </BlurView>
      ) : (
        <View 
          style={{
            flex: 1,
            backgroundColor: 'rgba(19,19,19,0.85)',
            paddingTop: insets.top,
            paddingHorizontal: 24,
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <HeaderContent user={user} />
        </View>
      )}
    </View>
  );
};

const HeaderContent = ({ user }: { user: any }) => (
  <>
    <View 
      className="w-10 h-10 rounded-full items-center justify-center overflow-hidden"
      style={{
        backgroundColor: COLORS.surfaceContainerHighest,
        borderWidth: 2,
        borderColor: 'rgba(204,255,0,0.3)',
      }}
    >
      <Text style={{ fontSize: 14, fontWeight: '700', color: COLORS.onSurface }}>
        {getInitials(user?.display_name || 'Guest')}
      </Text>
    </View>
    
    <Text 
      style={{
        fontSize: 20,
        fontWeight: '900',
        color: COLORS.primary,
        fontStyle: 'italic',
        letterSpacing: -1,
        textTransform: 'uppercase',
      }}
    >
      {MVP_CITY_NAME}
    </Text>
    
    <Pressable>
      <MapPin size={24} color={COLORS.primary} />
    </Pressable>
  </>
);

const WhatsAppBanner = () => {
  const router = useRouter();
  
  return (
    <Pressable 
      onPress={() => router.push('/(auth)/profile-setup')}
      className="flex-row justify-between items-center px-4 py-3 rounded-2xl mb-4"
      style={{
        backgroundColor: 'rgba(245,158,11,0.15)',
        borderWidth: 1,
        borderColor: 'rgba(245,158,11,0.3)',
      }}
    >
      <Text style={{ fontSize: 12, color: COLORS.offline, fontWeight: '500', flex: 1 }}>
        Add your WhatsApp to unlock team coordination
      </Text>
      <ChevronRight size={16} color={COLORS.offline} />
    </Pressable>
  );
};

const FilterBar = ({ activeFilter, onFilterChange }: { activeFilter: string, onFilterChange: (id: string) => void }) => {
  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false}
      className="mb-6 -mx-4 px-4"
    >
      {FILTERS.map((filter) => (
        <Pressable
          key={filter.id}
          onPress={() => onFilterChange(filter.id)}
          className={`mr-2 px-6 py-2 rounded-full ${activeFilter === filter.id ? 'bg-primary' : 'bg-surface-container-low'}`}
          style={activeFilter === filter.id ? {
            shadowColor: COLORS.primary,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.4,
            shadowRadius: 10,
            elevation: 5,
          } : {}}
        >
          <Text 
            style={{
              fontSize: 10,
              fontWeight: '900',
              color: activeFilter === filter.id ? COLORS.background : COLORS.onSurface,
              textTransform: 'uppercase',
              letterSpacing: 1,
            }}
          >
            {filter.label}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
};

const SectionHeader = ({ count }: { count: number }) => (
  <View className="flex-row justify-between items-end mb-4 px-2">
    <Text 
      style={{
        fontSize: 13,
        fontWeight: '700',
        color: COLORS.onSurfaceVariant,
        textTransform: 'uppercase',
        letterSpacing: 2,
      }}
    >
      Open Challenges
    </Text>
    <Text 
      style={{
        fontSize: 10,
        fontWeight: '700',
        color: COLORS.secondary,
      }}
    >
      {count} ACTIVE MATCHES
    </Text>
  </View>
);

const EmptyState = () => {
  const router = useRouter();
  
  return (
    <View className="items-center justify-center py-12">
      <View className="w-16 h-16 bg-surface-container-highest rounded-full items-center justify-center">
        <Activity size={32} color={COLORS.onSurfaceVariant} />
      </View>
      <Text 
        style={{
          fontSize: 20,
          fontWeight: '700',
          color: COLORS.onSurface,
          marginTop: 16,
        }}
      >
        No matches yet
      </Text>
      <Text 
        style={{
          fontSize: 14,
          color: COLORS.onSurfaceVariant,
          marginTop: 8,
          textAlign: 'center',
        }}
      >
        Be the first to post a challenge
      </Text>
      <Pressable 
        onPress={() => router.push('/(tabs)/create')}
        className="mt-8 px-8 py-4 rounded-full"
        style={{
          backgroundColor: COLORS.primary,
        }}
      >
        <Text style={{ color: COLORS.background, fontWeight: '700', fontSize: 15 }}>
          Create a Match
        </Text>
      </Pressable>
    </View>
  );
};
