"""Static checks for all local pages. Run from repository root after npm run build."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlparse, urljoin
from xml.etree import ElementTree
class HTML(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = set()
    def handle_starttag(self, tag, attrs):
        d = dict(attrs)
        if d.get('id'): self.ids.add(d['id'])
        if tag == 'a' and d.get('href'): self.links.append(d['href'])
root = Path('dist')
pages = {}
for f in root.rglob('index.html'):
    url = '/' + str(f.relative_to(root)).removesuffix('index.html')
    doc = HTML()
    doc.feed(f.read_text())
    pages[url] = doc
sitemap = ElementTree.parse(root/'sitemap.xml')
locations = [urlparse(x.text).path for x in sitemap.findall('.//{*}loc')]
assert len(locations) == 30 and len(set(locations)) == 30 and set(locations).issubset(pages)
errors = []
count = 0
for path, doc in pages.items():
    for href in doc.links:
        u = urlparse(urljoin('https://scaleastay.com'+path, href))
        if u.scheme not in ('http','https') or u.netloc != 'scaleastay.com': continue
        count += 1
        target = root/u.path.lstrip('/')
        if u.path.endswith('/'): target /= 'index.html'
        if not target.exists(): errors.append((path,href,'missing path'))
        elif u.fragment and u.path in pages and u.fragment not in pages[u.path].ids: errors.append((path,href,'missing fragment'))
for lang, apt, winter in [('it','appartamento-scalea-vicino-mare','soggiorni-lunghi-scalea'),('pl','apartament-scalea-blisko-morza','zimowe-dluzsze-pobyty-scalea')]:
    for path, doc in pages.items():
        if not path.endswith('/privacy/') and path.startswith('/'+lang+'/') and path.count('/')==3 and apt not in path and winter not in path:
            for href in [f'/{lang}/#about', f'/{lang}/{apt}/']:
                if href not in doc.links: errors.append((path,href,'missing guide action'))
print(f'{len(locations)} indexable pages, {len(pages)} HTML documents, {count} internal hrefs, {len(errors)} errors')
for error in errors: print(*error)
assert not errors
