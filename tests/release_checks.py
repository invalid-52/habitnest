"""Browser checks for personalization, time, offline operation and routine controls."""

import argparse
import json
from datetime import datetime
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright


def check_assets(page):
    expect(page.locator(".brand img").first).to_be_visible()
    assert page.evaluate("""async () => {
      await document.fonts.ready
      const faces = await Promise.all(['400 16px Inter','700 16px Inter','700 24px Grotesk','400 12px Mono']
        .map(face => document.fonts.load(face)))
      return faces.every(matches => matches.length && matches.every(f => f.status === 'loaded')) &&
        [...document.querySelectorAll('.brand img')].every(img => img.naturalWidth > 0)
    }""")


def check_clock(browser, url):
    cases = [
        ("America/Los_Angeles", "Tuesday, December 22", "Good evening"),
        ("Asia/Kolkata", "Wednesday, December 23", "Good afternoon"),
        ("Pacific/Auckland", "Wednesday, December 23", "Good evening"),
    ]
    for zone, day, greeting in cases:
        page = browser.new_page(
            timezone_id=zone, locale="en-US", reduced_motion="reduce"
        )
        page.clock.set_fixed_time(datetime.fromisoformat("2026-12-23T06:30:00+00:00"))
        page.goto(url + "#demo/today")
        expect(page.locator("h1")).to_have_text(greeting + ", Maya.")
        expect(page.locator(".page-title .kicker")).to_have_text(day)
        page.reload()
        expect(page.locator("h1")).to_have_text(greeting + ", Maya.")
        page.close()

    page = browser.new_page(timezone_id="Asia/Kolkata", reduced_motion="reduce")
    page.clock.install(time=datetime.fromisoformat("2026-12-23T06:29:00+00:00"))
    page.clock.pause_at(datetime.fromisoformat("2026-12-23T06:29:40+00:00"))
    page.goto(url + "#today")
    page.get_by_label("What should we call you?").fill("Sage")
    page.get_by_role("button", name="Continue").click()
    expect(page.locator("h1")).to_have_text("Good morning, Sage.")
    page.clock.fast_forward(21000)
    expect(page.locator("h1")).to_have_text("Good afternoon, Sage.")
    page.clock.fast_forward(5 * 3600 * 1000)
    expect(page.locator("h1")).to_have_text("Good evening, Sage.")
    page.get_by_role("button", name="New habit").click()
    page.locator("#phrase").fill("Walk 5 min daily")
    page.get_by_role("button", name="Fill in").click()
    page.get_by_role("button", name="Create habit").click()
    page.clock.fast_forward((7 * 3600 - 35) * 1000)
    page.get_by_role("button", name="Focus on Walk").click()
    page.get_by_role("button", name="Start", exact=True).click()
    page.clock.fast_forward(62000)
    expect(page.locator(".day-choice button")).to_have_count(2)
    page.get_by_role("button", name="Log 1 elapsed min").click()
    page.get_by_role("button", name="Close", exact=True).click()
    expect(page.locator("h1")).to_have_text("Good morning, Sage.")
    expect(page.locator(".page-title .kicker")).to_have_text("Thursday, December 24")
    assert page.evaluate(
        "Object.keys(JSON.parse(localStorage['habitnest.v2']).entries)"
    ) == ["2026-12-23"]
    page.get_by_role("link", name="Journal").click()
    page.get_by_role("textbox").fill("A late reflection")
    expect(page.locator(".unsaved-pill")).to_be_visible()
    page.clock.fast_forward(24 * 3600 * 1000)
    expect(page.get_by_role("textbox")).to_have_value("A late reflection")
    page.get_by_role("button", name="Save reflection").click()
    assert page.evaluate(
        "Object.keys(JSON.parse(localStorage['habitnest.v2']).journal)"
    ) == ["2026-12-24"]
    page.close()
    print(
        "Passed local greetings, route reloads, midnight, elapsed minutes and draft dates"
    )


