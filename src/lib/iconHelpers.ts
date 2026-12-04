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

export const GOAL_ICONS = {
  safety: AlertTriangle,
  economic: DollarSign,
  environmental: Leaf,
  accessToDestinations: Globe,
  modeShift: RefreshCcw,
} as const;

export const MEASURE_MODE_ICONS = {
  bike: Bike,
  pedestrian: Footprints,
  transit: Bus,
  vehicle: Car,
} as const;
