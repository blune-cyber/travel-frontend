import s from './Itinerary.module.css';
export function Itinerary({ activities }: { activities: string[] }) {
  return (
    <ol className={s.days}>
      {activities.map((activity, i) => (
        <li key={activity}>
          <strong>Day {i + 1}</strong>
          {activity}
        </li>
      ))}
    </ol>
  );
}
export function Highlights({ items }: { items: string[] }) {
  return (
    <ul className={s.bullets}>
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
