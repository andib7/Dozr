import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card, PrimaryButton, Screen, Subtitle, Title } from '../components/ui';
import { TimeStepper } from '../components/TimeStepper';
import { useApp } from '../state/AppContext';
import { colors } from '../theme/colors';
import { parseClock } from '../game/scoring';

// Build ISO datetimes for "last night": bedtime is yesterday evening (or late
// last night), wake time is this morning. If bedtime clock is after wake clock
// we assume it crossed midnight.
function lastNightISO(bed: string, wake: string): { bedtime: string; wakeTime: string } {
  const now = new Date();
  const wakeD = new Date(now);
  const [wh, wm] = wake.split(':').map(Number);
  wakeD.setHours(wh, wm, 0, 0);

  const bedD = new Date(wakeD);
  const [bh, bm] = bed.split(':').map(Number);
  bedD.setHours(bh, bm, 0, 0);
  if (parseClock(bed) >= parseClock(wake)) {
    // bedtime was the previous calendar day
    bedD.setDate(bedD.getDate() - 1);
  }
  return { bedtime: bedD.toISOString(), wakeTime: wakeD.toISOString() };
}

export function LogSleepScreen({ navigation }: any) {
  const { data, addSleepLog } = useApp();
  const [bed, setBed] = useState(data.goal.targetBedtime);
  const [wake, setWake] = useState(data.goal.targetWakeTime);
  const [rest, setRest] = useState(3);

  function submit() {
    const { bedtime, wakeTime } = lastNightISO(bed, wake);
    const log = addSleepLog({ bedtime, wakeTime, restRating: rest });
    navigation.replace('Reveal', { logId: log.id });
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ marginTop: 20, marginBottom: 20 }}>
          <Title>Log last night</Title>
          <Subtitle>Tweak the times to match your actual sleep.</Subtitle>
        </View>

        <Card style={{ marginBottom: 16 }}>
          <TimeStepper label="When did you go to bed?" value={bed} onChange={setBed} />
          <View style={{ height: 16 }} />
          <TimeStepper label="When did you wake up?" value={wake} onChange={setWake} />
        </Card>

        <Card style={{ marginBottom: 24 }}>
          <Text style={{ color: colors.textDim, fontSize: 13, marginBottom: 10 }}>
            How rested do you feel?
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <Pressable
                key={n}
                onPress={() => setRest(n)}
                style={{
                  width: 52,
                  height: 52,
                  borderRadius: 14,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: rest === n ? colors.accent : colors.bgElevated,
                  borderWidth: 1,
                  borderColor: colors.cardBorder,
                }}
              >
                <Text style={{ fontSize: 22 }}>{['😴', '🥱', '🙂', '😀', '🤩'][n - 1]}</Text>
              </Pressable>
            ))}
          </View>
        </Card>

        <PrimaryButton label="See my reward" onPress={submit} />
      </ScrollView>
    </Screen>
  );
}
