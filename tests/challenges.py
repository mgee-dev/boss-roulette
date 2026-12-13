"""Browser acceptance checks for sharing from a nested GitHub Pages path."""
import functools
import json
import shutil
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse

from playwright.sync_api import expect, sync_playwright

PROJECT = Path(__file__).resolve().parents[1]
KEY = 'boss-roulette-v1:/boss-roulette/'


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def card_ids(page):
    return page.locator('#cards article').evaluate_all('cards => cards.map(card => card.dataset.id)')


def storage(page):
    return page.evaluate('Object.fromEntries(Object.entries(localStorage))')


def open_game(page, url):
    page.goto(url)
    expect(page.locator('#generate')).to_be_enabled()
    page.wait_for_selector('#cards[aria-busy=false]')


def test_device(browser, base, mobile):
    options = dict(viewport={'width': 390 if mobile else 1440, 'height': 850},
                   is_mobile=mobile, has_touch=mobile)
    sender = browser.new_context(**options)
    # Browser automation cannot interact with a physical OS share sheet.
    sender.add_init_script("""
        Object.defineProperty(navigator, 'share', {value: async ({url}) => {window.nativeURL = url}});
        Object.defineProperty(navigator, 'clipboard', {value: {writeText: async url => {window.copiedURL = url}}});
    """)
    page = sender.new_page()
    open_game(page, base + '?unrelated=omit#main')
    for count in (1, 3, 5):
        page.get_by_role('button', name=f'{count} boss' + ('es' if count > 1 else ''), exact=True).click()
        page.locator('#generate').click()
        expect(page.locator('#cards article')).to_have_count(count)
        expected = card_ids(page)
        sources = page.locator('#cards img').evaluate_all('imgs => imgs.map(img => img.src)')
        page.locator('#shareLineup').click()
        if not mobile:
            expect(page.locator('#status')).to_have_text('Link copied.')
        url = page.evaluate('window.nativeURL' if mobile else 'window.copiedURL')
        parsed = urlparse(url)
        assert not parsed.fragment and parsed.path == '/boss-roulette/'
        assert parse_qs(parsed.query) == {'lineup': [','.join(expected)]}

        visitor = browser.new_context(**options)
        guest = visitor.new_page()
        open_game(guest, base)
        guest.locator('#balanced').check()
        guest.locator('#noRepeat').check()
        guest.locator('#filters').click()
        guest.locator('#includeDlc').uncheck()
        guest.locator('#gameList input').first.uncheck()
        guest.locator('#closeFilters').click()
        guest.locator('#generate').click()
        guest.wait_for_selector('#cards[aria-busy=false]')
        guest.locator('.complete').first.click()
        expect(guest.locator('#wins')).to_have_text('1')
        before = storage(guest)
        own = card_ids(guest)
        assert own != expected and json.loads(before[KEY])['history']

        open_game(guest, url)
        for attempt in range(2):
            if attempt:
                guest.reload()
            preview = guest.locator('.challenge-list li')
            expect(preview).to_have_count(count)
            imgs = preview.locator('img')
            imgs.evaluate_all('async imgs => Promise.all(imgs.map(img => img.decode()))')
            assert imgs.evaluate_all('imgs => imgs.map(img => img.src)') == sources
            assert card_ids(guest) == own and storage(guest) == before
            assert guest.evaluate('document.documentElement.scrollWidth <= innerWidth')
        guest.locator('#closeModal').click()
        expect(guest.locator('#modal')).not_to_be_visible()
        assert card_ids(guest) == own and storage(guest) == before
        open_game(guest, url)
        guest.get_by_role('button', name='Use this lineup').click()
        expect(guest.locator('#modal')).not_to_be_visible()
        assert card_ids(guest) == expected
        expect(guest.locator('#wins')).to_have_text('1')
        expect(guest.locator('.complete:enabled')).to_have_count(count)
        guest.reload()
        expect(guest.locator('#cards article')).to_have_count(count)
        assert card_ids(guest) == expected, (card_ids(guest), expected)
        assert 'lineup=' not in guest.url, guest.url
        after = storage(guest)
        for key, value in before.items():
            if key != KEY:
                assert after[key] == value
        old, new = json.loads(before[KEY]), json.loads(after[KEY])
        for key in old.keys() - {'count', 'lineup', 'instances'}:
            assert old[key] == new[key], key
        visitor.close()
        print(f'Passed mobile={mobile}, count={count}', flush=True)

    page.evaluate("""Object.defineProperty(navigator.clipboard, 'writeText', {value:async () => {throw Error()}});
                     Object.defineProperty(window, 'matchMedia', {value:() => ({matches:false})})""")
    if not mobile:
        page.locator('#shareLineup').click()
        field = page.locator('#challengeURL')
        expect(field).to_have_value(url)
        assert field.evaluate('el => el.selectionEnd - el.selectionStart === el.value.length')
        page.locator('#closeModal').click()
    before = storage(page)
    for query, message in [('lineup=', 'invalid'), ('lineup=unknown-boss', 'removed'),
                           ('lineup=' + ','.join([expected[0]] * 2), 'twice'),
                           ('lineup=' + ','.join(expected + ['sixth']), 'invalid'),
                           ('lineup=x&lineup=y', 'invalid')]:
        open_game(page, base + '?' + query)
        expect(page.locator('#modalBody')).to_contain_text(message)
        expect(page.locator('#useLineup')).to_have_count(0)
        assert before == storage(page)
    sender.close()


if __name__ == '__main__':
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        (Path(tmp) / 'boss-roulette').symlink_to(PROJECT, target_is_directory=True)
        server = ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(QuietHandler, directory=tmp))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=shutil.which('chromium'))
        for mobile in (False, True):
            test_device(browser, f'http://127.0.0.1:{server.server_port}/boss-roulette/', mobile)
        browser.close()
        server.shutdown()
    print('Challenge sharing passed for one, three and five bosses on desktop and emulated mobile.')
