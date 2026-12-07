import Link from 'next/link';
import { ProjectIcon } from '../components/project-icon';
import { repositoryUrl } from '../project';
import { pageMetadata } from '../seo';
import './support.css';

const issuesUrl = `${repositoryUrl}/issues`;
const sponsorshipUrl = `${issuesUrl}/new?title=Sponsorship%20inquiry`;

export const metadata = pageMetadata(
  '/contact',
  'Support',
  'Support Top Loader by starring the GitHub repository or asking about sponsorship. Find setup guides and report issues.',
);

export default function Contact() {
  return (
    <section className="shell support-page">
      <header className="support-intro">
        <h1>Support</h1>
        <p className="lede">Help other developers discover Top Loader, or support the work that keeps it maintained.</p>
      </header>

      <div className="support-options">
        <section className="support-card support-card-feature" aria-labelledby="support-star">
          <div className="support-star-art" aria-hidden="true"><ProjectIcon name="star" size={124} /></div>
          <span className="support-icon"><ProjectIcon name="star" /></span>
          <h2 id="support-star">Star on GitHub</h2>
          <p>A star helps other developers find Top Loader and makes it easy to revisit the project.</p>
          <a className="button primary" href={repositoryUrl}>
            <ProjectIcon name="github" size={17} />
            Star the repository
          </a>
        </section>

        <section className="support-card" aria-labelledby="support-sponsor">
          <span className="support-icon"><ProjectIcon name="heart" /></span>
          <h2 id="support-sponsor">Sponsor development</h2>
          <p>Interested in supporting maintenance, framework testing, or documentation? Start a public conversation on GitHub.</p>
          <a className="button secondary" href={sponsorshipUrl}>Discuss sponsorship</a>
        </section>
      </div>

      <section className="support-help" aria-labelledby="support-help">
        <div>
          <h2 id="support-help">Need help with Top Loader?</h2>
          <p>Check the setup guide for your framework. If you run into a bug, share your framework version, loader configuration, and a small example that reproduces it.</p>
        </div>
        <div className="support-help-links">
          <Link className="button secondary" href="/docs">Read the documentation</Link>
          <a className="text-link" href={issuesUrl}>GitHub issues</a>
        </div>
      </section>
    </section>
  );
}
