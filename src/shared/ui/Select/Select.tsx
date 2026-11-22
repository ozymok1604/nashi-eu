'use client';

import type { ChangeEvent, FocusEvent, KeyboardEvent, PointerEvent } from 'react';

import { cn } from '@shared/lib';

import { Icon } from '../Icon/Icon';
import type { IconName } from '../Icon/icons';
import styles from './Select.module.scss';

export type SelectOption<T extends string> = {
  value: T;
  label: string;
};

/** Rendered as a native <optgroup>: a non-selectable heading with its options below. */
export type SelectOptionGroup<T extends string> = {
  label: string;
  options: readonly SelectOption<T>[];
};

export type SelectItem<T extends string> = SelectOption<T> | SelectOptionGroup<T>;

const isGroup = <T extends string>(item: SelectItem<T>): item is SelectOptionGroup<T> => 'options' in item;

const flattenOptions = <T extends string>(items: readonly SelectItem<T>[]): SelectOption<T>[] =>
  items.flatMap((item) => (isGroup(item) ? item.options : [item]));

type SelectProps<T extends string> = {
  id: string;
  label: string;
  value: T;
  options: readonly SelectItem<T>[];
  onChange: (value: T) => void;
  /** Decorative icon shown inside the control, on the left. */
  iconName?: IconName;
  /** Marks (via the icon color) that a non-default value is selected. */
  active?: boolean;
  className?: string;
};

export const Select = <T extends string>({
  id,
  label,
  value,
  options,
  onChange,
  iconName,
  active = false,
  className,
}: SelectProps<T>) => {
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const option = flattenOptions(options).find((item) => item.value === event.target.value);
    if (option) {
      onChange(option.value);
    }
  };

  // Browsers show the focus ring on <select> even after a mouse/touch click. Mark pointer
  // focus so CSS can hide the ring; keyboard focus (Tab, arrows) still shows it.
  const markPointerFocus = (event: PointerEvent<HTMLSelectElement>) => {
    event.currentTarget.dataset.pointerFocus = 'true';
  };

  const clearPointerFocus = (event: FocusEvent<HTMLSelectElement> | KeyboardEvent<HTMLSelectElement>) => {
    delete event.currentTarget.dataset.pointerFocus;
  };

  return (
    <div className={cn(styles.field, className)}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.control}>
        {iconName && <Icon name={iconName} size="sm" className={cn(styles.icon, active && styles.iconActive)} />}
        <select
          id={id}
          value={value}
          onChange={handleChange}
          onPointerDown={markPointerFocus}
          onKeyDown={clearPointerFocus}
          onBlur={clearPointerFocus}
          className={cn(styles.select, iconName && styles.withIcon, active && styles.active)}
        >
          {options.map((item) =>
            isGroup(item) ? (
              <optgroup key={item.label} label={item.label}>
                {item.options.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </optgroup>
            ) : (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ),
          )}
        </select>
        <Icon name="chevronDown" size="sm" className={styles.chevron} />
      </div>
    </div>
  );
};
