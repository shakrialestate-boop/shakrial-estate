import { useState } from 'react';
import Chip from '../ui/Chip.jsx';
import TeamCard from '../cards/TeamCard.jsx';
import { uniqueValues } from '../../lib/listings.js';

/** Team cards, with city tabs when members are in more than one city. */
export default function TeamGrid({ team, tabs = true }) {
  const [city, setCity] = useState('');
  const cities = uniqueValues(team, 'city');
  const shown = city ? team.filter((m) => m.city === city) : team;
  return (
    <>
      {tabs && cities.length > 1 && (
        <div role="group" aria-label="Filter team by city" className="mb-heading flex flex-wrap gap-2">
          <Chip active={!city} onClick={() => setCity('')}>All</Chip>
          {cities.map((c) => <Chip key={c} active={city === c} onClick={() => setCity(c)}>{c}</Chip>)}
        </div>
      )}
      <ul className="grid grid-cols-2 gap-3 md:gap-grid lg:grid-cols-4">
        {shown.map((member) => <TeamCard key={member.id} member={member} />)}
      </ul>
    </>
  );
}
