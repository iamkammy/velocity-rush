import type { InputSnapshot } from '../engine/raceEngine';

export type Action = 'pause' | 'camera' | 'restart' | 'horn';

type Handler = (action: Action) => void;

const GAME_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  'ShiftLeft',
  'ShiftRight',
  'KeyW',
  'KeyA',
  'KeyS',
  'KeyD',
]);

class InputController {
  private keys = new Set<string>();
  readonly touch = {
    throttle: false,
    brake: false,
    left: false,
    right: false,
    nitro: false,
    handbrake: false,
  };
  private handlers = new Set<Handler>();
  private attached = false;

  attach(): void {
    if (this.attached || typeof window === 'undefined') return;
    this.attached = true;

    window.addEventListener('keydown', this.onKeyDown, { passive: false });
    window.addEventListener('keyup', this.onKeyUp, { passive: false });
    window.addEventListener('blur', this.onBlur);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    const code = e.code;
    const target = e.target as HTMLElement | null;
    const typing =
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target?.isContentEditable === true;
    if (GAME_KEYS.has(code) && !typing) e.preventDefault();

    if (e.repeat) return;
    this.keys.add(code);

    switch (code) {
      case 'Escape':
      case 'KeyP':
        this.emit('pause');
        break;
      case 'KeyC':
        this.emit('camera');
        break;
      case 'KeyR':
        this.emit('restart');
        break;
      case 'KeyH':
        this.emit('horn');
        break;
      default:
        break;
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keys.delete(e.code);
    if (GAME_KEYS.has(e.code)) e.preventDefault();
  };

  private onBlur = (): void => {
    this.keys.clear();
    Object.keys(this.touch).forEach((k) => {
      (this.touch as Record<string, boolean>)[k] = false;
    });
  };

  private emit(action: Action): void {
    this.handlers.forEach((h) => h(action));
  }

  onAction(handler: Handler): () => void {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  setTouch(key: keyof InputController['touch'], value: boolean): void {
    this.touch[key] = value;
  }

  get snapshot(): InputSnapshot {
    const k = this.keys;
    const left = k.has('KeyA') || k.has('ArrowLeft') || this.touch.left;
    const right = k.has('KeyD') || k.has('ArrowRight') || this.touch.right;
    return {
      throttle: k.has('KeyW') || k.has('ArrowUp') || this.touch.throttle,
      brake: k.has('KeyS') || k.has('ArrowDown') || this.touch.brake,
      steer: (right ? 1 : 0) - (left ? 1 : 0),
      nitro: k.has('ShiftLeft') || k.has('ShiftRight') || this.touch.nitro,
      handbrake: k.has('Space') || this.touch.handbrake,
    };
  }

  clearTouch(): void {
    Object.keys(this.touch).forEach((key) => {
      (this.touch as Record<string, boolean>)[key] = false;
    });
  }
}

export const input = new InputController();
