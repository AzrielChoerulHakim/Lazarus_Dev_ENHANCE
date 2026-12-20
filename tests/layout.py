"""Responsive, anchor and reflow checks. Run against localhost:8793."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as runner:
    browser=runner.chromium.launch(executable_path=os.getenv("CHROMIUM"),
        args=["--enable-unsafe-swiftshader","--use-gl=angle","--use-angle=swiftshader"])
    for width,height in [(320,660),(390,844),(640,820),(768,1024),(1024,768),(1440,900),(844,390)]:
        page=browser.new_page(viewport=dict(width=width,height=height),has_touch=True)
        page.route("**/scene.js*",lambda route:route.abort())
        page.goto("http://localhost:8793")
        page.evaluate("document.fonts.ready")
        expect(page.locator(".mast nav")).to_be_visible()
        page.locator('.mast [href="#directions"]').tap()
        page.wait_for_timeout(300)
        assert abs(page.locator("#directions").bounding_box()["y"])<2
        assert not page.locator(".orbit").evaluate("e=>e.inert")
        page.emulate_media(reduced_motion="reduce")
        expect(page.locator(".pinned")).to_have_count(0)
        expect(page.locator(".specimen")).to_have_count(7)
        page.add_style_tag(content="html{font-size:200%} *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important} p{margin-bottom:2em!important}")
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1"),width
        page.locator("footer .solid").focus()
        expect(page.locator("footer .solid")).to_be_focused()
        page.close()
