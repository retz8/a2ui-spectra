/**
 * The catalog's Provider: the wrapper that scopes the catalog's sheets, its Material 3 tokens, its
 * components' styles and its typeface, and carries the appearance. Nothing is written to `:root`.
 */
import {useEffect, useState, type CSSProperties, type ReactNode} from 'react';

import './tokens.css';
import './styles.css';

const DARK = '(prefers-color-scheme: dark)';

/** Follows the OS appearance. */
function useSystemAppearance(): 'light' | 'dark' {
  const [appearance, setAppearance] = useState<'light' | 'dark'>(() =>
    window.matchMedia?.(DARK).matches ? 'dark' : 'light',
  );
  useEffect(() => {
    const query = window.matchMedia?.(DARK);
    if (!query) return;
    const onChange = () => setAppearance(query.matches ? 'dark' : 'light');
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);
  return appearance;
}

/** Roboto, bundled under a family name the catalog owns (see styles.css). */
const FONT_STACK = "'mail-sample-roboto', Roboto, system-ui, sans-serif";

/** Wraps every surface drawn with this catalog. `display: contents` keeps it out of layout. */
export function Provider({children}: {children: ReactNode}) {
  const appearance = useSystemAppearance();
  return (
    <div
      className="mail-sample"
      data-appearance={appearance}
      style={{display: 'contents', fontFamily: FONT_STACK} as CSSProperties}
    >
      {children}
    </div>
  );
}
