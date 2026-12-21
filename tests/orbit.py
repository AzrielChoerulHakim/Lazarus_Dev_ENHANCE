"""Playwright regression check. Serve the repository on localhost:8793 first."""
import os
from playwright.sync_api import sync_playwright, expect

with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=os.getenv("CHROMIUM"),
        args=["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
    for gpu in [True, False]:
        page = browser.new_page(viewport={"width":390, "height":844}, is_mobile=True, has_touch=True)
        page.route("**/scene.js*", lambda route: route.abort())
        if not gpu:
            page.route("**/planets.js*", lambda route: route.abort())
        page.goto("http://localhost:8793")
        page.evaluate("document.fonts.ready")
        page.evaluate("scrollTo(0,document.querySelector('#directions').offsetTop)")
        expect(page.locator(".system.gpu")).to_have_count(int(gpu))
        page.wait_for_function("document.querySelector('.system button').offsetWidth >= 44")
        for index in [4, 6, 0]:
            planet = page.locator(".system button").nth(index)
            print(gpu,index,flush=True)
            planet.tap()
            expect(planet).to_have_attribute("aria-pressed", "true", timeout=5000)
            page.wait_for_function("""index=>{
                const box=document.querySelectorAll('.specimen')[index].getBoundingClientRect();
                const card=document.querySelectorAll('.specimen')[index];
                const picture=card.querySelector('img').getBoundingClientRect();
                const frame=card.querySelector('.specimen-art').getBoundingClientRect();
                return card.classList.contains('selected') &&
                    Math.abs(box.x+box.width/2-innerWidth/2)<2 &&
                    Math.abs(picture.left-frame.left)<2;
            }""", arg=index, timeout=5000)
            page.wait_for_timeout(400)
        page.evaluate("""()=>{
            const rail=document.querySelector('#directions');
            scrollTo(0,rail.offsetTop+5*(rail.offsetHeight-2.42*innerHeight)/6)
        }""")
        expect(page.locator(".orbit-nav span")).to_have_text("06 / 07")
        for height in (806,844):
            page.set_viewport_size(dict(width=390,height=height))
            page.wait_for_timeout(320)
            expect(page.locator(".pinned .selected h3")).to_have_text("Pencil Sketch Loader")
            assert page.locator(".selected").evaluate("""el=>
                Math.abs(parseFloat(el.style.getPropertyValue('--shift')))<1""")
        page.emulate_media(reduced_motion="reduce")
        expect(page.locator(".pinned")).to_have_count(0)
        page.emulate_media(reduced_motion="no-preference")
        expect(page.locator(".pinned")).to_have_count(1)
        for distance in [1.2, 2.7, 0]:
            page.evaluate("""d=>scrollTo(0,document.querySelector('#projects').offsetTop+
                          (d-2.42)*innerHeight)""",distance)
            expect(page.locator(".orbit-nav")).to_contain_text("07 / 07")
            expect(page.locator(".departure")).to_have_count(int(distance>0))
            if distance==2.7:
                page.locator(".prices a").first.click(trial=True)
        expect(page.locator(".system button").last).to_have_attribute("aria-pressed","true")
        page.close()