def check_routine(browser, url):
    page = browser.new_page(
        viewport={"width": 375, "height": 812},
        is_mobile=True,
        has_touch=True,
        reduced_motion="reduce",
        locale="en-US",
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)

    def button(name):
        return page.get_by_role("button", name=name, exact=True)

    page.goto(url, wait_until="networkidle")
    check_assets(page)
    page.get_by_role("link", name="Open tracker", exact=True).first.tap()
    button("Skip for now").tap()
    button("Build a routine").tap()
    button("Evening wind-down").tap()
    button("Remove Sleep early from routine").tap()
    button("Add 2 habits").tap()
    button("Reorder").tap()
    button("Move Read down").tap()
    page.locator(".list-controls > button").last.tap()
    button("Pin Read for today").tap()
    expect(page.locator(".habit-row-wrap").first).to_contain_text("Read")
    button("Lighter day").tap()
    button("Log smaller step").first.tap()
    button("Add note").first.tap()
    page.get_by_label("Smaller step note for Read").fill("Read a paragraph")
    button("Save note").tap()
    expect(page.locator(".summary .ring")).to_have_text("0%")
    page.get_by_role("button", name="Set amount for Read").tap()
    page.get_by_label("Direct amount for Read").fill("4")
    button("Save").tap()
    page.reload(wait_until="networkidle")
    expect(
        page.get_by_role("button", name="Set amount for Read, currently 4 of 10")
    ).to_be_visible()
    button("Settings").tap()
    page.get_by_label("Display name").fill("Sky")
    page.get_by_label("Welcome line").fill("Ready, {name}? {done}/{total}")
    page.get_by_label("Encouragement phrases").fill("Onwards, {name}!")
    page.get_by_label("Play subtle animations").uncheck()
    button("Save preferences").tap()
    expect(page.locator(".page-title")).to_contain_text("Ready, Sky? 0/2")
    expect(page.locator(".page-title")).to_contain_text("Onwards, Sky!")
    expect(page.locator("html")).to_have_attribute("data-motion", "no")
    page.get_by_role("link", name="Insights").first.tap()
    button("List view").tap()
    expect(page.locator(".heat-list-row")).to_have_count(77)
    button("Grid view").tap()
    button("Summary PNG").tap()
    expect(page.locator(".png-preview-img")).to_be_visible()
    assert page.locator("dialog").evaluate("d=>d.scrollWidth<=d.clientWidth+1"), (
        "Summary dialog overflow"
    )
    with page.expect_download() as dl:
        page.get_by_role("link", name="Download PNG").tap()
    blob = dl.value.path().read_bytes()
    assert (
        blob[:8] == b"\x89PNG\r\n\x1a\n"
        and int.from_bytes(blob[16:20]) == 1080
        and int.from_bytes(blob[20:24]) == 1350
    )
    button("Close").last.tap()
    button("Reflect in Journal").tap()
    expect(page.get_by_role("textbox")).to_have_value(
        "What made a habit feel easier this week?\n"
    )
    page.get_by_role("link", name="Today", exact=True).tap()
    button("Return to draft").tap()
    page.get_by_role("link", name="Today", exact=True).tap()
    button("Save & continue").tap()
    expect(page.locator(".summary .ring")).to_be_visible()
    if not url.startswith("file:"):
        page.wait_for_function("!!navigator.serviceWorker.controller", timeout=15000)
        page.context.set_offline(True)
        page.reload(wait_until="networkidle")
        expect(page.locator("h1")).to_contain_text("Sky")
        check_assets(page)
    assert not errors, errors
    page.close()
    print(
        "Passed mobile routine, pin, reorder, smaller steps, settings, chart, PNG, journal and offline reload"
    )


def check_policies(browser, url):
    page = browser.new_page(
        viewport={"width": 320, "height": 760}, reduced_motion="reduce"
    )
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    requests = []
    page.context.on("request", lambda req: requests.append((req.method, req.url)))
    response = page.goto(url, wait_until="networkidle")
    assert response.ok
    hosting = json.loads(Path("vercel.json").read_text(encoding="utf-8"))
    headers = next(
        rule["headers"] for rule in hosting["headers"] if rule["source"] == "/(.*)"
    )
    for header in headers:
        assert response.headers.get(header["key"].lower()) == header["value"], header[
            "key"
        ]
    for label in ("Privacy", "Security", "Licenses"):
        page.get_by_role("link", name=label, exact=True).click()
        page.reload(wait_until="networkidle")
        expect(page.locator("h1")).to_have_text(label + ".")
        expect(page.get_by_role("dialog")).to_have_count(0)
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    expect(page.locator("main pre").first).to_contain_text(
        "RHLIVERSE (original contributions only)"
    )
    expect(page.locator("main details")).to_have_count(7)
    for notice in page.locator("main details").all():
        notice.locator("summary").click()
        expect(notice.locator("pre")).to_be_visible()
        assert len(notice.locator("pre").inner_text()) > 500
    assert page.evaluate("localStorage.getItem('habitnest.v2')") is None
    page.get_by_role("link", name="Home", exact=True).click()
    page.get_by_role("link", name="Open tracker", exact=True).first.click()
    page.get_by_label("What should we call you?").fill("ExamplePerson")
    page.get_by_role("button", name="Continue").click()
    page.get_by_role("link", name="Journal", exact=True).click()
    page.get_by_role("textbox").fill("ExampleReflection")
    page.get_by_role("button", name="Save reflection").click()
    expect(page.locator(".toast")).to_contain_text("Reflection saved")
    assert not errors, errors
    for method, address in requests:
        assert method == "GET" and urlsplit(address).netloc == urlsplit(url).netloc, (
            address
        )
        assert "ExamplePerson" not in address and "ExampleReflection" not in address
    page.close()
    print(
        "Passed site headers, policy routes, MIT and seven notices, and local-only journal save"
    )


def check_standalone(browser, path):
    page = browser.new_page(offline=True, reduced_motion="reduce")
    external = []
    page.on(
        "request",
        lambda request: (
            external.append(request.url) if request.url.startswith("http") else None
        ),
    )
    page.on("pageerror", lambda err: external.append(str(err)))
    page.goto(path.resolve().as_uri(), wait_until="networkidle")
    check_assets(page)
    page.get_by_role("link", name="Licenses", exact=True).click()
    expect(page.locator("main details")).to_have_count(7)
    page.get_by_role("link", name="Home", exact=True).click()
    page.get_by_role("link", name="Try the demo").click()
    page.get_by_role("button", name="Complete Drink water").click()
    expect(page.locator(".summary .ring")).to_have_text("80%")
    assert not external, external
    page.close()
    print("Passed standalone HTML with networking disabled")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", default="http://127.0.0.1:4173/")
    parser.add_argument(
        "--standalone", type=Path, default=Path("habitnest-Preview.html")
    )
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        check_standalone(browser, args.standalone)
        check_policies(browser, args.url)
        check_clock(browser, args.url)
        check_routine(browser, args.url)
        browser.close()
