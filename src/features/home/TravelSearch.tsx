import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DestinationInput, Select, type Option } from '@/components/Select';
import { durations } from '@/domain/filters';
import { Icon } from '@/components/Icon';
import s from './TravelSearch.module.css';

const styles: Option[] = [
  { value: '', label: 'Any style', description: 'Keep your options open', icon: 'direction' },
  {
    value: 'Culture',
    label: 'Culture',
    description: 'History, art and local life',
    icon: 'history',
  },
  { value: 'Coastal', label: 'Coastal', description: 'Seaside towns and beaches', icon: 'waves' },
  {
    value: 'Adventure',
    label: 'Adventure',
    description: 'Hikes and exciting escapes',
    icon: 'peaks',
  },
  { value: 'Nature', label: 'Nature', description: 'Landscapes and quiet moments', icon: 'leaf' },
];
const lengths: Option[] = [
  { value: '', label: 'Any length', description: 'Explore at your own pace', icon: 'date' },
  { value: durations[0], label: durations[0], description: 'A short escape', icon: 'clock' },
  { value: durations[1], label: durations[1], description: 'A little more time', icon: 'date' },
  { value: durations[2], label: durations[2], description: 'A longer journey', icon: 'date' },
];
export function TravelSearch() {
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const [style, setStyle] = useState('');
  const [duration, setDuration] = useState('');
  function search() {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (style) params.set('style', style);
    if (duration) params.set('duration', duration);
    void navigate({ pathname: '/destinations', search: params.toString() });
  }
  return (
    <form
      className={s.travelSearch}
      aria-label="Find your next escape"
      onSubmit={(e) => {
        e.preventDefault();
        search();
      }}
    >
      <div className={s.field}>
        <DestinationInput value={q} onChange={setQ} />
      </div>
      <div className={s.field}>
        <Select
          label="Travel style"
          options={styles}
          icon="direction"
          value={style}
          onChange={setStyle}
        />
      </div>
      <div className={s.field}>
        <Select
          label="Duration"
          options={lengths}
          icon="date"
          value={duration}
          onChange={setDuration}
        />
      </div>
      <button type="submit" className={s.explore}>
        <Icon name="magnify" />
        <span>Explore</span>
      </button>
    </form>
  );
}
