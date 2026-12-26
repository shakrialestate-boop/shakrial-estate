import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Button from '../ui/Button.jsx';
import Icon from '../ui/Icon.jsx';
import Logo from './Logo.jsx';
import AnnouncementBar from './AnnouncementBar.jsx';
import { applyPage, brand, navLinks } from '../../data/content.js';
import { useSite } from '../../data/SiteData.jsx';
import { useMediaQuery } from '../../hooks/useMediaQuery.js';
import { useScrolled } from '../../hooks/useScrolled.js';
import { useSwipeDismiss } from '../../hooks/useSwipeDismiss.js';
import { cx } from '../../lib/cx.js';

const dots = ['bg-pop-blue', 'bg-pop-green', 'bg-pop-yellow-mark', 'bg-pop-red'];

/** Transparent over the hero, solid white once scrolled. On mobile the menu drops down from the top. */
export default function Navbar() {
  const site = useSite();
  const scrolled = useScrolled();
  const [open, setOpen] = useState(false); // dialog is open
  const [shown, setShown] = useState(false); // sheet is slid in
  const { pathname } = useLocation();
  const dialog = useRef(null);
  const sheet = useRef(null);
  const header = useRef(null);
  const links = navLinks.filter((link) => !link.needs || site[link.needs]?.length);
  const desktop = useMediaQuery('(min-width: 1024px)');
  const close = () => setShown(false);
  const swipe = useSwipeDismiss(sheet, { direction: 'up', onDismiss: close });

  useEffect(close, [pathname, desktop]);

  // Pages whose title sits on plain white get the solid bar from the top
  const [lightHero, setLightHero] = useState(false);
  useLayoutEffect(() => {
    const check = () => setLightHero(Boolean(document.querySelector('[data-hero-light]')));
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.getElementById('main') ?? document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);
  const solid = scrolled || lightHero;

  // Heroes pad by --header-h, which grows when the announcement bar shows or wraps
  useLayoutEffect(() => {
    const node = header.current;
    const root = document.documentElement;
    const update = () => root.style.setProperty('--header-h', `${node.offsetHeight}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    return () => {
      observer.disconnect();
      root.style.removeProperty('--header-h');
    };
  }, []);

  // Open: show the dialog, then slide in on the next frame. Close: slide out, then close it.
  useEffect(() => {
    const node = dialog.current;
    if (open && !node.open) {
      node.showModal();
      requestAnimationFrame(() => setShown(true));
    }
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  useEffect(() => {
    if (shown || !open) return undefined;
    const timer = setTimeout(() => {
      dialog.current?.close();
      setOpen(false);
    }, 320); // matches --duration-sheet
    return () => clearTimeout(timer);
  }, [shown, open]);

  const isCurrent = (to) => to === pathname || (to !== '/' && pathname.startsWith(`${to}/`));

  return (
    <>
      <header
        ref={header}
        className={cx(
          'fixed inset-x-0 top-0 z-header transition duration-base',
          solid ? 'bg-white text-text shadow-raised' : 'on-dark bg-transparent text-white',
        )}
      >
        <AnnouncementBar />
        <div className="container-page flex h-navbar items-center justify-between gap-6">
          <Link to="/" viewTransition className="flex shrink-0 items-center gap-3 whitespace-nowrap">
            <Logo />
            <span className="leading-none">
              <span className="block text-body font-medium leading-none">{brand.shortName}</span>
              <span className="mt-1 block text-small uppercase leading-none">{brand.descriptor}</span>
            </span>
          </Link>

          <nav aria-label="Main" className="hidden gap-5 lg:flex xl:gap-8">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                viewTransition
                aria-current={isCurrent(link.to) ? 'page' : undefined}
                className={cx('border-b py-2 text-small transition-colors', isCurrent(link.to) ? 'border-current' : 'border-transparent hover:border-current')}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <Button to="/apply" size="sm" variant={solid ? 'primary' : 'glass'} className="hidden shrink-0 whitespace-nowrap lg:inline-flex">
            {applyPage.nav}
          </Button>

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            className="flex size-control-sm items-center justify-center border border-current lg:hidden"
          >
            <Icon as={Menu} />
          </button>
        </div>
      </header>

      <dialog
        ref={dialog}
        onCancel={(event) => { event.preventDefault(); close(); }}
        onClick={(event) => event.target === dialog.current && close()}
        aria-label="Menu"
        className="ui-sharp m-0 mb-auto max-h-full w-full max-w-full bg-transparent p-0 backdrop:bg-overlay lg:hidden"
      >
        <div
          ref={sheet}
          {...swipe}
          className={cx(
            'pt-safe touch-none bg-white text-text shadow-float transition-transform duration-sheet',
            shown ? 'translate-y-0' : '-translate-y-full',
          )}
        >
          <div className="container-page">
            <div className="flex h-navbar items-center justify-between">
              <span className="flex gap-1" aria-hidden="true">
                {dots.map((d) => <span key={d} className={cx('size-2', d)} />)}
              </span>
              <button type="button" onClick={close} aria-label="Close menu" className="flex size-control-sm items-center justify-center bg-surface">
                <Icon as={X} />
              </button>
            </div>
            <nav aria-label="Mobile" className="flex flex-col">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  viewTransition
                  onClick={close}
                  aria-current={isCurrent(link.to) ? 'page' : undefined}
                  className="flex min-h-control items-center justify-between border-b text-body aria-[current=page]:font-medium aria-[current=page]:text-pop-blue"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
            <div className="my-6 flex flex-col gap-3">
              <Button to="/apply" onClick={close} className="w-full">{applyPage.nav}</Button>
              <Button to="/contact" onClick={close} variant="outline" className="w-full">Contact Us</Button>
            </div>
            <span aria-hidden="true" className="mx-auto mb-3 block h-1 w-12 bg-border" />
          </div>
        </div>
      </dialog>
    </>
  );
}
