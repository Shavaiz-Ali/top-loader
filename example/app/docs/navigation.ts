import { guideNames, guides, type Guide, type GuideContent } from './content';

export type Section = { id: string; title: string; keywords?: string };
export type DocEntry = { title: string; href: string; description: string; sections: Section[] };

export const overview: DocEntry = {
  title: 'Overview', href: '/', description: 'A top progress bar for navigation and async work in any JavaScript app.',
  sections: [
    { id: 'how-it-works', title: 'How Top Loader works', keywords: 'progress animation crawl' },
    { id: 'install', title: 'Installation', keywords: 'npm package install' },
    { id: 'first-run', title: 'Run the live example', keywords: 'demo async track' },
    { id: 'frameworks', title: 'Frameworks' },
    { id: 'reference', title: 'Customization and API' },
  ],
};

export const gettingStarted: DocEntry = {
  title: 'Get started', href: '/docs', description: 'Install Top Loader with npm, import the stylesheet, and track your first asynchronous operation with the JavaScript progress bar.',
  sections: [
    { id: 'install', title: 'Install', keywords: 'npm package' },
    { id: 'quick-start', title: 'Track an operation', keywords: 'promise async createTopLoader fetch' },
    { id: 'live-example', title: 'Live example' },
    { id: 'frameworks', title: 'Framework guides' },
    { id: 'migration', title: 'Migrating from Next Top Loader' },
  ],
};

export const styling: DocEntry = {
  title: 'Custom CSS', href: '/docs/styling', description: 'Customize the Top Loader progress bar and spinner with CSS variables and custom classes for color, height, and placement.',
  sections: [
    { id: 'classes', title: 'Add a class', keywords: 'className spinnerClassName CSS modules' },
    { id: 'stylesheet', title: 'Write your stylesheet', keywords: 'loadline-color loadline-height CSS variables' },
    { id: 'react', title: 'Use with React or Next.js' },
  ],
};

export const api: DocEntry = {
  title: 'API reference', href: '/docs/api', description: 'Look up Top Loader methods, TypeScript options, and React hooks for tracking requests, setting progress, and configuring the loader.',
  sections: [
    { id: 'methods', title: 'Core methods', keywords: 'start finish setProgress begin track reset getState subscribe destroy' },
    { id: 'options', title: 'Options', keywords: 'color height speed easing shadow showSpinner initialPosition crawl crawlSpeed zIndex label target' },
    { id: 'react', title: 'React and Next.js APIs', keywords: 'LoaderProvider TopLoader useLoader useTopLoader' },
    { id: 'cleanup', title: 'Cleanup', keywords: 'unsubscribe destroy' },
  ],
};

export function guideEntry(slug: Guide): DocEntry {
  const guide: GuideContent = guides[slug];
  const sections = [{ id: 'setup', title: 'Setup' }, { id: 'behavior', title: 'Behavior and lifecycle' }];
  if (guide.extra) sections.push({ id: 'router-example', title: guide.extra.title });
  return { title: guide.title, href: `/docs/${slug}`, description: guide.intro, sections };
}

export const playground: DocEntry = {
  title: 'Playground', href: '/demo', description: 'Try Top Loader in your browser. Simulate requests and change the progress bar color, height, speed, and spinner.',
  sections: [{ id: 'code-example', title: 'Current configuration' }],
};

export const groups = [
  { title: 'Overview', entries: [overview, gettingStarted] },
  { title: 'Framework guides', entries: guideNames.map(guideEntry) },
  { title: 'Reference', entries: [styling, api] },
];

export const entries = groups.flatMap((group) => group.entries);

export const searchEntries = [...entries, playground].flatMap(({ title, href, description, sections }) => [
  { title, href, context: '', terms: description },
  ...sections.map((section) => ({
    title: section.title, href: `${href}#${section.id}`, context: title, terms: section.keywords ?? '',
  })),
]);
