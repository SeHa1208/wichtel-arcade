import { useState } from 'react';
import Story from './components/Story.jsx';
import Arcade from './components/Arcade.jsx';
import Gallery from './components/Gallery.jsx';
import { MagicBackground } from './components/Effects.jsx';
import { APP_TITLE } from './config.js';

// Der Story-Reiter erscheint nur, wenn die Seite einmal mit #story geöffnet wurde.
// So sehen alle anderen nur die Arcade.
function initStory() {
  if (location.hash.toLowerCase().includes('story')) {
    localStorage.setItem('wichtel_story', '1');
    return true;
  }
  return localStorage.getItem('wichtel_story') === '1';
}

export default function App() {
  const [storyEnabled] = useState(initStory);
  const tabs = [
    ...(storyEnabled ? [{ id: 'story', label: '📜 Story' }] : []),
    { id: 'arcade', label: '🔮 Arcade' },
    { id: 'gallery', label: '🖼 Galerie' },
  ];
  const [tab, setTab] = useState(storyEnabled ? 'story' : 'arcade');
  const [dir, setDir] = useState('from-right');
  const active = tabs.findIndex((t) => t.id === tab);

  const pick = (id) => {
    const i = tabs.findIndex((t) => t.id === id);
    setDir(i < active ? 'from-left' : 'from-right');
    setTab(id);
  };

  return (
    <div className="app">
      <MagicBackground />
      <header className="top">
        <h1><span className="title-glow">✦ {APP_TITLE} ✦</span></h1>
        <p className="subtitle">Die Zauberprüfungen</p>
        <nav className="tabs" style={{ gridTemplateColumns: `repeat(${tabs.length}, 1fr)`, '--tabs': tabs.length }}>
          <span className="tab-indicator" style={{ transform: `translateX(${active * 100}%)` }} />
          {tabs.map((t) => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => pick(t.id)}>{t.label}</button>
          ))}
        </nav>
      </header>
      <main key={tab} className={'tab-in ' + dir}>
        {tab === 'story' ? <Story /> : tab === 'gallery' ? <Gallery /> : <Arcade />}
      </main>
    </div>
  );
}
