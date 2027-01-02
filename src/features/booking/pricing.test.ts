import { it, expect } from 'vitest';
import { breakdown } from './pricing';
it.each([1, 2, 7, 12])('accounts for every dollar for %i travelers', (people) => {
  const { stay, activities, fees, total } = breakdown(725, people);
  expect(stay + activities + fees).toBe(total);
  expect(total).toBe(people * 725);
});
