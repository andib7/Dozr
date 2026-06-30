import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Card, GhostButton, OrbView, PrimaryButton, Screen, Stat, Subtitle, Title } from '../components/ui';
import { useApp } from '../state/AppContext';
import { colors } from '../theme/colors';
import { CHEST_META } from '../game/types';

export function HomeScreen({ navigation }: any) {
  const { data, equippedOrbs } = useApp();
  const { player, logs } = data;
  const today = new Date().toISOString().slice(0, 10);
  const todayLog = logs.find((l) => l.date === today);
  const unopened = logs.find((l) => !l.opened);
  const equipped = equippedOrbs();

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ marginTop: 30, marginBottom: 20 }}>
          <Subtitle>Good morning ☀️</Subtitle>
          <Title>Lumen</Title>
        </View>

        <Card style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row' }}>
            <Stat label="Day streak" value={`${player.streak}🔥`} />
            <Stat label="Coins" value={player.currency} />
            <Stat label="XP" value={player.xp} />
          </View>
        </Card>

        {/* Primary morning action */}
        {!todayLog ? (
          <Card style={{ marginBottom: 16 }}>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 18 }}>
              How did you sleep?
            </Text>
            <Subtitle>Log now to earn the Early Bird bonus and open today's chest.</Subtitle>
            <View style={{ height: 14 }} />
            <PrimaryButton label="Log last night's sleep" onPress={() => navigation.navigate('LogSleep')} />
          </Card>
        ) : unopened ? (
          <Card style={{ marginBottom: 16, alignItems: 'center' }}>
            <Text style={{ fontSize: 44 }}>🎁</Text>
            <Text style={{ color: CHEST_META[unopened.chestTier].color, fontWeight: '800', fontSize: 18, marginVertical: 6 }}>
              {CHEST_META[unopened.chestTier].name} chest ready!
            </Text>
            <Subtitle>Sleep Score {unopened.score}</Subtitle>
            <View style={{ height: 14, width: '100%' }} />
            <View style={{ width: '100%' }}>
              <PrimaryButton label="Open chest" onPress={() => navigation.navigate('Reveal', { logId: unopened.id })} />
            </View>
          </Card>
        ) : (
          <Card style={{ marginBottom: 16, alignItems: 'center' }}>
            <Text style={{ fontSize: 40 }}>✅</Text>
            <Text style={{ color: colors.text, fontWeight: '700', fontSize: 17, marginTop: 6 }}>
              All done for today
            </Text>
            <Subtitle>Score {todayLog.score} · come back tomorrow morning.</Subtitle>
          </Card>
        )}

        {/* Equipped orb */}
        <Card style={{ marginBottom: 16 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>Active orb</Text>
              <Subtitle>
                {equipped.length
                  ? `Boosting your rare drop chance`
                  : 'Equip an orb to boost chest luck'}
              </Subtitle>
            </View>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {equipped.map((o) => (
                <OrbView key={o.id} orb={o} size={44} />
              ))}
            </View>
          </View>
          <View style={{ height: 10 }} />
          <GhostButton label="Manage orbs →" onPress={() => navigation.navigate('Orbs')} />
        </Card>
      </ScrollView>
    </Screen>
  );
}
