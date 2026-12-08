import { useState } from 'react';
import Story from './components/Story.jsx';
import Arcade from './components/Arcade.jsx';
import { SnowBackground } from './components/Effects.jsx';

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
      <SnowBackground />
      <header className="top">
        <h1>🎄 Wichtel-Arcade</h1>
        {storyEnabled && (
          <nav className="tabs">
            <button className={tab === 'story' ? 'active' : ''} onClick={() => setTab('story')}>📜 Story</button>
            <button className={tab === 'arcade' ? 'active' : ''} onClick={() => setTab('arcade')}>🕹️ Arcade</button>
          </nav>
        )}
      </header>
      <main>{tab === 'story' ? <Story /> : <Arcade />}</main>
    </div>
  );
}
