import { useEffect, useState } from 'react';
import { GameCanvas } from './three/GameCanvas';
import { MainMenu } from './screens/MainMenu';
import { CarSelectScreen } from './screens/CarSelect';
import { TrackSelectScreen } from './screens/TrackSelect';
import { SettingsScreen } from './screens/SettingsScreen';
import { HowToPlay } from './screens/HowToPlay';
import { ResultsScreen } from './screens/ResultsScreen';
import { RaceHUD } from './screens/RaceHUD';
import { PauseMenu } from './screens/PauseMenu';
import { TouchControls } from './ui/TouchControls';
import { useGameStore } from './store/useGameStore';
import { input } from './input/InputController';
import { audio } from './audio/AudioManager';
import { getTrack } from './data/tracks';

export default function App() {
  const screen = useGameStore((s) => s.screen);
  const paused = useGameStore((s) => s.paused);
  const trackId = useGameStore((s) => s.trackId);
  const settings = useGameStore((s) => s.settings);
  const [audioReady, setAudioReady] = useState(false);

  useEffect(() => {
    input.attach();

    const unlock = () => {
      audio.ensure();
      const current = useGameStore.getState().settings;
      audio.setVolumes(current.sfx, current.music, current.muted);
      setAudioReady(true);
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
    window.addEventListener('pointerdown', unlock);
    window.addEventListener('keydown', unlock);

    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, []);

  useEffect(() => {
    audio.setVolumes(settings.sfx, settings.music, settings.muted);
  }, [settings.sfx, settings.music, settings.muted]);

  // Menu / results ambience. The race scene owns its own music.
  useEffect(() => {
    input.clearTouch();
    if (screen === 'race' || !audioReady) return;
    const theme = getTrack(trackId);
    audio.startMusic({
      tempo: theme.musicTempo,
      root: theme.musicRoot,
      mode: theme.musicMode,
    });
  }, [screen, audioReady, trackId]);

  // Global race hotkeys.
  useEffect(() => {
    if (screen !== 'race') return;
    return input.onAction((action) => {
      const store = useGameStore.getState();
      if (store.screen !== 'race') return;
      if (action === 'pause') {
        store.setPaused(!store.paused);
        audio.playClick();
      } else if (action === 'camera') {
        store.cycleCamera();
        audio.playClick();
      } else if (action === 'restart') {
        store.restartRace();
      } else if (action === 'horn') {
        audio.playHorn();
      }
    });
  }, [screen]);

  return (
    <div className="relative h-full w-full overflow-hidden bg-ink">
      <GameCanvas />
      <div className="vignette" />
      <div className="scanlines opacity-40" />

      {screen === 'menu' && <MainMenu />}
      {screen === 'cars' && <CarSelectScreen />}
      {screen === 'garage' && <CarSelectScreen garage />}
      {screen === 'tracks' && <TrackSelectScreen />}
      {screen === 'settings' && <SettingsScreen />}
      {screen === 'howto' && <HowToPlay />}
      {screen === 'results' && <ResultsScreen />}
      {screen === 'race' && (
        <>
          <RaceHUD />
          {paused && <PauseMenu />}
          <TouchControls />
        </>
      )}

      <div className="portrait-hint pointer-events-none absolute inset-0 z-50 flex-col items-center justify-center bg-black/80 p-8 text-center backdrop-blur-md">
        <div className="font-display text-2xl font-bold tracking-[0.2em] text-white">ROTATE</div>
        <div className="mt-2 text-sm text-slate-400">
          Velocity Rush is best played in landscape. Turn your device sideways.
        </div>
      </div>
    </div>
  );
}
