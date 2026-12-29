// © 2026 Audisio Filho (FoxTI). Todos os direitos reservados. Veja LICENSE.

import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { fonts } from '../theme/scale';
import { themedStyles, useTheme } from '../theme/theme';
import { Text } from './text';

const SIZES = {
  small: { width: 46, height: 40, fontSize: 18, top: 13 },
  large: { width: 92, height: 82, fontSize: 36, top: 29 },
} as const;

/** Brinco de orelha: o pescoço com o furo em cima, a placa embaixo. O furo é um corte de verdade. */
const TAG_SHAPE =
  'M36 4C36 1.8 37.8 0 40 0H52C54.2 0 56 1.8 56 4V17C56 19.5 57.5 21 60 21H82C87.5 21 92 25.5 92 31' +
  'V66C92 74.8 84.8 82 76 82H16C7.2 82 0 74.8 0 66V31C0 25.5 4.5 21 10 21H32C34.5 21 36 19.5 36 17Z' +
  'M46 5.5A5 5 0 1 0 46.01 5.5Z';

interface EarTagProps {
  tag: string;
  size?: keyof typeof SIZES;
}

export function EarTag({ tag, size = 'small' }: EarTagProps) {
  const { colors } = useTheme();
  const styles = useStyles();
  const { width, height, fontSize, top } = SIZES[size];
  if (tag === '') return null;
  return (
    <View style={{ width, height }} aria-label={`Brinco ${tag}`}>
      <Svg width={width} height={height} viewBox="0 0 92 82" aria-hidden>
        <Path d={TAG_SHAPE} fill={colors.tag} fillRule="evenodd" />
      </Svg>
      <Text
        style={[
          styles.number,
          {
            top,
            fontSize: tag.length > 3 ? fontSize * 0.75 : fontSize,
            lineHeight: fontSize * 1.2,
          },
        ]}
        numberOfLines={1}
        maxFontSizeMultiplier={1}
      >
        {tag}
      </Text>
    </View>
  );
}

const useStyles = themedStyles(({ colors }) => ({
  number: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontFamily: fonts.bold,
    color: colors.onTag,
  },
}));
