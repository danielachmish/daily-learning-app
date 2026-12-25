import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg';

import { colors } from '../theme/colors';

const RAV_RATIO = 700 / 637;
const WIDTH = 480; // the app frame's own maximum; narrower screens crop the sides

/** Turquoise rays fanning out from below the sun: 4° wide, every 14°. */
function raysPath(height: number): string {
  const cx = WIDTH / 2;
  const cy = height * 1.18;
  const reach = 900;
  const point = (degrees: number) => {
    const angle = (degrees * Math.PI) / 180;
    return `${(cx + reach * Math.sin(angle)).toFixed(1)} ${(cy - reach * Math.cos(angle)).toFixed(1)}`;
  };
  let path = '';
  for (let start = -84; start < 90; start += 14) path += `M${cx} ${cy}L${point(start)}L${point(start + 4)}Z`;
  return path;
}

/** The welcome picture above the login and registration forms. */
export function AuthHero({ height = 330 }: { height?: number }) {
  const ravHeight = height * 0.91;
  const sunRadius = height * 0.515;
  return (
    <View style={[styles.hero, { height }]}>
      <Svg width={WIDTH} height={height} viewBox={`0 0 ${WIDTH} ${height}`} style={styles.backdrop}>
        <Defs>
          <RadialGradient id="sun" cx="50%" cy="40%" r="60%">
            <Stop offset="0" stopColor={colors.sun1} />
            <Stop offset="1" stopColor={colors.sun2} />
          </RadialGradient>
        </Defs>
        <Path d={raysPath(height)} fill={colors.teal} fillOpacity={0.16} />
        <Circle cx={WIDTH / 2} cy={height * 0.85} r={sunRadius} fill="url(#sun)" opacity={0.9} />
      </Svg>
      <Image
        source={require('../../assets/brand/rav.png')}
        style={{ height: ravHeight, width: ravHeight * RAV_RATIO }}
        resizeMode="contain"
        accessibilityLabel="הרב יגאל כהן"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    backgroundColor: colors.cream2,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  backdrop: { position: 'absolute', top: 0, left: '50%', marginLeft: -WIDTH / 2 },
});
