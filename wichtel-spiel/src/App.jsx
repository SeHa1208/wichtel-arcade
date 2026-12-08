import { useState } from 'react';
import Story from './components/Story.jsx';
import Arcade from './components/Arcade.jsx';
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
  const [tab, setTab] = useState(storyEnabled ? 'story' : 'arcade');

  return (
    <div className="app">
      <MagicBackground />
      <header className="top">
        <h1><span className="title-glow">✦ {APP_TITLE} ✦</span></h1>
        <p className="subtitle">Die Zauberprüfungen</p>
        {storyEnabled && (
          <nav className="tabs">
            <span className="tab-indicator" style={{ transform: `translateX(${tab === 'story' ? 0 : 100}%)` }} />
            <button className={tab === 'story' ? 'active' : ''} onClick={() => setTab('story')}>📜 Story</button>
            <button className={tab === 'arcade' ? 'active' : ''} onClick={() => setTab('arcade')}>🔮 Arcade</button>
          </nav>
        )}
      </header>
      <main key={tab} className={'tab-in ' + (tab === 'story' ? 'from-left' : 'from-right')}>
        {tab === 'story' ? <Story /> : <Arcade />}
      </main>
    </div>
  );
}
