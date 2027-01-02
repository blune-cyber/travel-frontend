import { describe, it, expect } from 'vitest';
import { buildDays, dateError, totals, defaults } from './plan';
import { destination, itinerary, travelPackage } from '@/domain/contracts';
import { joinCatalog } from '@/services/catalog';
import { matches } from '@/domain/filters';
import { plus, duration } from '@/domain/format';
import destinations from '@/mock-json/destinations.json';
import packages from '@/mock-json/packages.json';
import itineraries from '@/mock-json/itineraries.json';

const places = destination.array().parse(destinations);
const catalog = joinCatalog(
  places,
  travelPackage.array().parse(packages),
  itinerary.array().parse(itineraries),
);
const settings = {
  ...defaults(),
  start: '2027-02-16',
  end: '2027-02-20',
  stops: ['kyoto', 'santorini'],
};
describe('planning', () => {
  it('splits days across stops in selection order', () => {
    const days = buildDays(settings, catalog);
    expect(days.map((d) => d.destinationId)).toEqual([
      'kyoto',
      'kyoto',
      'kyoto',
      'santorini',
      'santorini',
    ]);
    expect(days[3]?.activity).toBe('Blue domes in Oia');
  });
  it('handles leap days and inclusive end dates', () => {
    expect(plus('2028-02-28', 1)).toBe('2028-02-29');
    expect(duration('2028-02-28', '2028-03-01')).toBe(3);
    expect(duration('2027-01-01', '2027-01-01')).toBe(1);
  });
  it.each(['2027-02-15', '2027-02-16', '2027-03-18', ''])(
    'rejects impossible stay ending on %s',
    (end) => {
      expect(dateError({ ...settings, end })).toBeTruthy();
    },
  );
  it('keeps the allowance separate from a multi-traveler estimate', () => {
    const days = buildDays({ ...settings, stops: ['santorini'] }, catalog);
    expect(totals({ budget: 150, days, people: 2 })).toEqual({
      allowance: 1500,
      estimate: 1850,
      remaining: -350,
    });
  });
});
describe('catalog', () => {
  it('fails on incomplete relationships', () =>
    expect(() => joinCatalog(places, [], [])).toThrow());
  it('combines search, duration, style and budget', () => {
    const params = new URLSearchParams({
      q: 'TURKIYE',
      duration: '1–3 days',
      style: 'Adventure',
      budget: 'Up to $500',
    });
    const found = catalog.filter((j) => matches(j.place, j.offer.price, params));
    expect(found.map((j) => j.place.id)).toEqual(['cappadocia']);
  });
});
