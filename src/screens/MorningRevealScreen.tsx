import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View } from 'react-native';
import { OrbView, PrimaryButton, Screen, Subtitle } from '../components/ui';
import { useApp } from '../state/AppContext';
import { colors } from '../theme/colors';
import { CHEST_META, ChestReward } from '../game/types';
import { RARITY_META } from '../game/types';
import { ORB_TYPES } from '../theme/colors';

type Phase = 'score' | 'chest' | 'opened';

export function MorningRevealScreen({ route, navigation }: any) {
  const { logId } = route.params;
  const { data, openChestForLog } = useApp();
  const log = data.logs.find((l) => l.id === logId);

  const [phase, setPhase] = useState<Phase>('score');
  const [reward, setReward] = useState<ChestReward | null>(null);
  const [shownScore, setShownScore] = useState(0);

  const chestScale = useRef(new Animated.Value(0)).current;
  const shake = useRef(new Animated.Value(0)).current;
  const burst = useRef(new Animated.Value(0)).current;

  // Count the score up for anticipation.
  useEffect(() => {
    if (!log) return;
    let n = 0;
    const target = log.score;
    const iv = setInterval(() => {
      n += Math.max(1, Math.round(target / 25));
      if (n >= target) {
        n = target;
        clearInterval(iv);
        setTimeout(() => setPhase('chest'), 500);
      }
      setShownScore(n);
    }, 35);
    return () => clearInterval(iv);
  }, [log]);

  useEffect(() => {
    if (phase === 'chest') {
      Animated.spring(chestScale, { toValue: 1, useNativeDriver: true, friction: 5 }).start();
    }
  }, [phase]);

  if (!log) {
    return (
      <Screen>
        <View style={{ flex: 1, justifyContent: 'center' }}>
          <Subtitle>That chest is no longer available.</Subtitle>
          <View style={{ height: 16 }} />
          <PrimaryButton label="Back home" onPress={() => navigation.navigate('Home')} />
        </View>
      </Screen>
    );
  }

  const tier = CHEST_META[log.chestTier];

  function openIt() {
    // shake then burst
    Animated.sequence([
      Animated.timing(shake, {
        toValue: 1,
        duration: 350,
        easing: Easing.elastic(3),
        useNativeDriver: true,
      }),
      Animated.timing(burst, { toValue: 1, duration: 450, useNativeDriver: true }),
    ]).start(() => {
      const r = openChestForLog(logId);
      setReward(r);
      setPhase('opened');
    });
  }

  const shakeX = shake.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [0, -10, 10, -6, 0] });

  return (
    <Screen>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        {phase === 'score' && (
          <View style={{ alignItems: 'center' }}>
            <Subtitle>Last night's Sleep Score</Subtitle>
            <Text style={{ color: colors.accent, fontSize: 88, fontWeight: '900' }}>{shownScore}</Text>
            {log.earlyLogBonus && (
              <Text style={{ color: colors.success, fontWeight: '700' }}>🐦 Early Bird +5</Text>
            )}
          </View>
        )}

        {phase === 'chest' && (
          <View style={{ alignItems: 'center' }}>
            <Text style={{ color: tier.color, fontWeight: '800', fontSize: 20, marginBottom: 20 }}>
              {tier.name} Chest
            </Text>
            <Animated.View style={{ transform: [{ scale: chestScale }, { translateX: shakeX }] }}>
              <Pressable onPress={openIt}>
                <View
                  style={{
                    width: 160,
                    height: 130,
                    borderRadius: 20,
                    backgroundColor: tier.color,
                    alignItems: 'center',
                    justifyContent: 'center',
                    shadowColor: tier.color,
                    shadowOpacity: 0.8,
                    shadowRadius: 20,
                  }}
                >
                  <Text style={{ fontSize: 64 }}>🎁</Text>
                </View>
              </Pressable>
            </Animated.View>
            <View style={{ height: 28 }} />
            <Subtitle>Tap the chest to open</Subtitle>
          </View>
        )}

        {phase === 'opened' && reward && (
          <View style={{ alignItems: 'center', width: '100%' }}>
            <Text style={{ fontSize: 40 }}>✨</Text>
            <Text style={{ color: colors.text, fontWeight: '800', fontSize: 22, marginVertical: 8 }}>
              You got
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 20 }}>
              <Text style={{ fontSize: 26 }}>🪙</Text>
              <Text style={{ color: colors.warn, fontSize: 26, fontWeight: '800', marginLeft: 6 }}>
                +{reward.currency}
              </Text>
            </View>
            <View style={{ flexDirection: 'row', gap: 20, marginBottom: 28 }}>
              {reward.orbs.map((o) => (
                <View key={o.id} style={{ alignItems: 'center' }}>
                  <OrbView orb={o} size={64} />
                  <Text style={{ color: RARITY_META[o.rarity].color, fontWeight: '700', marginTop: 6 }}>
                    {RARITY_META[o.rarity].name}
                  </Text>
                  <Text style={{ color: colors.textDim, fontSize: 12 }}>
                    {ORB_TYPES[o.type].name}
                  </Text>
                </View>
              ))}
            </View>

            {/* Social nudge while the dopamine is fresh */}
            <View
              style={{
                backgroundColor: colors.bgElevated,
                borderRadius: 14,
                padding: 14,
                borderWidth: 1,
                borderColor: colors.cardBorder,
                width: '100%',
                marginBottom: 20,
              }}
            >
              <Text style={{ color: colors.textDim, textAlign: 'center' }}>
                You're <Text style={{ color: colors.accent, fontWeight: '700' }}>#2</Text> in your squad this week. One more good night to take the lead 🏆
              </Text>
            </View>

            <View style={{ width: '100%' }}>
              <PrimaryButton label="Done" onPress={() => navigation.navigate('Home')} />
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
}
