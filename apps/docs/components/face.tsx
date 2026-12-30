import type { CSSProperties } from 'react';

export type Hue = 'green' | 'blue' | 'red' | 'orange' | 'purple' | 'cyan' | 'pink' | 'yellow' | 'teal' | 'coral';

/** Each bot's colour, the same one it wears in the pictures (scripts/studio/story.mjs). Delio is steel. */
const COLOURS = {
  delio: null,
  assistant: 'green',
  atlas: 'orange',
  buzz: 'red',
  coach: 'orange',
  dev: 'cyan',
  echo: 'teal',
  fern: 'green',
  inbox: 'blue',
  lens: 'red',
  minutes: 'teal',
  nib: 'coral',
  ops: 'yellow',
  quill: 'pink',
  sage: 'purple',
  scout: 'purple',
  sigma: 'pink',
  vera: 'yellow',
  watch: 'orange',
} as const satisfies Record<string, Hue | null>;

export type FaceName = keyof typeof COLOURS;
/** null is Delio's own steel. */
export const hueOf = (name: FaceName): Hue | null => COLOURS[name];

/** Sets --hue on an element with the class `hued`, which makes the tints for everything inside (global.css). Steel is grey, on a ground of every colour. */
export const hue = (name: Hue | null): CSSProperties =>
  (name
    ? { '--hue': `var(--hue-${name})`, '--hue-text': `var(--hue-${name}-text)`, '--ground-fill': 'initial' }
    : { '--hue': 'var(--ink-3)', '--hue-text': 'var(--ink-2)', '--ground-fill': 'var(--rainbow)' }) as CSSProperties;

/** The delio in one colour, as the app draws it. scripts/studio/faces.mjs makes the pictures. */
export function Delio({ colour, size = 24, className = '', style }: { colour: Hue | 'delio'; size?: number; className?: string; style?: CSSProperties }) {
  return <img src={`/screenshots/site/faces/${colour}${size > 44 ? '' : '-s'}.webp`} alt="" width={size} height={size} decoding="async" style={{ width: size, height: size, ...style }} className={`not-prose shrink-0 ${className}`} />;
}

export function Face({ name, ...rest }: { name: FaceName; size?: number; className?: string }) {
  return <Delio colour={hueOf(name) ?? 'delio'} {...rest} />;
}
