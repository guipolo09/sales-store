import { useWindowDimensions } from 'react-native';
import { DeviceType } from '../types/common.types';
import { CONFIG } from '../constants/config';

export function useDeviceType(): DeviceType {
  const { width } = useWindowDimensions();
  return width >= CONFIG.TABLET_BREAKPOINT ? 'tablet' : 'phone';
}
