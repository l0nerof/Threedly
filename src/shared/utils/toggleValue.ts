/** Adds the value to the list, or takes it out when it is there. */
export function toggleValue<TValue>(values: TValue[], value: TValue): TValue[] {
  return values.includes(value)
    ? values.filter((item) => item !== value)
    : [...values, value];
}
