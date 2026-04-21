import React from 'react';
import { MatchDocument } from '../../types/match';
import { GroundDocument } from '../../types/ground';
import { useUserByAuthId } from '../../hooks/useMatches';
import { MatchCard } from './MatchCard';

interface MatchCardWrapperProps {
  match: MatchDocument;
  grounds: GroundDocument[] | undefined;
  onPress: (match: MatchDocument) => void;
}

export const MatchCardWrapper: React.FC<MatchCardWrapperProps> = ({
  match,
  grounds,
  onPress,
}) => {
  const { user: hostUser } = useUserByAuthId(match.host_user_id);
  
  const ground = grounds?.find(g => g.$id === match.ground_id);
  const groundName = ground?.name ?? 'Unknown Venue';
  
  const hostDisplayName = hostUser?.display_name ?? 'Player';
  const hostUsername = hostUser?.username ?? 'player';

  return (
    <MatchCard
      match={match}
      groundName={groundName}
      hostDisplayName={hostDisplayName}
      hostUsername={hostUsername}
      onPress={() => onPress(match)}
    />
  );
};
