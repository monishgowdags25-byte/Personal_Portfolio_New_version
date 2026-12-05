import React, { useState } from 'react';
import { Activity, Award, ChessKnight, Database, Network, Pause, Play, PenTool, ScrollText } from 'lucide-react';

const groups = [
  {id: 'certifications', title: 'Certifications', kinds: ['Certifications'], icon: Award},
  {id: 'leadership', title: 'Leadership', kinds: ['Leadership'], icon: PenTool},
  {id: 'research', title: 'Research', kinds: ['Research presentation', 'Accepted for publication'], icon: ScrollText},
];
const entryIcons = {
  'NPTEL courses': Database,
  'AI and computer networks': Network,
  'MedSimplify AI': Activity,
  'Chaduranga research paper': ChessKnight,
};

function AchievementRow({group, entries}) {
  const length = Math.ceil(6 / entries.length) * entries.length;
  return <div className="achievement-row" id={group.id}>
    <h3>{group.title}</h3>
    <div className="achievement-window">
      <ul className="achievement-track" style={{'--cycle-length': length}}>
        {Array.from({length: length * 2}, (_, index) => {
          const entry = entries[index % entries.length];
          const Icon = entryIcons[entry.title] ?? group.icon;
          const duplicate = index >= entries.length;
          return <li className="achievement-card" key={index} data-alternate={index % length % 2 === 1 || undefined} aria-hidden={duplicate || undefined}>
            <div className="achievement-art" aria-hidden="true"><Icon size={37} strokeWidth={1.35}/></div>
            <div className="achievement-card-copy">
              <p className="eyebrow">{entry.period} · {entry.kind}</p>
              <h4>{entry.title}</h4>
              <p>{entry.description}</p>
            </div>
          </li>;
        })}
      </ul>
    </div>
  </div>;
}

export default function Achievements({timeline}) {
  const [paused, setPaused] = useState(false);
  return <section className="section content-section achievements" id="achievements" aria-labelledby="achievements-title" data-paused={paused}>
    <div className="achievement-heading">
      <h2 id="achievements-title">Achievements</h2>
      <button type="button" className="button secondary achievement-toggle" onClick={() => setPaused(value => !value)}>
        {paused ? <Play size={16} aria-hidden="true"/> : <Pause size={16} aria-hidden="true"/>}
        {paused ? 'Resume rows' : 'Pause rows'}
      </button>
    </div>
    {groups.map(group => {
      const entries = group.kinds.flatMap(kind => timeline.filter(item => item.kind === kind));
      return entries.length ? <AchievementRow key={group.id} group={group} entries={entries}/> : null;
    })}
  </section>;
}
