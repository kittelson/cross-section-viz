import {
  AlertTriangle,
  Bike,
  Bus,
  Car,
  DollarSign,
  Footprints,
  Globe,
  Leaf,
  RefreshCcw,
} from 'lucide-react';

export const SAFETY_ICON = <AlertTriangle className="h-4 w-4" />;
export const ECONOMIC_ICON = <DollarSign className="h-4 w-4" />;
export const ENVIRONMENTAL_ICON = <Leaf className="h-4 w-4" />;
export const ACCESS_TO_DESTINATIONS_ICON = <Globe className="h-4 w-4" />;
export const MODE_SHIFT_ICON = <RefreshCcw className="h-4 w-4" />;

export const GOAL_ICONS = {
  safety: SAFETY_ICON,
  economic: ECONOMIC_ICON,
  environmental: ENVIRONMENTAL_ICON,
  accessToDestinations: ACCESS_TO_DESTINATIONS_ICON,
  modeShift: MODE_SHIFT_ICON,
} as const;

export const MEASURE_MODE_ICONS = {
  bike: <Bike className="h-5 w-5" />,
  pedestrian: <Footprints className="h-5 w-5" />,
  transit: <Bus className="h-5 w-5" />,
  vehicle: <Car className="h-5 w-5" />,
} as const;
