"""Simulate retracting phone browser bars with a stable small viewport."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

css = (Path(__file__).resolve().parents[1] / "style.css").read_text()
with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=os.getenv("CHROMIUM"),
        args=["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
    for width, small, large in [(320, 568, 660), (390, 728, 844)]:
        page = browser.new_page(viewport=dict(width=width, height=small), is_mobile=True, has_touch=True)
        # Headless Chromium normally resizes svh and dvh together.
        stable = re.sub(r"([0-9.]+)svh", lambda m: f"{float(m[1])*small/100}px", css)
        page.route("**/style.css*", lambda route: route.fulfill(content_type="text/css", body=stable))
        page.goto("http://localhost:8793")
        page.wait_for_selector("html:not(.booting) .flying .pinned", timeout=18000)
        start, step = page.evaluate("""h=>{
            const rail=document.querySelector('#directions');
            return [rail.offsetTop,(rail.offsetHeight-Math.round(2.42*h))/6];
        }""", small)
        for index, target in enumerate([0, (start-3*small)/4, start-.48*small,
                                        start+3*step, start+6*step+.55*small]):
            page.evaluate("y=>scrollTo(0,y)", target)
            page.wait_for_timeout(400)
            for height in (large, small):
                page.set_viewport_size(dict(width=width, height=height))
                page.wait_for_timeout(350)
                stage = page.locator(".viewport" if index < 2 else ".orbit").bounding_box()
                assert abs(stage["y"]) < 1 and abs(stage["height"]-height) < 1, stage
                assert abs(page.evaluate("scrollY")-target) < 2, (width, height, index)
                if index == 3:
                    assert page.locator(".orbit-nav span").inner_text() == "04 / 07"
        page.locator("#projects").evaluate("e=>e.scrollIntoView()")
        page.wait_for_timeout(300)
        assert abs(page.locator("#projects").bounding_box()["y"]) < 2
        page.close()
        print(width, "OK", flush=True)
