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

type SelectProps<T extends string> = {
  id: string;
  label: string;
  value: T;
  options: readonly SelectOption<T>[];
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
    const option = options.find((item) => item.value === event.target.value);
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
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <Icon name="chevronDown" size="sm" className={styles.chevron} />
      </div>
    </div>
  );
};
