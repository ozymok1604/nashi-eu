import type { Location, LocationId, Place, Region, RegionId } from '../model/location.types';
import { locations, regions } from '../model/locations.const';

const locationLabels = new Map<LocationId, string>(locations.map((location) => [location.id, location.label]));
const locationMap = new Map<LocationId, Location>(locations.map((location) => [location.id, location]));
const regionMap = new Map<RegionId, Region>(regions.map((region) => [region.id, region]));

export const isLocationId = (value: string | null | undefined): value is LocationId =>
  locations.some((location) => location.id === value);

export const isRegionId = (value: string | null | undefined): value is RegionId =>
  regions.some((region) => region.id === value);

export const getLocationLabel = (id: LocationId): string => locationLabels.get(id) ?? id;

/** e.g. "у Спліті"; falls back to the plain label. */
export const getLocationLabelIn = (id: LocationId): string => locationMap.get(id)?.labelIn ?? getLocationLabel(id);

export const getRegion = (id: RegionId): Region | undefined => regionMap.get(id);

/** Towns matched by a location filter selection (a whole region or one town). */
export const getPlaceTowns = (place: Place): readonly LocationId[] =>
  place.kind === 'region' ? (getRegion(place.id)?.towns ?? []) : [place.id];
