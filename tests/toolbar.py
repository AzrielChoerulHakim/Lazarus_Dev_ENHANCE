"""Simulate Android bars moving ahead of CSS viewport updates on localhost:8793."""
import os
import re
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=os.getenv("CHROMIUM"),
        args=["--enable-unsafe-swiftshader", "--use-gl=angle", "--use-angle=swiftshader"])
    page = browser.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True)
    css = (Path(__file__).resolve().parents[1] / "style.css").read_text()
    for unit, height in [("svh",728),("lvh",844)]:
        css = re.sub(r"([0-9.]+)"+unit,lambda m:f"{float(m[1])*height/100}px",css)
    css = css.replace("100dvh","var(--delayed,728px)")
    page.route("**/style.css*",lambda route:route.fulfill(content_type="text/css",body=css))
    page.add_init_script("""window.visibleHeight=728;
        Object.defineProperty(visualViewport,'height',{get:()=>visibleHeight});""")
    page.goto("http://localhost:8793")
    page.wait_for_selector("html:not(.booting) .flying .sky canvas",timeout=18000)
    errors=[]
    for work in [2,1]:
        page.evaluate("i=>scrollTo(0, i*(document.querySelector('#directions').offsetTop-3*728)/4)",work)
        page.wait_for_selector(".caption:not([hidden])")
        page.wait_for_timeout(350)
        for visible,reported,css_height in [(728,728,728),(780,728,728),(844,844,728),
                                           (844,844,844),(760,844,844),(728,728,844)]:
            result=page.evaluate("""async ([visible,reported,cssHeight])=>{
                document.documentElement.style.setProperty('--delayed',cssHeight+'px');
                window.visibleHeight=reported;
                visualViewport.dispatchEvent(new Event('resize'));
                await new Promise(requestAnimationFrame);
                const covered=document.elementsFromPoint(195,visible-2)
                    .some(el=>el.matches('.sky canvas'));
                const clickable=[...document.querySelectorAll('.caption a')].every(link=>{
                    const r=link.getBoundingClientRect();
                    return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===link;
                });
                const bottom=Math.max(...Array.from(document.querySelectorAll('.caption a'),
                    a=>a.getBoundingClientRect().bottom));
                return [covered&&clickable,bottom,document.querySelector('.viewport').offsetHeight];
            }""",[visible,reported,css_height])
            if not result[0] or result[1]>visible-8 or result[2]!=reported:
                errors.append((work,visible,reported,css_height,result))
    assert not errors,errors
    print("Both captions and waterfront covered all toolbar states")
    browser.close()
