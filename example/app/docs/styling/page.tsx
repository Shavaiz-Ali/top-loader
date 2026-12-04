import { Code } from '../../components/code';
import { styling } from '../navigation';
import { DocsArticle } from '../shell';
import { pageMetadata } from '../../seo';

export const metadata = pageMetadata(styling.href, 'Progress Bar Styling with CSS', styling.description);

export default function Styling() {
  return (
    <DocsArticle entry={styling} category="Reference">
      <p className="lede">Style the bar and spinner from your own stylesheet. Use CSS variables for color and height, or write ordinary CSS rules for details such as corner radius and spinner placement.</p>
      <h2 id="classes">Add a class</h2>
      <p>Pass <code>className</code> for the bar and <code>spinnerClassName</code> for the spinner. These hooks also work with scoped class names from CSS Modules.</p>
      <Code name="loader.ts" code={`import { createTopLoader } from '@shavaizali/top-loader';
import '@shavaizali/top-loader/styles.css';
import './theme.css';

const bar = createTopLoader({
  className: 'dashboard-bar',
  spinnerClassName: 'dashboard-spinner',
});`} />
      <h2 id="stylesheet">Write your stylesheet</h2>
      <Code name="theme.css" code={`.dashboard-bar {
  --loadline-color: #b64730;
  --loadline-height: 5px;
  border-radius: 0 0 4px 4px;
}

.dashboard-spinner {
  --loadline-color: #b64730;
  width: 22px;
  height: 22px;
  right: 24px;
}`} />
      <p>Import your stylesheet after the Top Loader stylesheet. The two CSS variables above take precedence over the corresponding options. Top Loader controls the bar’s translation as progress changes, so keep its <code>transform</code> rule intact.</p>
      <h2 id="react">Use with React or Next.js</h2>
      <Code name="layout.tsx" code={`<TopLoader className="dashboard-bar" spinnerClassName="dashboard-spinner" />`} />
    </DocsArticle>
  );
}
