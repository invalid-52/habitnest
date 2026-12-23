import argparse
from pathlib import Path

from playwright.sync_api import sync_playwright

args = argparse.ArgumentParser()
args.add_argument("--chromium")
opts = args.parse_args()
dest = Path("handoff/artwork")
dest.mkdir(exist_ok=True, parents=True)
with sync_playwright() as pw:
    browser = pw.chromium.launch(
        executable_path=opts.chromium, args=["--disable-gpu", "--disable-dev-shm-usage"]
    )
    page = browser.new_page(
        viewport={"width": 1580, "height": 660},
        device_scale_factor=2,
        reduced_motion="reduce",
    )
    page.goto(
        Path("habitnest-Preview.html").resolve().as_uri(), wait_until="networkidle"
    )
    vectors = {}
    for label in ["Cobalt", "Mint", "Violet", "Midnight"]:
        page.get_by_role("button", name=label, exact=True).click()
        page.mouse.move(1, 1)
        page.wait_for_timeout(200)
        code = page.locator(".sculpture").evaluate("""el=>{
          const svg=el.cloneNode(true)
          const r=el.getBBox()
          svg.setAttribute('viewBox',[Math.floor(r.x)-10,Math.floor(r.y)-10,Math.ceil(r.width)+20,Math.ceil(r.height)+20].join(' '))
          svg.setAttribute('width','1580')
          svg.setAttribute('height','610')
          svg.setAttribute('preserveAspectRatio','xMidYMid meet')
          for (const g of svg.querySelectorAll('.fin')){g.removeAttribute('style'); g.removeAttribute('class')}
          return new XMLSerializer().serializeToString(svg)
        }""")
        path = dest / ("rhythm-" + label.lower() + ".svg")
        path.write_text(code)
        vectors[label] = path
    for label, src in vectors.items():
        page.goto(src.resolve().as_uri())
        assert page.locator("svg>g").count() == 77
        page.locator("svg").screenshot(
            omit_background=True, path=str(src.with_suffix(".png"))
        )
    browser.close()
