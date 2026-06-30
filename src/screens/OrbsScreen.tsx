import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Card, OrbView, PrimaryButton, Screen, Subtitle, Title } from '../components/ui';
import { useApp } from '../state/AppContext';
import { colors, ORB_TYPES } from '../theme/colors';
import { RARITY_META } from '../game/types';
import { canCombine } from '../game/orbs';

export function OrbsScreen() {
  const { data, toggleEquip, combineOrbs, setPremium } = useApp();
  const { player } = data;
  const [selected, setSelected] = useState<string[]>([]);

  const selectedOrbs = player.orbs.filter((o) => selected.includes(o.id));
  const combineReady = canCombine(selectedOrbs);

  function tap(id: string) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  function doCombine() {
    if (combineOrbs(selected)) setSelected([]);
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        <View style={{ marginTop: 20, marginBottom: 16 }}>
          <Title>Orbs</Title>
          <Subtitle>
            Equip up to {player.maxEquippedOrbs} to boost chest luck. Select 3 of the same type & rarity to combine.
          </Subtitle>
        </View>

        {!player.isPremium && (
          <Card style={{ marginBottom: 16, borderColor: colors.accent }}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>✦ Premium: equip a 2nd orb</Text>
            <Subtitle>Stack two boosts at once.</Subtitle>
            <View style={{ height: 10 }} />
            <PrimaryButton label="Unlock 2nd slot (demo)" onPress={() => setPremium(true)} />
          </Card>
        )}

        {combineReady && (
          <View style={{ marginBottom: 16 }}>
            <PrimaryButton
              label={`Combine 3 → 1 ${RARITY_META[selectedOrbs[0].rarity].name}+ orb`}
              onPress={doCombine}
            />
          </View>
        )}

        {player.orbs.length === 0 ? (
          <Card>
            <Subtitle>No orbs yet. Open some chests by logging good sleep!</Subtitle>
          </Card>
        ) : (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            {player.orbs.map((o) => {
              const equipped = player.equippedOrbIds.includes(o.id);
              const isSel = selected.includes(o.id);
              return (
                <Pressable
                  key={o.id}
                  onPress={() => tap(o.id)}
                  onLongPress={() => toggleEquip(o.id)}
                  style={{
                    width: '30%',
                    alignItems: 'center',
                    padding: 12,
                    borderRadius: 16,
                    backgroundColor: colors.card,
                    borderWidth: 2,
                    borderColor: isSel ? colors.accent : equipped ? colors.success : colors.cardBorder,
                  }}
                >
                  <OrbView orb={o} size={50} />
                  <Text style={{ color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 6 }}>
                    {ORB_TYPES[o.type].name}
                  </Text>
                  <Text style={{ color: RARITY_META[o.rarity].color, fontSize: 11 }}>
                    {RARITY_META[o.rarity].name}
                  </Text>
                  {equipped && <Text style={{ color: colors.success, fontSize: 10, marginTop: 2 }}>EQUIPPED</Text>}
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={{ height: 16 }} />
        <Subtitle>Tap to select for combining · long-press to equip/unequip.</Subtitle>
      </ScrollView>
    </Screen>
  );
}
