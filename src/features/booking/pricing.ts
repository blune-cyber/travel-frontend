export function breakdown(price: number, people: number) {
  const total = price * people;
  const stay = Math.round(total * 0.6);
  const activities = Math.round(total * 0.3);
  return { total, stay, activities, fees: total - stay - activities };
}
