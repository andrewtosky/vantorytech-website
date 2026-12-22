"""Builds guide pages in site/ from the date code guide's header, styles and footer.

Run from anywhere: python3 tools/guides/build_guides.py
Each guide is a dict below: page file, titles, table of contents, body HTML and FAQs.
The body is plain HTML using the guide classes (guide-summary, checklist, guide-note, faq, guide-cta).
"""
import html, json, os, re

ROOT = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SITE = os.path.join(ROOT, 'site')
BASE = 'https://vantorytech.com/'
TODAY = '2026-12-09'

sys_path = os.path.dirname(os.path.abspath(__file__))
import sys
sys.path.insert(0, sys_path)
from guide_content import GUIDES  # noqa: E402

tpl = open(os.path.join(SITE, 'date-code-checks.html')).read()
head_end = tpl.index('<script type="application/ld+json">')
styles_start = tpl.index('<style>')
main_start = tpl.index('<main>')
main_end = tpl.index('</main>') + len('</main>')


def esc(s):
    return html.escape(s, quote=True)


def build(g):
    url = BASE + g['file']
    title = g['title_tag'] + ' · Vantory Technologies'
    d = g['description']
    head = tpl[:head_end]
    head = re.sub(r'<title>.*?</title>', '<title>%s</title>' % esc(title), head)
    head = head.replace('https://vantorytech.com/date-code-checks.html', url)
    head = re.sub(r'(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*"', lambda m: m.group(1) + esc(title) + '"', head)
    head = re.sub(r'(<meta (?:property="og:description"|name="twitter:description"|name="description") content=")[^"]*"', lambda m: m.group(1) + esc(d) + '"', head)
    article = {"@context": "https://schema.org", "@type": "Article", "headline": g['h1'], "description": d,
               "mainEntityOfPage": url, "inLanguage": "en-AU", "image": BASE + "assets/og-image.jpg",
               "datePublished": g.get("date", TODAY), "dateModified": g.get("modified", g.get("date", TODAY)),
               "author": {"@type": "Organization", "name": "Vantory Technologies", "url": BASE},
               "publisher": {"@type": "Organization", "name": "Vantory Technologies", "url": BASE}}
    crumbs = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Home", "item": BASE},
        {"@type": "ListItem", "position": 2, "name": "Guides", "item": BASE + "guides.html"},
        {"@type": "ListItem", "position": 3, "name": g['crumb'], "item": url}]}
    faq = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r'<[^>]+>', '', a)}} for q, a in g['faq']]}
    ld = ''.join('<script type="application/ld+json">%s</script>\n' % json.dumps(x, ensure_ascii=False) for x in (article, crumbs, faq))
    styles = tpl[styles_start:main_start]
    styles = styles.replace('.guide-note {', '.guide-table { width: 100%; min-width: 520px; border-collapse: collapse; font-size: 16px; }\n.guide-table th { text-align: left; font-size: 15px; color: var(--slate); font-weight: 600; padding: 0 12px 8px 0; border-bottom: 2px solid var(--line); }\n.guide-table td { padding: 10px 12px 10px 0; border-bottom: 1px solid var(--line); vertical-align: top; color: var(--ink); }\n.guide-note {', 1)
    toc = ''.join('<li><a href="#%s">%s</a></li>' % (i, esc(t)) for i, t in g['toc'])
    faq_html = ''.join('<details><summary>%s</summary><p>%s</p></details>' % (esc(q), a) for q, a in g['faq'])
    main = '''<main>
<section class="legal-head" aria-labelledby="page-title">
  <div class="wrap">
    <p class="crumbs"><a href="index.html">Home</a> / <a href="guides.html">Guides</a></p>
    <p class="eyebrow">Guide · %s</p>
    <h1 id="page-title">%s</h1>
    <p class="lead">%s</p>
    <p class="crumbs">Updated %s</p>
  </div>
</section>

<section class="legal-body">
  <div class="wrap legal-grid">
    <nav class="legal-toc" aria-label="On this page">
      <p class="legal-toc-title">On this page</p>
      <ol>%s<li><a href="#faq">Common questions</a></li></ol>
    </nav>

    <article class="legal-text">
%s
      <h2 id="faq">Common questions</h2>
      <div class="faq">%s</div>
%s
    </article>
  </div>
</section>
</main>''' % (g['topic'], esc(g['h1']), g['lead'], g.get('date_text', '9 December 2026'), toc, g['body'], faq_html, g['cta'])
    page = head + ld + styles + main + tpl[main_end:]
    open(os.path.join(SITE, g['file']), 'w').write(page)
    return len(page)


if __name__ == '__main__':
    # Build only the guide files named on the command line, or all of them if none are named.
    wanted = set(sys.argv[1:])
    for g in GUIDES:
        if wanted and g['file'] not in wanted:
            continue
        print(g['file'], build(g))
