import { AnchorHTMLAttributes, MouseEvent, useEffect, useRef, useSyncExternalStore } from 'react';
import { brand } from './brand';

const changed = 'app-navigate';
// The first page is opened by the browser itself: it keeps its own focus and scroll place
let opened = false;

export function go(to: string, replace = false) {
  history[replace ? 'replaceState' : 'pushState'](null, '', to);
  opened = true;
  if (!location.hash) scrollTo(0, 0);
  window.dispatchEvent(new Event(changed));
}

function listen(update: () => void) {
  const back = () => {
    opened = true;
    update();
  };
  window.addEventListener(changed, update);
  window.addEventListener('popstate', back);
  return () => {
    window.removeEventListener(changed, update);
    window.removeEventListener('popstate', back);
  };
}
export const usePath = () => useSyncExternalStore(listen, () => location.pathname);

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { href: string };

export function Link({ href, onClick, ...rest }: LinkProps) {
  function click(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    // A new tab, a download or a prevented click stays with the browser
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    go(href);
  }
  const current = usePath() === href.split('#')[0] ? 'page' : undefined;
  return <a href={href} onClick={click} aria-current={current} {...rest} />;
}

/** Sets the title, and after a change of page moves the focus to its heading, so screen readers read it */
export function useHeading(title: string) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    document.title = title === brand.name ? title : `${title} | ${brand.name}`;
  }, [title]);
  useEffect(() => {
    if (opened && !location.hash) heading.current?.focus({ preventScroll: true });
  }, []);
  return { ref: heading, tabIndex: -1 } as const;
}
