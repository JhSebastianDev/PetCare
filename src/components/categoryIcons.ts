import { Footprints, Hotel, Scissors, Stethoscope } from 'lucide-react';
import type { ServiceCategory } from '../types';

/** Ícono de cada categoría del catálogo. */
export const CATEGORY_ICONS: Record<ServiceCategory, typeof Stethoscope> = {
  veterinaria: Stethoscope,
  paseo: Footprints,
  peluqueria: Scissors,
  guarderia: Hotel,
};
