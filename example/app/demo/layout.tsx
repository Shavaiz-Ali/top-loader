import { playground } from '../docs/navigation';
import { pageMetadata } from '../seo';

export const metadata = pageMetadata(playground.href, 'Progress Bar Playground', playground.description);

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return children;
}
