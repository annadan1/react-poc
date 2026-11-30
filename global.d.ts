import type { ReactNode } from 'react';

declare module 'react' {
  export function useEffectEvent<Args extends unknown[], Result>(
    callback: (...args: Args) => Result,
  ): (...args: Args) => Result;

  export function Activity(props: {
    children: ReactNode;
    mode: 'hidden' | 'visible';
  }): ReactNode;
}
