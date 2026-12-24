import type { GameSettings, PlayerHudState, RoundResult } from './types';

export interface HudSnapshot {
  roundTimeLeft: number;
  roundDuration: number;
  isPaused: boolean;
  players: PlayerHudState[];
}

type EventMap = {
  'hud:update': HudSnapshot;
  'round:complete': RoundResult;
  'game:pause': boolean;
  'settings:changed': GameSettings;
};

type Listener<T> = (payload: T) => void;

class TypedEventBus {
  private listeners = new Map<keyof EventMap, Set<Listener<unknown>>>();

  public on<K extends keyof EventMap>(event: K, listener: Listener<EventMap[K]>): () => void {
    let set = this.listeners.get(event);
    if (!set) {
      set = new Set();
      this.listeners.set(event, set);
    }
    set.add(listener as Listener<unknown>);
    return () => {
      set?.delete(listener as Listener<unknown>);
    };
  }

  public emit<K extends keyof EventMap>(event: K, payload: EventMap[K]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    for (const listener of set) {
      (listener as Listener<EventMap[K]>)(payload);
    }
  }

  public clear(): void {
    this.listeners.clear();
  }
}

export const gameEventBus = new TypedEventBus();
