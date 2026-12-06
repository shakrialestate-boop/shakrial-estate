import { Link } from 'react-router-dom';
import { cx } from '../../lib/cx.js';
import Icon from './Icon.jsx';

const variants = {
  primary: 'border-navy bg-navy text-white hover:bg-navy-hover',
  accent: 'border-blue bg-blue text-white hover:bg-blue-hover',
  outline: 'border-text bg-transparent text-text hover:bg-text hover:text-white',
  light: 'border-white bg-white text-text hover:bg-surface',
  glass: 'border-white bg-glass text-white hover:bg-white hover:text-text',
  whatsapp: 'border-whatsapp bg-whatsapp text-white hover:shadow-raised',
  danger: 'border-error bg-error text-white',
};

const sizes = {
  md: 'min-h-control px-8 text-body',
  sm: 'min-h-control-sm px-5 text-small',
};

/** Renders a router Link (to), an external link (href) or a button. */
export default function Button({ variant = 'primary', size = 'md', to, href, icon, iconAfter, className, children, ...props }) {
  const classes = cx(
    'inline-flex items-center justify-center gap-2 rounded-pill border text-center font-medium leading-none transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    sizes[size],
    className,
  );
  const content = (
    <>
      {icon && <Icon as={icon} />}
      <span>{children}</span>
      {iconAfter && <Icon as={iconAfter} />}
    </>
  );
  if (to) return <Link to={to} viewTransition className={classes} {...props}>{content}</Link>;
  if (href) {
    const external = href.startsWith('http');
    return (
      <a href={href} className={classes} {...(external && { target: '_blank', rel: 'noopener noreferrer' })} {...props}>
        {content}
      </a>
    );
  }
  return <button type="button" className={classes} {...props}>{content}</button>;
}
