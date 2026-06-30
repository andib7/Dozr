import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Card, Screen, Subtitle, Title } from '../components/ui';
import { useApp } from '../state/AppContext';
import { colors } from '../theme/colors';

// Mock leaderboard for the MVP. Real friends/squads come with a backend later.
const MOCK = [
  { name: 'Maya', score: 612, streak: 12 },
  { name: 'You', score: 0, streak: 0, isYou: true },
  { name: 'Devon', score: 540, streak: 6 },
  { name: 'Priya', score: 498, streak: 9 },
  { name: 'Leo', score: 455, streak: 3 },
];

export function FriendsScreen() {
  const { data } = useApp();
  // Use the player's real weekly-ish XP for "You".
  const rows = MOCK.map((r) =>
    r.isYou ? { ...r, score: data.player.xp, streak: data.player.streak } : r,
  )
    .sort((a, b) => b.score - a.score)
    .map((r, i) => ({ ...r, rank: i + 1 }));

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ marginTop: 20, marginBottom: 16 }}>
          <Title>Squad</Title>
          <Subtitle>Weekly sleep-score race. Equip a Crimson orb to earn bonus standings (soon).</Subtitle>
        </View>

        <Card>
          {rows.map((r) => (
            <View
              key={r.name}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 12,
                borderBottomWidth: 1,
                borderBottomColor: colors.cardBorder,
              }}
            >
              <Text style={{ color: colors.textFaint, width: 30, fontWeight: '800', fontSize: 16 }}>
                {r.rank}
              </Text>
              <Text
                style={{
                  flex: 1,
                  color: (r as any).isYou ? colors.accent : colors.text,
                  fontWeight: (r as any).isYou ? '800' : '600',
                  fontSize: 16,
                }}
              >
                {r.name} {r.rank === 1 ? '👑' : ''}
              </Text>
              <Text style={{ color: colors.textDim, marginRight: 14 }}>{r.streak}🔥</Text>
              <Text style={{ color: colors.text, fontWeight: '700', width: 56, textAlign: 'right' }}>
                {r.score}
              </Text>
            </View>
          ))}
        </Card>

        <View style={{ height: 16 }} />
        <Subtitle>Invites & real squads arrive once the backend is wired up.</Subtitle>
      </ScrollView>
    </Screen>
  );
}
