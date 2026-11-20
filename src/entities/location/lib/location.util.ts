import type { LocationId } from '../model/location.types';
import { locations } from '../model/locations.const';

const locationLabels = new Map<LocationId, string>(locations.map((location) => [location.id, location.label]));

export const isLocationId = (value: string | null | undefined): value is LocationId =>
  locations.some((location) => location.id === value);

export const getLocationLabel = (id: LocationId): string => locationLabels.get(id) ?? id;
