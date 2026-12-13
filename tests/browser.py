"""Run the browser acceptance suite against a temporary nested Pages-style deployment."""
import functools
import json
import os
import shutil
import subprocess
import tempfile
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

PROJECT = Path(__file__).resolve().parents[1]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_database_navigation(page):
    dialog = page.locator("#modal")
    search = page.locator("#bossSearch")
    sections = page.locator(".dbgame")
    opener = page.locator("#navDb")
    saved_state = page.evaluate("JSON.stringify(localStorage)")

    for query in ["  Lies of P  ", ""]:
        opener.click()
        expect(search).to_have_value("")
        expect(page.locator(".dbgame[open]")).to_have_count(0)
        if query:
            search.fill(query)
            group = sections
        else:
            sections.first.locator("summary").click()
            group = sections.filter(has=page.locator("summary", has_text="Lies of P"))
            group.locator("summary").click()
        expected_sections = sections.evaluate_all("groups => groups.map(g => g.open)")
        assert sum(expected_sections) == (1 if query else 2)
        bosses = group.locator("li button")
        boss, neighbor = bosses.nth(-3), bosses.nth(-2)
        boss_name, next_name = boss.inner_text(), neighbor.inner_text()
        boss.evaluate("b => b.scrollIntoView({block:'center'})")
        offset = dialog.evaluate("d => d.scrollTop")
        top = boss.bounding_box()["y"]
        assert offset > 0
        boss.click()
        expect(page.locator("#modalTitle")).to_have_text(boss_name)
        expect(page.locator("#backDb")).to_be_focused()
        page.keyboard.press("Enter")
        expect(search).to_have_value(query)
        expect(boss).to_be_focused()
        assert sections.evaluate_all("groups => groups.map(g => g.open)") == expected_sections
        assert abs(dialog.evaluate("d => d.scrollTop") - offset) <= 1
        assert abs(boss.bounding_box()["y"] - top) <= 1
        page.keyboard.press("Tab")
        expect(neighbor).to_be_focused()
        page.keyboard.press("Enter")
        expect(page.locator("#modalTitle")).to_have_text(next_name)
        page.keyboard.press("Escape")
        expect(dialog).not_to_be_visible()
    assert page.evaluate("JSON.stringify(localStorage)") == saved_state


