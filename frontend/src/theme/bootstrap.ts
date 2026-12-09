import { applyAppearance, deviceTheme, readAppearance } from './preferences';
import { safeSolarSnapshot } from './solar';

const appearance = readAppearance();
const system = deviceTheme();
const resolved =
  appearance.theme === 'solar'
    ? (safeSolarSnapshot(new Date())?.theme ?? system)
    : appearance.theme === 'system'
      ? system
      : appearance.theme;
applyAppearance(appearance.skin, resolved);
