import { locations } from '@entities/location';
import type { LocationId } from '@entities/location';
import { Select } from '@shared/ui';
import type { SelectOption } from '@shared/ui';

type LocationValue = LocationId | '';

const ALL_LOCATIONS: LocationValue = '';

const options: readonly SelectOption<LocationValue>[] = [
  { value: ALL_LOCATIONS, label: 'Усі міста' },
  ...locations.map((location) => ({ value: location.id, label: location.label })),
];

type LocationFilterProps = {
  value: LocationId | null;
  onChange: (locationId: LocationId | null) => void;
  className?: string;
};

export const LocationFilter = ({ value, onChange, className }: LocationFilterProps) => (
  <Select<LocationValue>
    id="location-filter"
    label="Місто"
    value={value ?? ALL_LOCATIONS}
    options={options}
    onChange={(next) => onChange(next === ALL_LOCATIONS ? null : next)}
    iconName="mapPin"
    active={value !== null}
    className={className}
  />
);
