// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { useState } from 'react';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import type { GestureResponderEvent } from 'react-native';

import { Text } from '../components/text';
import { space, touchSize } from '../theme/scale';
import { themedStyles } from '../theme/theme';
import { axisTicks, indexAt } from './chart-scale';

const AXIS_WIDTH = 34;

export interface ChartItem {
  key: string;
  /** Como o item aparece no eixo e na lista. */
  label: string;
}

export interface PlotSize {
  width: number;
  height: number;
  /** Altura, em pontos, de um valor do eixo. */
  scale: (value: number) => number;
}

interface ChartFrameProps<Item extends ChartItem> {
  items: readonly Item[];
  largest: number;
  height: number;
  /** Resumo para quem ouve a tela. */
  summary: string;
  /** O que aparece em cima do gráfico: o item tocado ou o mais recente. */
  renderReadout: (item: Item, isSelected: boolean) => ReactNode;
  renderPlot: (size: PlotSize, selectedIndex: number | null) => ReactNode;
  /** Primeiro e último rótulo do eixo de baixo. */
  edges: readonly [string, string];
  formatRow: (item: Item) => string;
}

/** Moldura comum: leitura em cima, eixo discreto, toque que percorre e a mesma informação em lista. */
export function ChartFrame<Item extends ChartItem>({
  items,
  largest,
  height,
  summary,
  renderReadout,
  renderPlot,
  edges,
  formatRow,
}: ChartFrameProps<Item>) {
  const styles = useStyles();
  const [width, setWidth] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [isListOpen, setIsListOpen] = useState(false);
  const ticks = axisTicks(largest);
  const top = ticks.at(-1) ?? 1;
  const scale = (value: number) => (value / top) * height;
  const shown = items[selectedIndex ?? items.length - 1];
  const select = (position: number) => {
    setSelectedIndex(indexAt(position, width, items.length));
  };
  const selectFromTouch = ({ nativeEvent }: GestureResponderEvent) => {
    select(nativeEvent.locationX);
  };
  if (!shown) return null;
  return (
    <View style={styles.frame}>
      {renderReadout(shown, selectedIndex !== null)}
      <View style={styles.body} role="img" aria-label={summary}>
        <View style={[styles.axis, { height }]}>
          {ticks.map((tick) => (
            <Text
              key={tick}
              variant="caption"
              tone="soft"
              maxFontSizeMultiplier={1}
              style={[styles.tick, { bottom: scale(tick) - 9 }]}
            >
              {tick}
            </Text>
          ))}
        </View>
        <View
          style={[styles.plot, { height }]}
          onLayout={({ nativeEvent }) => {
            setWidth(nativeEvent.layout.width);
          }}
          onStartShouldSetResponder={() => true}
          onResponderGrant={selectFromTouch}
          onResponderMove={selectFromTouch}
          onPointerMove={({ nativeEvent }) => {
            select(nativeEvent.offsetX);
          }}
          onPointerLeave={() => {
            setSelectedIndex(null);
          }}
        >
          {ticks.map((tick) => (
            <View key={tick} style={[styles.gridLine, { bottom: scale(tick) }]} />
          ))}
          {width > 0 && (
            <View style={styles.drawing}>
              {renderPlot({ width, height, scale }, selectedIndex)}
            </View>
          )}
        </View>
      </View>
      <View style={styles.edges} aria-hidden>
        <Text variant="caption" tone="soft">
          {edges[0]}
        </Text>
        <Text variant="caption" tone="soft">
          {edges[1]}
        </Text>
      </View>
      <Pressable
        role="button"
        aria-expanded={isListOpen}
        onPress={() => {
          setIsListOpen(!isListOpen);
        }}
        style={styles.toggle}
      >
        <Text variant="caption" tone="soft" style={styles.toggleLabel}>
          {isListOpen ? 'Fechar a lista' : 'Ver em lista'}
        </Text>
      </Pressable>
      {isListOpen && (
        <View style={styles.list}>
          {[...items].reverse().map((item) => (
            <View key={item.key} style={styles.row}>
              <Text variant="caption">{item.label}</Text>
              <Text variant="caption">{formatRow(item)}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  frame: { gap: space.s },
  body: { flexDirection: 'row', marginTop: space.s },
  axis: { width: AXIS_WIDTH },
  tick: { position: 'absolute', left: 0 },
  plot: { flex: 1 },
  gridLine: { position: 'absolute', left: 0, right: 0, height: 1, backgroundColor: colors.line },
  drawing: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    pointerEvents: 'none',
  },
  edges: { flexDirection: 'row', justifyContent: 'space-between', paddingLeft: AXIS_WIDTH },
  toggle: { alignSelf: 'flex-start', minHeight: touchSize.minimum, justifyContent: 'center' },
  toggleLabel: { textDecorationLine: 'underline' },
  list: { gap: space.xs },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: space.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
}));