def run():
    with tempfile.TemporaryDirectory() as tmp, sync_playwright() as pw:
        base = Path(tmp)
        site = base / "project-pages"
        shutil.copytree(PROJECT, site, ignore=shutil.ignore_patterns(".git", "node_modules"))
        server = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(base)))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM") or shutil.which("chromium"))
        page = browser.new_page(viewport={"width": 1366, "height": 900})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(f"http://127.0.0.1:{server.server_port}/project-pages/")
        cards = page.locator(".boss-card")
        expect(cards).to_have_count(3)
        expect(page.locator("#regenSelected")).to_be_disabled()

        check_database_navigation(page)
        mobile = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mobile.goto(page.url)
        expect(mobile.locator(".boss-card")).to_have_count(3)
        check_database_navigation(mobile)
        mobile.close()

        def ids():
            return cards.evaluate_all("(cards)=>cards.map(c=>c.dataset.id)")

        def roll(button):
            page.locator(button).click()
            page.wait_for_function("document.querySelector('#cards').getAttribute('aria-busy') === 'false'")

        page.locator("#filters").click()
        page.locator("#verifiedOnly").check()
        expect(page.locator("#eligibleTotal")).to_have_text(page.locator("#verifiedTotal").inner_text())
        roll("#generate")
        expect(cards.locator("img.mask")).to_have_count(0)
        page.reload()
        page.locator("#filters").click()
        expect(page.locator("#verifiedOnly")).to_be_checked()
        page.locator("#verifiedOnly").uncheck()
        page.locator("#closeFilters").click()

        mode = page.locator("#balanced")
        expect(mode).not_to_be_checked()
        initial = ids()
        mode.check()
        assert ids() == initial
        page.reload()
        expect(mode).to_be_checked()
        assert ids() == initial
        for n in range(1, 6):
            page.locator("#countButtons button").nth(n-1).click()
            roll("#generate")
            expect(cards).to_have_count(n)
            assert len(set(ids())) == n
            assert page.locator(".cardimage img").evaluate_all("(v)=>v.every(i=>i.complete&&i.naturalWidth>0)")
        assert len(set(cards.evaluate_all("(v)=>v.map(c=>c.offsetTop)"))) == 1
        for positions in [[2], [0, 3], list(range(5))]:
            old = ids()
            page.evaluate('window.prior=[...document.querySelectorAll(".boss-card")]')
            for pos in positions:
                cards.nth(pos).locator("input").check()
            roll("#regenSelected")
            assert all((old[i] != ids()[i]) == (i in positions) for i in range(5))
            for pos in set(range(5)) - set(positions):
                assert page.evaluate('(i)=>prior[i]===document.querySelectorAll(".boss-card")[i]', pos)
            expect(page.locator(".boss-card input:checked")).to_have_count(0)
            expect(page.locator("#regenSelected")).to_be_disabled()
        old = ids()
        roll("#regenAll")
        assert all(a != b for a, b in zip(old, ids()))
        old = ids()
        page.reload()
        expect(cards).to_have_count(5)
        assert ids() == old
        page.locator("#filters").click()
        page.locator("#clearGames").click()
        expect(page.locator("#eligibleTotal")).to_have_text("0")
        roll("#generate")
        expect(page.locator("#status")).to_contain_text("No eligible")
        page.locator("#searchGames").fill("Minecraft")
        expect(page.locator("#gameList input")).to_have_count(1)
        page.locator("#gameList input").check()
        roll("#generate")
        expect(cards).to_have_count(2)
        expect(page.locator("#status")).to_contain_text("Only 2")
        page.locator("#mainOnly").check()
        expect(page.locator("#eligibleTotal")).to_have_text("1")
        roll("#generate")
        old = ids()
        cards.first.locator("input").check()
        roll("#regenSelected")
        assert ids() == old
        expect(page.locator("#status")).to_contain_text("No valid replacement")
        # A one-boss eligible pool guarantees a fresh instance of the same boss.
        button = cards.first.locator(".complete")
        instance = cards.first.get_attribute("data-instance")
        before_pool = page.locator("#eligibleTotal").inner_text()
        button.evaluate("(b)=>{b.click();b.click()}")
        expect(page.locator("#wins")).to_have_text("1")
        expect(button).to_be_disabled()
        expect(page.locator("#eligibleTotal")).to_have_text(before_pool)
        page.reload()
        expect(button).to_be_disabled()
        assert cards.first.get_attribute("data-instance") == instance
        roll("#generate")
        assert ids() == old and cards.first.get_attribute("data-instance") != instance
        button.click()
        expect(page.locator("#wins")).to_have_text("2")
        page.locator("#progressPanel summary").click()
        expect(page.locator("#totals")).to_contain_text("×2")
        with page.expect_download() as download:
            page.locator("#exportWins").click()
        backup = base / "backup.json"
        download.value.save_as(backup)
        page.locator("#historyPanel summary").click()
        expect(page.locator("#winList li")).to_have_count(2)
        page.locator("#findWin").fill("no matching boss")
        expect(page.locator("#winList")).to_contain_text("No matching")
        page.locator("#findWin").fill("")
        page.locator("#winGame").select_option("minecraft")
        page.locator("#winOrder").select_option("old")
        page.locator("#winList button").first.click()
        expect(page.locator("#wins")).to_have_text("1")
        expect(button).to_be_disabled()
        page.locator("#backupFile").set_input_files(backup)
        expect(page.locator("#wins")).to_have_text("2")
        page.locator("#backupFile").set_input_files(backup)
        expect(page.locator("#trackerStatus")).to_have_text("0 completions imported.")
        page.once("dialog",lambda d:d.dismiss())
        page.locator("#resetWins").click()
        expect(page.locator("#wins")).to_have_text("2")
        page.once("dialog",lambda d:d.accept())
        page.locator("#resetWins").click()
        expect(page.locator("#wins")).to_have_text("0")
        expect(button).to_be_enabled()
        page.locator("#historyPanel summary").click()
        page.locator("#progressPanel summary").click()
        page.locator("#noRepeat").check()
        page.reload()
        expect(page.locator("#noRepeat")).to_be_checked()
        expect(page.locator("#eligibleTotal")).to_have_text("1")
        page.locator("#reset").click()
        expect(page.locator("#status")).to_contain_text("history cleared")
        page.locator("#filters").click()
        page.locator("#mainOnly").uncheck()
        page.locator("#selectGames").click()
        page.locator("#closeFilters").click()
        page.locator("#navDb").click()
        page.locator("#bossSearch").fill("Godrick the Grafted")
        page.locator(".dbgame li button").click()
        expect(page.locator(".detail-img")).to_be_visible()
        page.keyboard.press("Escape")
        page.locator("#help").click()
        expect(page.locator("#modalTitle")).to_have_text("How to use")
        page.keyboard.press("Escape")
        page.locator("#countButtons button").nth(2).click()
        roll("#generate")
        for width in [320, 390, 768, 1024, 1440]:
            page.set_viewport_size({"width": width, "height": 840})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width

        def cli(*args):
            subprocess.run(["node", "scripts/add-game.js", *args], cwd=site, check=True, capture_output=True)

        cli("game", "Fixture Game")
        cli("boss", "fixture-game", "Fixture boss", "main-boss", "https://example.org/fixture")
        cli("boss", "minecraft", "Fixture addition", "miniboss", "https://example.org/fixture")
        page.reload()
        expect(page.locator("#gameTotal")).to_have_text("17")
        page.locator("#filters").click()
        page.locator("#searchGames").fill("Fixture")
        expect(page.locator("#gameList label")).to_have_text("Fixture Game")
        path = site / "data/bosses/fixture-game.json"
        rows = json.loads(path.read_text())
        page.locator("#clearGames").click()
        page.locator("#gameList input").check()
        roll("#generate")
        expect(cards.first.locator("img.mask")).to_be_visible()
        page.reload()
        expect(cards.first.locator("img.mask")).to_be_visible()
        rows[0].update(image="assets/bosses/fixture-game/test.webp", imageVerified=True, imageSource="https://example.org/test.webp", creditPage="https://example.org", attribution="Test", rights="Test fixture")
        shutil.copy(next((site/"assets/bosses/cuphead").glob("*.webp")), site/rows[0]["image"])
        path.write_text(json.dumps(rows))
        page.reload()
        page.locator("#filters").click()
        page.locator("#clearGames").click()
        page.locator("#searchGames").fill("Fixture")
        page.locator("#gameList input").check()
        expect(page.locator("#eligibleTotal")).to_have_text("1")
        roll("#generate")
        expect(cards.first).to_contain_text("Fixture boss")
        expect(cards.first.locator("img")).to_have_attribute("src",rows[0]["image"])
        # Use a fresh URL so Chromium must decode the broken fixture even when
        # it still has the previous valid image in its decoded-image cache.
        rows[0]["image"] = "assets/bosses/fixture-game/broken.webp"
        (site / rows[0]["image"]).write_bytes(b"bad bytes")
        path.write_text(json.dumps(rows))
        page.reload()
        expect(cards.first.locator("img.mask")).to_be_visible()
        expect(page.locator("#eligibleTotal")).to_have_text("1")
        page.route("**/bosses/fixture-game.json", lambda r:r.fulfill(status=404, body="missing"))
        page.reload()
        expect(page.locator("#status")).to_contain_text("data/bosses/fixture-game.json")
        expect(page.locator("#generate")).to_be_disabled()
        assert not errors, errors
        browser.close()
        server.shutdown()
        print("Passed browser controls, selective rerolls, persistence, 5 viewports, nested paths, CLI expansion, and failure states.")


if __name__ == "__main__":
    run()
