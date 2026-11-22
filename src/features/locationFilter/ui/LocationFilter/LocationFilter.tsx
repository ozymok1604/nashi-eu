import { getLocationLabel, getRegion, isLocationId, isRegionId, regions } from '@entities/location';
import type { Place } from '@entities/location';
import { Select } from '@shared/ui';
import type { SelectItem } from '@shared/ui';

// Select values: '' (all), "region:<id>" (a city with all its nearby towns) or "town:<id>".
type PlaceValue = '' | `region:${string}` | `town:${string}`;

const ALL_PLACES: PlaceValue = '';

const toValue = (place: Place | null): PlaceValue => (place ? `${place.kind}:${place.id}` : ALL_PLACES);

const toPlace = (value: PlaceValue): Place | null => {
  const [kind, id] = value.split(':');
  if (kind === 'region' && isRegionId(id)) {
    return { kind: 'region', id };
  }
  if (kind === 'town' && isLocationId(id)) {
    return { kind: 'town', id };
  }
  return null;
};

/**
 * Each region is a group headed by its main city: first "Спліт і всі околиці" (selects
 * every town of the region), then the individual towns, main city first.
 */
const options: readonly SelectItem<PlaceValue>[] = [
  { value: ALL_PLACES, label: 'Усі міста' },
  ...regions.map((region) => ({
    label: region.label,
    options: [
      { value: toValue({ kind: 'region', id: region.id }), label: `${getLocationLabel(region.mainTown)} і всі околиці` },
      ...region.towns.map((town) => ({ value: toValue({ kind: 'town', id: town }), label: getLocationLabel(town) })),
    ],
  })),
];

type LocationFilterProps = {
  value: Place | null;
  onChange: (place: Place | null) => void;
  className?: string;
};

export const LocationFilter = ({ value, onChange, className }: LocationFilterProps) => {
  // A region link to an unknown region (e.g. removed later) falls back to "all".
  const safeValue = value?.kind === 'region' && !getRegion(value.id) ? null : value;

  return (
    <Select<PlaceValue>
      id="location-filter"
      label="Місто"
      value={toValue(safeValue)}
      options={options}
      onChange={(next) => onChange(toPlace(next))}
      iconName="mapPin"
      active={safeValue !== null}
      className={className}
    />
  );
};
