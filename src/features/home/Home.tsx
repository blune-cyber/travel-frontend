import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { favoriteQuery } from '@/services/collections';
import type { Journey } from '@/services/catalog';
import { priceNote } from '@/domain/format';
import { Hero } from './Hero';
import { Catalog } from '@/components/Catalog';
import { DestinationCard } from '@/components/DestinationCard';
import { TripCard } from '@/components/TripCard';
import { Photo, picture } from '@/components/Picture';
import { Heading } from '@/components/Heading';
import { ActionLink, Button } from '@/components/Button';
import { Icon } from '@/components/Icon';
import l from '@/styles/layout.module.css';
import s from './Home.module.css';

const categories = [
  ['Coastal', 'amalfi'],
  ['Culture', 'marrakech'],
  ['Nature', 'bali'],
  ['Adventure', 'cappadocia'],
] as const;
function Section({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const node = ref.current;

    if (!node || !window.IntersectionObserver) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        node.dataset.ready = '';
        observer.disconnect();
      }
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return (
    <section ref={ref} className={s.block} aria-label={label}>
      {children}
    </section>
  );
}
function Invitation({ catalog }: { catalog: Journey[] }) {
  const { data } = useQuery(favoriteQuery);
  const id = data?.find((f) => f.kind === 'destination')?.id;
  const saved = catalog.find((j) => j.place.id === id)?.place;
  const image = (saved ?? catalog.find((j) => j.place.id === 'amalfi')?.place ?? catalog[0]?.place)
    ?.images[0];
  return (
    <Section label="Planning invitation">
      <div className={picture(s.invite)}>
        {image && <Photo image={image} />}
        <h2>
          {saved ? 'Still dreaming of' : 'Your trip,'}{' '}
          <em>{saved ? saved.name + '?' : 'your way.'}</em>
        </h2>
        <p>Choose your dates and daily budget. We’ll sketch a route you can change, day by day.</p>
        <ActionLink variant="primary" to={saved ? '/planner?destination=' + saved.id : '/planner'}>
          <Icon name="compass" />
          Plan my trip
        </ActionLink>
      </div>
    </Section>
  );
}
function Curated({ catalog }: { catalog: Journey[] }) {
  return (
    <Section label="Curated destinations">
      <Heading
        section
        title="Curated"
        accent="destinations"
        kicker="Waylune picks"
        action={
          <ActionLink to="/destinations">
            <Icon name="grid" />
            View all destinations
          </ActionLink>
        }
      />
      <div className={l.grid}>
        {catalog.slice(0, 4).map((j) => (
          <DestinationCard key={j.place.id} journey={j} />
        ))}
      </div>
    </Section>
  );
}
function Experiences({ catalog }: { catalog: Journey[] }) {
  return (
    <Section label="Travel experiences">
      <Heading section title="Find your" accent="travel style" />
      <div className={l.grid}>
        {categories.map(([style, id]) => {
          const place =
            catalog.find((j) => j.place.id === id)?.place ??
            catalog.find((j) => j.place.style === style)?.place;
          return (
            place && (
              <Link
                className={picture(s.experience, true)}
                key={style}
                to={'/destinations?style=' + style}
              >
                <Photo image={place.images[style === 'Coastal' ? 1 : 0]} />
                <Icon name={style} />
                <h3 className={s.name}>{style}</h3>
              </Link>
            )
          );
        })}
      </div>
    </Section>
  );
}
function Featured({ catalog }: { catalog: Journey[] }) {
  const featured = ['wadi-rum', 'kyoto', 'amalfi']
    .map((id) => catalog.find((j) => j.place.id === id))
    .filter((j) => j !== undefined);
  return (
    <Section label="Featured trips">
      <Heading
        section
        title="Featured"
        accent="trips"
        action={<ActionLink to="/packages">All packages</ActionLink>}
      />
      <div className={[l.grid, l.three].join(' ')}>
        {(featured.length ? featured : catalog.slice(0, 3)).map((j) => (
          <TripCard key={j.offer.id} journey={j} />
        ))}
      </div>
      <p className={[l.small, s.note].join(' ')}>{priceNote}</p>
    </Section>
  );
}
const sections = {
  curated: Curated,
  experiences: Experiences,
  featured: Featured,
  invitation: Invitation,
};
export function ComponentPreview() {
  const { section } = useParams();
  const navigate = useNavigate();
  const Preview = Object.entries(sections).find(([key]) => key === section)?.[1];
  return (
    <main tabIndex={-1}>
      {section === 'footer' ? (
        <Footer replay={() => navigate('/')} />
      ) : (
        Preview && <Catalog>{(items) => <Preview catalog={items} />}</Catalog>
      )}
      <nav className={s.review} aria-label="Review">
        <ActionLink to="/components">All components</ActionLink>
        <ActionLink to="/">Full homepage</ActionLink>
      </nav>
    </main>
  );
}
function Discovery({ catalog }: { catalog: Journey[] }) {
  return (
    <>
      {Object.entries(sections).map(([key, Part]) => (
        <Part key={key} catalog={catalog} />
      ))}
    </>
  );
}
function Footer({ replay }: { replay: () => void }) {
  return (
    <Section label="Footer">
      <footer className={s.foot}>
        <div>
          <Link className={s.name} to="/" onClick={() => window.scrollTo(0, 0)}>
            Waylune
          </Link>
          <p>Where will you wander next?</p>
        </div>
        <div>
          <strong>Discover</strong>
          <Link to="/destinations">Destinations</Link>
          <Link to="/packages">Travel packages</Link>
        </div>
        <div>
          <strong>Plan</strong>
          <Link to="/planner">Plan my trip</Link>
          <Link to="/favorites">My favorites</Link>
          <Link to="/trips">My trips</Link>
        </div>
        <div>
          <strong>Prototype</strong>
          <Link to="/components">Review components</Link>
          <Button variant="text" onClick={replay}>
            Replay entrance animation
          </Button>
        </div>
        <p className={[s.fine, l.small].join(' ')}>
          Waylune · Illustrative travel ideas and prices. This prototype takes no bookings.
        </p>
      </footer>
    </Section>
  );
}
export function Home() {
  const [replay, setReplay] = useState(0);
  return (
    <main tabIndex={-1}>
      <Hero key={replay} />
      <Catalog>{(items) => <Discovery catalog={items} />}</Catalog>
      <Footer
        replay={() => {
          window.scrollTo(0, 0);
          setReplay((n) => n + 1);
        }}
      />
    </main>
  );
}
