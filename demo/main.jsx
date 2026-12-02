import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import MatrixRain from '../src';
import './style.css';

const palettes = {
  'Terminal green': { leadColor: '224, 255, 224', trailColor: '30, 215, 102', accentColor: '55, 255, 225' },
  'Glacier blue': { leadColor: '237, 252, 255', trailColor: '61, 172, 255', accentColor: '144, 232, 255' },
  'Amber': { leadColor: '255, 246, 201', trailColor: '245, 152, 53', accentColor: '255, 220, 105' },
};
const alphabets = { 'Katakana and digits': '', Binary: '01', Hexadecimal: '0123456789ABCDEF' };

function App() {
  const [palette, setPalette] = useState('Terminal green');
  const [alphabet, setAlphabet] = useState('Katakana and digits');
  const [speed, setSpeed] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [copyStatus, setCopyStatus] = useState('');
  const colors = palettes[palette];
  const characters = alphabets[alphabet];
  const props = { fit: 'parent', opacity: 0.95, speed, ...colors };
  if (characters) props.characters = characters;
  const attributes = Object.entries(props).map(([name, value]) => {
    const jsxValue = typeof value === 'number' ? `{${value}}` : JSON.stringify(value);
    return `        ${name}=${jsxValue}`;
  }).join('\n');
  const example = `import MatrixRain from '@ianalloway/matrix-rain';

export default function Preview() {
  return (
    <div style={{ position: 'relative', height: 320, background: '#060b10' }}>
      <MatrixRain
${attributes}
      />
    </div>
  );
}`;

  async function copyExample() {
    try {
      await navigator.clipboard.writeText(example);
      setCopyStatus('Copied.');
    } catch {
      setCopyStatus('Select the JSX below to copy it manually.');
    }
  }

  return <>
    <header><a href="https://github.com/ianalloway/matrix-rain">matrix-rain</a><a href="https://github.com/ianalloway/matrix-rain#props">Prop reference ↗</a></header>
    <main>
      <h1>Matrix rain playground</h1>
      <p className="intro">Customize the animation, then copy the React component settings.</p>
      <div className="workbench">
        <section className="preview" aria-label="Live animation preview">
          {playing && <MatrixRain {...props} />}
          {!playing && <p className="overlay stopped">Preview stopped</p>}
          <p className="overlay reduced">Animation is off while reduced motion is enabled.</p>
        </section>
        <section className="controls" aria-label="Animation settings" onChange={() => setCopyStatus('')}>
          <label htmlFor="palette">Palette</label>
          <select id="palette" value={palette} onChange={e => setPalette(e.target.value)}>{Object.keys(palettes).map(name => <option key={name}>{name}</option>)}</select>
          <label htmlFor="alphabet">Alphabet</label>
          <select id="alphabet" value={alphabet} onChange={e => setAlphabet(e.target.value)}>{Object.keys(alphabets).map(name => <option key={name}>{name}</option>)}</select>
          <label htmlFor="speed">Fall speed <output htmlFor="speed">{speed}×</output></label>
          <input id="speed" type="range" min="0.25" max="2.5" step="0.25" value={speed} onChange={e => setSpeed(Number(e.target.value))} />
          <button className="motion-control" onClick={() => setPlaying(!playing)}>{playing ? 'Stop preview' : 'Start preview'}</button>
        </section>
      </div>
      <section className="code">
        <div className="code-heading"><h2>Your JSX</h2><button onClick={copyExample}>Copy JSX</button></div>
        <span className="copy-status" role="status">{copyStatus}</span>
        <pre><code>{example}</code></pre>
      </section>
    </main>
  </>;
}

createRoot(document.getElementById('root')).render(<App />);
