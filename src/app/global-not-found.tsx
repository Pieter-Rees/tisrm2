import SiteLayout from './(site)/layout';
import NotFound from './(site)/not-found';

export { metadata } from './(site)/metadata';

/**
 * The site and the CMS admin each have their own root layout, so Next has no
 * app-wide layout for URLs that match no route. This page renders the site
 * layout around the site's 404 content, as before the CMS was added.
 */
export default function GlobalNotFound() {
  return (
    <SiteLayout>
      <NotFound />
    </SiteLayout>
  );
}
