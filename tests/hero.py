"""Check short swipes, reversal and browser bar changes on localhost:8793."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=os.getenv("CHROMIUM"),
        args=["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
    page = browser.new_page(viewport={"width":390,"height":728},is_mobile=True,has_touch=True)
    css = (Path(__file__).resolve().parents[1] / "style.css").read_text()
    # Emulate separate small, large and currently visible heights.
    for unit, height in [("svh",728),("lvh",844)]:
        css = re.sub(r"([0-9.]+)"+unit,lambda m:f"{float(m[1])*height/100}px",css)
    page.route("**/style.css*",lambda route:route.fulfill(content_type="text/css",body=css))
    page.goto("http://localhost:8793")
    page.wait_for_selector("html:not(.booting) .flying .sky canvas",timeout=18000)
    samples=[]
    for y, height in [(0,728),(124,786),(285,844),(124,728),(0,728)]:
        page.evaluate("y=>scrollTo(0,y)",y)
        page.set_viewport_size(dict(width=390,height=height))
        page.wait_for_timeout(350)
        samples.append(page.evaluate("""()=>{
            const canvas=document.querySelector('.sky canvas');
            const box=canvas.getBoundingClientRect();
            return [scrollY,canvas.height,Number(getComputedStyle(document.querySelector('.arrival')).opacity),
                box.top,box.bottom-innerHeight];
        }"""))
    print(samples,flush=True)
    assert len(set(s[1] for s in samples))==1
    assert all(s[3]<=0 and s[4]>=0 for s in samples)
    assert [s[0] for s in samples]==[0,124,285,124,0]
    opacity=[s[2] for s in samples]
    assert opacity[0]>opacity[1]>opacity[2] and opacity==opacity[::-1]
    page.evaluate("scrollTo(0,document.querySelector('#directions').offsetTop-1.92*728)")
    page.wait_for_selector(".cloud-bank:not([hidden])")
    page.evaluate("scrollTo(0,0)")
    page.wait_for_selector(".cloud-bank[hidden]",state="attached")
    page.wait_for_selector(".arrival:not([hidden])")
    browser.close()
