import './Badge.css';

function Badge({
  children,
  status = 'new',
  size = 'medium',
  className = '',
  ...props
}) {
  const badgeClasses = [
    'ui-badge',
    `ui-badge-${status}`,
    `ui-badge-${size}`,
    className
  ].filter(Boolean).join(' ');

  return (
    <span className={badgeClasses} {...props}>
      {children}
    </span>
  );
}

export default Badge;