// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { TabList, TabSlot, TabTrigger, Tabs } from 'expo-router/ui';
import { StyleSheet } from 'react-native';

import { MilkingButton, RegisterButton, TabBar, TabButton } from '@/features/shell/tab-bar';

export default function TabsLayout() {
  return (
    <Tabs style={styles.fill}>
      <TabSlot style={styles.fill} />
      <TabList asChild>
        <TabBar>
          <TabTrigger name="hoje" href="/" asChild>
            <TabButton icon="bell" label="Hoje" />
          </TabTrigger>
          <MilkingButton />
          <RegisterButton />
          <TabTrigger name="rebanho" href="/rebanho" asChild>
            <TabButton icon="cow" label="Rebanho" />
          </TabTrigger>
          <TabTrigger name="numeros" href="/numeros" asChild>
            <TabButton icon="numbers" label="Números" />
          </TabTrigger>
        </TabBar>
      </TabList>
    </Tabs>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
