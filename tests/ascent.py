"""Serve the repository on localhost:8793 and set CHROMIUM to a WebGL-capable browser."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=os.getenv("CHROMIUM"),
        args=["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
    for width, height in [(390,844),(1280,800),(320,660)]:
        page = browser.new_page(viewport={"width":width, "height":height})
        page.goto("http://localhost:8793")
        expect(page.locator("html:not(.booting) .flying .pinned .system")).to_have_count(1,timeout=15000)
        for percent in [0, 64, 51, 22, 36, 73, 84, 100, 202, 82, 29]:
            page.evaluate("""p=>scrollTo(0,document.querySelector('#directions').offsetTop+
                          (p-100)*.03*innerHeight)""", percent)
            page.wait_for_timeout(460)
            expect(page.locator('.system.gpu')).to_have_count(1)
            expect(page.locator(".approach")).to_have_count(int(49<=percent<100))
            expect(page.locator(".cloud-bank:not([hidden])")).to_have_count(int(31.5<percent<72.5))
        page.close()
