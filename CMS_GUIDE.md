# Edit your website

1. Sign in at https://app.pagescms.org/ with FathimaDoole.
2. Install/authorize the GitHub app for only FathimaDoole/Website. Open the main branch.
3. Select Homepage, any section, or Blog articles. Edit fields and save. The existing Pages workflow rebuilds the site.
4. Upload public images and PDFs to Media. Select files in the editor to show them on the site. Blog entries use plain text and a published switch.

All repository content is public, including drafts and uploaded files. Never add private information. The CMS is hosted externally; no credentials are stored on this site. Check Actions for build failures. Current page layout remains a single scrolling portfolio.

## Navigation
Homepage, About Me, Research, Publications, Blogs, Projects, SheVoz, Learning Hub, CV / Résumé, Contact. Use Blogs to edit the section introduction and Blog articles to create posts. Media is an editor utility, not a public navigation section. Publications, episodes and learning resources currently use section text and a single external link; structured lists are planned. The former Expertise content remains in the repository but is not displayed.

## Portfolio content

Use Pages CMS for homepage and section fields. The homepage editor at /?edit=1 only saves drafts in your browser and exports HTML for review. To publish, update the matching CMS fields or commit source changes to main. Never replace an Astro component with the exported document.

- src/content/profile.json holds experience and project entries.
- src/content/scholar.json contains a snapshot of the linked Google Scholar records, including abstracts. Update it manually as new records appear.
- src/content/linkedin.json contains summaries and links to original articles. Local articles can still use the article collection.
- public/studio contains typography, styles and scripts. public/uploads holds the source artwork.
- The contact page drafts a message locally for LinkedIn. It does not store or submit messages.

Run SITE_BASE=/ SITE_URL=https://fathimadoole.com npm run build for the custom domain.

## Search and AI discovery

The production build generates robots.txt and sitemap.xml. Keep the descriptions in src/lib/discovery.ts and public biography in sync with job or affiliation changes. Research briefs use source identifiers from src/content/briefs.json. Each new brief creates a page, search result and sitemap entry. Only add published evidence with verified author attribution.

Run SITE_BASE=/ SITE_URL=https://fathimadoole.com npm run build and then node src/check-discovery.mjs to check metadata. The visual editor uses browser-local storage. Browser drafts never change indexed content.

## Homepage chapters

The opening frame uses home.json. Edit the dated Scholar counts, methods and prepared questions in src/content/explore.json. Verify the date and all counts together when refreshing the snapshot. Research records count the entries in scholar.json, which include abstracts. Visit the homepage sections using #journey, #impact, #lab, #papers, #methods, #writing and #ask.

The question search ranks prepared answers in the browser and sends no query to a model or server. Keep each source link aligned with its answer. The lipid illustration is conceptual and has no experimental values.
