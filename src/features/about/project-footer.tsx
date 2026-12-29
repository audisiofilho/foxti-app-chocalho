// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { Linking, Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Text } from '@/ui/components/text';
import type { TextTone } from '@/ui/components/text';
import { space, touchSize } from '@/ui/theme/scale';

const FOXTI_SITE = 'https://foxtisolucoes.vercel.app';

/** Diz quem fez e que a fazenda é inventada. A marca da FoxTI só aparece aqui. */
export function ProjectFooter({ tone = 'soft' }: { tone?: TextTone }) {
  return (
    <View style={styles.footer}>
      <Pressable
        role="link"
        aria-label="Projeto de demonstração da FoxTI. Abre o site da FoxTI"
        onPress={() => {
          void Linking.openURL(FOXTI_SITE);
        }}
        style={({ pressed }) => [styles.link, pressed && styles.pressed]}
      >
        <FoxSymbol />
        <Text variant="caption" tone={tone} style={styles.name}>
          Projeto de demonstração da FoxTI
        </Text>
      </Pressable>
      <Text variant="caption" tone={tone} style={styles.center}>
        A fazenda, as vacas e os números são inventados.
      </Text>
      <Text variant="caption" tone={tone} style={styles.center}>
        © 2026 FoxTI. Todos os direitos reservados.
      </Text>
    </View>
  );
}

function FoxSymbol() {
  return (
    <Svg width={26} height={26} viewBox="8 4 184 192" aria-hidden>
      <Path
        fill="#FFFFFF"
        d="M8 116L9.5 115L88.6 115L49 133L84.6 180.6L83 181.22ZM192 116L190.5 115L111.4 115L151 133L115.4 180.6L117 181.22Z"
      />
      <Path
        fill="#FF5C1A"
        d="M24 4L78 68L122 68L176 4L192 116L114 116L153 133L117 181.22L100 196L83 181.22L47 133L86 116L8 116Z"
      />
      <Path
        fill="#1F0F24"
        d="M57 78L74 82.5L74 111L57 111ZM143 78L126 82.5L126 111L143 111ZM86 165L114 165L103 180L97 180Z"
      />
    </Svg>
  );
}

const styles = StyleSheet.create({
  footer: { alignItems: 'center', gap: space.xs, paddingVertical: space.l },
  link: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    minHeight: touchSize.minimum,
    paddingHorizontal: space.m,
  },
  name: { textDecorationLine: 'underline' },
  center: { textAlign: 'center' },
  pressed: { opacity: 0.6 },
});
