"""Optional end-to-end test. Run against a local production build in an empty Chromium profile."""

import argparse
import json
from pathlib import Path

from playwright.sync_api import expect, sync_playwright

opts = argparse.ArgumentParser()
opts.add_argument("--url", default="http://127.0.0.1:4173/")
opts.add_argument("--chromium")
opts.add_argument("--preview-dir")
args = opts.parse_args()
errors = []

with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=args.chromium, args=["--disable-gpu", "--disable-dev-shm-usage"]
    )
    page = browser.new_page(
        timezone_id="Asia/Kolkata", locale="en-US", reduced_motion="reduce"
    )
    page.set_default_timeout(12000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(args.url, wait_until="networkidle")

    def btn(name):
        return page.get_by_role("button", name=name, exact=True)

    def link(name):
        return page.get_by_role("link", name=name, exact=True)

    def save(file):
        page.mouse.move(2, 2)
        if args.preview_dir:
            page.evaluate("async()=>{scrollTo(0,0);await document.fonts.ready}")
            page.wait_for_timeout(150)
            page.screenshot(
                path=str(Path(args.preview_dir) / (file + ".png")),
                animations="disabled",
            )

    def storage():
        return page.evaluate("JSON.parse(localStorage.getItem('habitnest.v2'))")

    def go(route):
        page.evaluate("r=>{location.hash=r;scrollTo(0,0)}", route)
        page.wait_for_timeout(100)

    for width in [320, 360, 390, 480, 670, 768, 805, 920, 1024, 1280, 1440]:
        page.set_viewport_size({"width": width, "height": 930})
        for route in [
            "home",
            "demo/today",
            "demo/insights",
            "demo/journal",
            "demo/new",
        ]:
            go(route)
            span = page.evaluate(
                "Math.max(document.body.scrollWidth,document.documentElement.scrollWidth)"
            )
            assert span <= width, (width, route, span)
            if route == "demo/new":
                d = page.locator("dialog")
                assert d.evaluate("el=>el.scrollWidth<=el.clientWidth+1"), (
                    "dialog overflow",
                    width,
                )
                page.keyboard.press("Escape")
                page.wait_for_timeout(60)
    print("Passed 55 viewport and route checks")
    page.set_viewport_size({"width": 1440, "height": 1050})
    go("home")
    save("01-landing")
    expect(page.locator(".sculpture .fin")).to_have_count(77)
    btn("Clear demo Morning walk").click()
    expect(page.locator(".sample-today .ring")).to_have_text("40%")
    btn("Complete demo Morning walk").click()
    btn("Increment sample counter").click()
    expect(page.locator(".sample-water small")).to_contain_text("6 / 8")
    assert storage() is None
    btn("Clear Morning walk").click()
    expect(btn("Complete Morning walk")).to_be_visible()
    link("Try the demo").click()
    expect(btn("Complete Morning walk")).to_be_visible()
    btn("Reset").click()
    expect(btn("Clear Morning walk")).to_be_visible()
    page.set_viewport_size({"width": 1440, "height": 1174})
    save("02-today")
    expect(page.locator(".week-signal button")).to_have_count(7)
    page.locator(".week-signal button").first.click()
    expect(btn("Back to today")).to_be_visible()
    btn("Back to today").click()
    btn("Add one to Drink water").click()
    expect(page.get_by_text("6 / 8 glasses", exact=False)).to_be_visible()
    btn("Complete Drink water").click()
    btn("Focus on Evening journal").click()
    expect(page.locator(".countdown i")).to_have_count(60)
    save("10-focus")
    btn("5 min").click()
    btn("Start").click()
    page.wait_for_timeout(1350)
    btn("Pause").click()
    assert page.get_by_role("timer").inner_text() != "05:00"
    btn("Mark habit complete").click()
    expect(page.locator(".summary .ring")).to_have_text("100%")
    expect(page.locator(".page-title .complete-state")).to_be_visible()
    save("03-all-done")
    btn("Undo").click()
    expect(page.locator(".summary .ring")).to_have_text("80%")
    btn("Reset").click()
    link("Insights").first.click()
    expect(page.locator(".chart .cells button.tile")).to_have_count(77)
    page.set_viewport_size({"width": 1360, "height": 1490})
    save("04-insights")
    page.get_by_label("Filter habits").select_option(label="Read")
    expect(page.locator(".records .record")).to_have_count(2)
    page.locator(".bars button").nth(2).click()
    expect(btn("Back to today")).to_be_visible()
    btn("Back to today").click()
    link("Journal").click()
    btn("Great").click()
    page.get_by_role("textbox").fill(
        "A walk after breakfast helped me sit down and read."
    )
    btn("Save reflection").click()
    expect(btn("Undo")).to_be_visible()
    page.set_viewport_size({"width": 1400, "height": 1050})
    page.locator(".toast").wait_for(state="hidden", timeout=6500)
    save("05-journal")
    expect(page.locator(".moodBars button")).to_have_count(7)
    page.locator(".moodBars button").nth(5).click()
    expect(page.get_by_role("textbox")).to_have_value(
        "I left my book on the breakfast table. Ten pages felt easy over coffee."
    )
    assert storage() is None
    go("home")
    page.set_viewport_size({"width": 390, "height": 844})
    save("06-mobile-landing")
    go("demo/today")
    page.set_viewport_size({"width": 390, "height": 1040})
    save("07-mobile-today")
    go("home")
    link("Start tracking").first.click()
    page.get_by_label("What should we call you?").fill("Sky")
    btn("Continue").click()
    assert storage()["settings"]["name"] == "Sky"
    page.locator("#phrase").fill("Read 10 pages every night")
    btn("Fill in").click()
    expect(page.locator("#habitname")).to_have_value("Read")
    expect(page.locator("form select")).to_have_value("Evening")
    save("08-quick-add")
    btn("Create habit").click()
    btn("Add one to Read").click()
    btn("Complete Read").click()
    page.reload(wait_until="networkidle")
    expect(btn("Clear Read")).to_be_visible()
    btn("Edit Read").click()
    page.locator("#habitname").fill("Read my book")
    btn("Save changes").click()
    btn("Edit Read my book").click()
    btn("Pause habit").click()
    btn("Settings").click()
    page.get_by_label("Display name").fill("Ari")
    page.get_by_label("Welcome line").fill("One page at a time.")
    btn("Midnight").click()
    page.get_by_label("Read my book").check()
    btn("Save preferences").click()
    expect(btn("Clear Read my book")).to_be_visible()
    expect(page.locator(".page-title")).to_contain_text("One page at a time.")
    assert storage()["settings"]["theme"] == "Midnight"
    go("home")
    page.set_viewport_size({"width": 1400, "height": 1000})
    save("09-midnight")
    btn("Mint").click()
    assert storage()["settings"]["theme"] == "Meadow"
    btn("Violet").click()
    assert storage()["settings"]["theme"] == "Blossom"
    btn("Cobalt").click()
    assert storage()["settings"]["theme"] == "Daylight"
    btn("Midnight").click()
    go("today")
    link("Journal").click()
    btn("Good").click()
    page.get_by_role("textbox").fill("My private note")
    btn("Save reflection").click()
    btn("Settings").click()
    with page.expect_download() as dl:
        btn("Export JSON").click()
    saved = dl.value.path().read_bytes()
    assert json.loads(saved) == storage()
    with page.expect_download() as ct:
        btn("CSV").click()
    assert "My private note" not in ct.value.path().read_text()
    btn("Close").click()
    link("Today").click()
    btn("Edit Read my book").click()
    btn("Delete").click()
    btn("Delete habit").click()
    assert len(storage()["habits"]) == 0
    btn("Settings").click()
    upload = page.locator("input[type=file]")
    upload.set_input_files(
        {"name": "bad.json", "mimeType": "application/json", "buffer": b"{}"}
    )
    expect(page.get_by_role("alert")).to_be_visible()
    upload.set_input_files(
        {"name": "good.json", "mimeType": "application/json", "buffer": saved}
    )
    btn("Replace data").click()
    assert storage() == json.loads(saved)
    legacy = {
        "habits": [
            {
                "name": "Old habit",
                "id": "old001",
                "icon": "⭐",
                "createdAt": "2025-05-01T03:00:00Z",
            }
        ],
        "completions": {"2025-05-01": ["old001"]},
    }
    page.evaluate(
        "v=>{localStorage.clear();localStorage.setItem('habits-tracker-data',JSON.stringify(v))}",
        legacy,
    )
    page.reload(wait_until="networkidle")
    btn("Complete Old habit").click()
    assert storage()["entries"]["2025-05-01"] == {"old001": 1}
    assert (
        page.evaluate("JSON.parse(localStorage.getItem('habits-tracker-data'))")
        == legacy
    )
    page.evaluate("localStorage.setItem('habitnest.v2','{bad')")
    page.reload(wait_until="networkidle")
    expect(page.get_by_role("alert")).to_be_visible()
    assert page.evaluate("localStorage.getItem('habitnest.v2')") == "{bad"
    assert not errors, errors
    print(
        "Passed demo isolation, live check-ins, timer, undo, insights, journal, edits, persistence, download, restore, migration and invalid-data checks."
    )
    browser.close()
