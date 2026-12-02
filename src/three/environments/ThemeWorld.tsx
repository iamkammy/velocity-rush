import * as THREE from 'three';
import { SkyDome, SceneLighting } from './Sky';
import { Road } from './Road';
import { Scenery } from './Scenery';
import type { Quality, TrackTheme } from '../../types';

export function ThemeWorld({ theme, quality }: { theme: TrackTheme; quality: Quality }) {
  return (
    <>
      <SkyDome theme={theme} />
      <SceneLighting theme={theme} quality={quality} />
      <Road theme={theme} />
      <Scenery key={theme.id} theme={theme} />
    </>
  );
}
