import React, { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Card, PrimaryButton, Screen, Subtitle, Title } from '../components/ui';
import { TimeStepper } from '../components/TimeStepper';
import { useApp } from '../state/AppContext';
import { colors } from '../theme/colors';
import { parseClock } from '../game/scoring';

export function OnboardingScreen() {
  const { completeOnboarding } = useApp();
  const [bed, setBed] = useState('23:00');
  const [wake, setWake] = useState('07:00');

  // Derived target duration from the chosen window (handles overnight wrap).
  const durationHours = (() => {
    let mins = parseClock(wake) - parseClock(bed);
    if (mins <= 0) mins += 24 * 60;
    return Math.round((mins / 60) * 10) / 10;
  })();

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ marginTop: 40, marginBottom: 24 }}>
          <Title>Welcome to Lumen</Title>
          <Subtitle>Sleep well, open chests, climb the ranks with friends.</Subtitle>
        </View>

        <Card style={{ marginBottom: 16 }}>
          <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16, marginBottom: 12 }}>
            Set your sleep goal
          </Text>
          <Subtitle>We score you on hitting your own target window — consistency is what counts.</Subtitle>
          <View style={{ height: 16 }} />
          <TimeStepper label="Target bedtime" value={bed} onChange={setBed} />
          <View style={{ height: 12 }} />
          <TimeStepper label="Target wake-up" value={wake} onChange={setWake} />
          <View style={{ height: 16 }} />
          <Text style={{ color: colors.textDim }}>
            That's a <Text style={{ color: colors.accent, fontWeight: '700' }}>{durationHours}h</Text> target.
          </Text>
        </Card>

        <PrimaryButton
          label="Start sleeping smarter"
          onPress={() =>
            completeOnboarding({
              targetBedtime: bed,
              targetWakeTime: wake,
              targetDurationHours: durationHours,
            })
          }
        />
      </ScrollView>
    </Screen>
  );
}
