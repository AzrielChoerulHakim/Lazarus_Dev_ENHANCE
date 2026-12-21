"""Run with CHROMIUM set, serving the repo on localhost:8793."""
from playwright.sync_api import sync_playwright, expect
import os

url = "http://localhost:8793"
with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=os.getenv("CHROMIUM"),
        args=["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
    for action in ("skip","timeout","failure"):
        page=browser.new_page(viewport={"width":360,"height":640},is_mobile=True,has_touch=True)
        pending=[]
        page.route("**/scene.js*",lambda route:pending.append(route))
        page.goto(url,wait_until="domcontentloaded")
        expect(page.locator("#boot")).to_be_visible()
        page.wait_for_timeout(240)
        assert pending
        if action=="skip":
            page.locator("#boot button").tap()
        if action=="failure":
            pending[0].abort()
        expect(page.locator("#boot")).to_be_hidden(timeout=9500)
        if action!="failure":
            pending[0].continue_()
            page.wait_for_timeout(450)
            expect(page.locator(".pinned")).to_have_count(0)
        expect(page.locator(".flying")).to_have_count(0)
        expect(page.locator("#exhibits")).to_be_visible()
        page.locator('.mast [href="#price"]').tap()
        expect(page.locator("#price h2")).to_be_in_viewport()
        page.close()
        print(action,"OK",flush=True)

    for width,height in [(320,568),(360,640),(375,667),(390,844),(412,915),(430,932),(768,1024),(844,390)]:
        page=browser.new_page(viewport=dict(width=width,height=height),is_mobile=True,has_touch=True)
        page.goto(url)
        expect(page.locator('#boot')).to_be_hidden(timeout=9500)
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
        if height>=540:
            expect(page.locator(".flying")).to_have_count(1)
            hero=page.locator(".viewport").bounding_box()
            assert abs(hero["height"]+hero["y"]-height)<=1
            mast=page.locator(".mast").bounding_box()
            assert page.locator(".arrival h1").bounding_box()["y"]>=mast["height"]
            assert page.locator(".system.gpu").count()==0
            page.locator('.mast [href="#directions"]').tap()
            expect(page.locator(".system.gpu")).to_have_count(1)
            for selector in (".orbit-nav",".selected .specimen-art",".selected .specimen-caption"):
                expect(page.locator(selector)).to_be_in_viewport(ratio=.99)
        else:
            expect(page.locator(".flying")).to_have_count(0)
            expect(page.locator(".showroom")).to_be_visible()
        print(width,height,"OK",flush=True)
        page.close()
