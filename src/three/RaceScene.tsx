import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGameStore, useHudStore } from '../store/useGameStore';
import {
  buildResult,
  consumeSounds,
  raceState,
  startRace,
  updateRace,
} from '../engine/raceEngine';
import { input } from '../input/InputController';
import { audio } from '../audio/AudioManager';
import { getTrack } from '../data/tracks';
import type { Quality } from '../types';
import { ThemeWorld } from './environments/ThemeWorld';
import { PlayerCar } from './Vehicles';
import { ObstaclePool, TrafficPool } from './Vehicles';
import { Particles } from './Particles';
import { CameraRig } from './CameraRig';

function RaceLoop({ nonce }: { nonce: number }) {
  const hudAccum = useRef(0);
  const prevGear = useRef(1);
  const reported = useRef(false);

  useEffect(() => {
    reported.current = false;
    hudAccum.current = 0;
    prevGear.current = 1;
  }, [nonce]);

  useFrame((_, delta) => {
    const st = raceState;
    if (!st.active && !st.finished) return;

    const snapshot = input.snapshot;
    const paused = useGameStore.getState().paused;
    st.paused = paused;
    updateRace(delta, snapshot);

    const kmh = Math.max(0, Math.round(st.speed * 3.6));
    const band = Math.min(0.999, Math.max(0, st.speedRatio)) * 6;
    const gear = Math.min(6, Math.floor(band) + 1);
    const rpm = 0.22 + (band - Math.floor(band)) * 0.78;

    const sounds = consumeSounds();
    if (!paused) {
      if (sounds.crash > 0) audio.playCrash();
      if (sounds.nearMiss > 0) audio.playNearMiss();
      if (sounds.boost) audio.playBoost();
    }

    if (paused) {
      audio.setEngine(0, false, false);
      audio.setScreech(0);
    } else {
      audio.setEngine(Math.min(1, st.speedRatio * 1.1), snapshot.throttle, st.boosting);
      const screech =
        (snapshot.handbrake ? 0.9 : 0) +
        (Math.abs(st.steer) > 0.8 && st.speed > 28 ? 0.35 : 0) +
        (st.offroad && st.speed > 12 ? 0.5 : 0);
      audio.setScreech(screech);
    }

    if (gear !== prevGear.current) {
      if (st.speed > 6 && !paused) audio.playShift();
      prevGear.current = gear;
    }

    hudAccum.current += delta;
    if (hudAccum.current > 0.07) {
      hudAccum.current = 0;
      const store = useGameStore.getState();
      const best = store.bests[`${st.mode}:${st.trackId}`] ?? 0;
      useHudStore.setState({
        speed: kmh,
        gear,
        rpm: Math.round(rpm * 100),
        nitro: Math.round(st.nitro),
        distance: Math.floor(st.distance),
        time: st.time,
        timeLeft: st.timeLeft,
        score: Math.floor(st.score),
        best,
        lives: st.lives,
        collisions: st.collisions,
        nearMisses: st.nearMisses,
        boosting: st.boosting,
        maxSpeed: Math.round(st.maxSpeed * 3.6),
        checkpoint: st.checkpoint,
        target: st.target,
      });
    }

    if (st.finished && !reported.current) {
      reported.current = true;
      audio.stopEngine();
      audio.setScreech(0);
      useGameStore.getState().finishRace(buildResult());
    }
  });

  return null;
}

export function RaceScene({ quality }: { quality: Quality }) {
  const nonce = useGameStore((s) => s.raceNonce);
  const trackId = useGameStore((s) => s.trackId);
  const cameraMode = useGameStore((s) => s.settings.camera);
  const theme = getTrack(trackId);

  useEffect(() => {
    const store = useGameStore.getState();
    startRace({
      carId: store.carId,
      trackId: store.trackId,
      mode: store.mode,
      colorIndex: store.colorIndex,
      difficulty: store.settings.difficulty,
      sensitivity: store.settings.sensitivity,
    });
    audio.ensure();
    audio.startEngine();
    audio.startMusic({
      tempo: theme.musicTempo,
      root: theme.musicRoot,
      mode: theme.musicMode,
    });

    const onVisibility = () => {
      if (document.hidden) {
        useGameStore.getState().setPaused(true);
        audio.setEngine(0, false, false);
        audio.setScreech(0);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      audio.stopEngine();
      audio.stopMusic();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nonce]);

  return (
    <>
      <RaceLoop nonce={nonce} />
      <ThemeWorld theme={theme} quality={quality} />
      <PlayerCar />
      <TrafficPool count={18} />
      <ObstaclePool count={14} />
      <Particles />
      <CameraRig mode={cameraMode} />
    </>
  );
}
