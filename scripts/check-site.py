#!/usr/bin/env python3
"""Check links, media, search targets and shared section IDs in a Jekyll build."""
import argparse
import json
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.duplicates = []
        self.links = []
        self.peer = None
        self.shared = set()
        self.member_count = 0
        self.fixture_rows = 0
        self.in_fixture = False
        self.in_body = False

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if 'dir-person' in attrs.get('class', '').split():
            self.member_count += 1
        if tag == 'details' and 'fixture' in attrs.get('class', '').split():
            self.in_fixture = True
        if tag == 'tbody':
            self.in_body = True
        if self.in_fixture and self.in_body and tag == 'tr':
            self.fixture_rows += 1
        if attrs.get('id'):
            if attrs['id'] in self.ids:
                self.duplicates.append(attrs['id'])
            self.ids.add(attrs['id'])
        if attrs.get('data-shared-anchors'):
            self.peer = attrs.get('href')
            self.shared = set(attrs['data-shared-anchors'].split())
        for key in ('href', 'src', 'poster', 'data-search-url'):
            if attrs.get(key):
                self.links.append(attrs[key])

    def handle_endtag(self, tag):
        if tag == 'tbody':
            self.in_body = False
        elif tag == 'details':
            self.in_fixture = False


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('directory', type=Path, nargs='?', default=Path('_site'))
    args = parser.parse_args()
    root = args.directory.resolve()
    if not (root / 'index.html').is_file():
        parser.error('Build directory must contain index.html')
    pages = {}
    for file in root.rglob('*.html'):
        page = Page()
        page.feed(file.read_text())
        pages[file] = page
    errors = []
    count = 0
    for file, page in pages.items():
        # A Markdown table next to an HTML comment can render as a paragraph.
        if page.fixture_rows != page.member_count:
            errors.append(f'{file.relative_to(root)}: member table has {page.fixture_rows} rows, expected {page.member_count}')
        for duplicate in page.duplicates:
            errors.append(f'{file.relative_to(root)}: duplicate id #{duplicate}')
        for href in page.links:
            count += 1
            url = urlsplit(href)
            if url.scheme or url.netloc:
                continue
            path = unquote(url.path)
            dest = root / path.lstrip('/') if path.startswith('/') else file.parent / path
            if not path:
                dest = file
            dest = dest.resolve()
            if not dest.is_relative_to(root):
                errors.append(f'{file.relative_to(root)}: escapes build: {href}')
                continue
            if dest.is_dir():
                dest /= 'index.html'
            if not dest.is_file():
                errors.append(f'{file.relative_to(root)}: missing target {href}')
            elif url.fragment and dest in pages and unquote(url.fragment) not in pages[dest].ids:
                errors.append(f'{file.relative_to(root)}: missing fragment {href}')
            if href == page.peer and dest in pages:
                peer = pages[dest]
                if page.shared != peer.shared:
                    errors.append(f'{file.relative_to(root)}: section IDs differ from {href}')
                for key in sorted(page.shared - (page.ids & peer.ids)):
                    errors.append(f'{file.relative_to(root)}: missing bilingual anchor #{key}')
    index = json.loads((root / 'search.json').read_text())
    for item in index:
        target = urlsplit(item['url'])
        path = root / target.path.lstrip('/') / 'index.html'
        if (target.scheme or target.netloc or path not in pages
                or (target.fragment and unquote(target.fragment) not in pages[path].ids)
                or item['lang'] not in ('en', 'zh')):
            errors.append(f'Invalid search entry: {item["url"]}')
    for error in errors:
        print(error)
    print(f'{len(pages)} pages, {count} links/assets, {len(index)} search entries, {len(errors)} errors')
    return bool(errors)

if __name__ == '__main__':
    raise SystemExit(main())
