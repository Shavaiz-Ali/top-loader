type Icon = 'theme' | 'search' | 'previous' | 'next' | 'outline';

const size: Record<Icon, number> = { theme: 24, search: 16, previous: 16, next: 16, outline: 20 };

export function DocsIcon({ name }: { name: Icon }) {
  return (
    <span className={`docs-icon docs-icon-${name}`} aria-hidden="true">
      <img className="icon-light" src={`/docs-icons/light-${name}.svg`} width={size[name]} height={size[name]} alt="" />
      <img className="icon-dark" src={`/docs-icons/dark-${name}.svg`} width={size[name]} height={size[name]} alt="" />
    </span>
  );
}
