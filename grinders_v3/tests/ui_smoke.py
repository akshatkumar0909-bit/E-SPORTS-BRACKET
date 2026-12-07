# UI smoke test (needs: pip install playwright && playwright install chromium). Run: python3 tests/ui_smoke.py
import os, sys
from playwright.sync_api import sync_playwright
BASE = "file://" + os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "index.html"))
LOGO = os.environ.get("LOGO", "/tmp/logo.png")
with sync_playwright() as p:
    b = p.chromium.launch(); errs = []
    pg = b.new_page(viewport={"width": 1280, "height": 900}); pg.on("pageerror", lambda e: errs.append("PAGEERR " + str(e)))
    pg.goto(BASE); pg.wait_for_timeout(1200)
    print("front: feat", pg.locator("#featured .feat").count(), "| live", pg.locator("#rowLive .mc").count(), "| up", pg.locator("#rowUp .mc").count(), "| top", pg.locator("#rowTop .mc").count())
    print("prize:", pg.inner_text("#prizeBox .pool b"), "| games", pg.locator(".gcard").count(), "| why", pg.locator(".wcard").count(), "| teams", pg.locator(".tt").count())
    print("live banner:", pg.is_visible("#liveBanner"), "| demo box:", pg.is_visible("#devBox"), "| google btn:", pg.is_visible("#g-btn"))
    pg.click("[data-dev=host]"); pg.wait_for_timeout(300); print("chip:", pg.inner_text("#who"))
    pg.click("#openBtn"); pg.wait_for_timeout(300)
    print("sidebar items:", pg.locator("#nav .pill:visible").count(), "| vertical:", pg.evaluate("getComputedStyle(document.querySelector('#nav')).flexDirection"))
    pg.click("#nav [data-v=rewards]"); print("pool:", pg.inner_text("#pool"))
    pg.select_option("#rw-place", "MVP"); pg.fill("#rw-title", "Gaming mouse"); pg.fill("#rw-amount", "5000"); pg.click("#rw-add"); pg.wait_for_timeout(200)
    print("pool after add:", pg.inner_text("#pool"), "| rewards:", pg.locator("#rw-body .prize").count())
    pg.fill("#rw-title", "x"); pg.click("#rw-add"); print("reward err:", pg.inner_text("#rw-err"))
    pg.once("dialog", lambda d: d.accept()); pg.locator("[data-rd]").last.click(); pg.wait_for_timeout(200); print("after delete:", pg.locator("#rw-body .prize").count())
    # player registers team
    pl = b.new_context(viewport={"width": 1280, "height": 900}); pp = pl.new_page(); pp.on("pageerror", lambda e: errs.append("PLAYERERR " + str(e)))
    pp.goto(BASE); pp.wait_for_timeout(500); pp.click("[data-dev=player]"); pp.click("#openBtn"); pp.click("#nav [data-v=teams]")
    pp.fill("#tm-name", "Red Phoenix"); pp.fill("#tm-cap", "Ash"); pp.fill("#tm-p0", "Ash"); pp.fill("#tm-p1", "Kit"); pp.fill("#tm-p2", "Rex")
    if os.path.exists(LOGO): pp.set_input_files("#tm-logo", LOGO); pp.wait_for_timeout(400); print("logo preview is jpeg data:", pp.evaluate("document.querySelector('#tm-prev').src.startsWith('data:image/jpeg')"))
    pp.click("#tm-save"); pp.wait_for_timeout(300); print("team toast:", pp.inner_text("#toast"))
    pp.click("[data-tt=events]"); pp.click("[data-join]"); pp.wait_for_timeout(200); print("join status:", pp.inner_text(".evcard .st-pending"))
    pp.click("[data-tt=all]"); print("all teams:", pp.locator(".tcard").count())
    # become host in same browser; seed registrations for 6 sample teams
    ev = pp.evaluate("JSON.parse(localStorage.getItem('eb_events'))"); tm = pp.evaluate("JSON.parse(localStorage.getItem('eb_teams'))")
    ev[0]['regs'] = [{'teamId': t['id'], 'status': 'pending'} for t in tm[:6]] + ev[0]['regs']
    pp.evaluate("([e])=>localStorage.setItem('eb_events',JSON.stringify(e))", [ev])
    pp.evaluate("localStorage.setItem('eb_session',JSON.stringify({user:'Dev host',uid:'dev-host',role:'host',email:'h@x.com',photo:'',followedTeamId:null}))"); pp.reload(); pp.wait_for_timeout(500)
    pp.click("#openBtn"); pp.click("#nav [data-v=teams]"); pp.click("[data-tt=events]"); pp.wait_for_timeout(200)
    for i in range(4): pp.locator("[data-ap$='approved']").first.click(); pp.wait_for_timeout(100)
    print("approved:", pp.locator(".st-approved").count())
    pp.click("[data-mk]"); pp.wait_for_timeout(300); print("create filled:", pp.input_value("#c-name"), "|", pp.input_value("#c-teams").replace("\n", ", "))
    pp.click("#gen"); pp.wait_for_timeout(300); print("preview:", pp.inner_text("#pn"))
    pp.click("#pub"); pp.wait_for_timeout(400); print("bracket:", pp.inner_text("#bt"), "| logos in bracket:", pp.locator("#br .tm img.lg").count(), "| prize in header:", "Prize pool" in pp.inner_text("#bs"))
    m = pp.locator("#br .mb[data-r='0'][data-j='0']"); m.click(); pp.click("#mp-start"); pp.wait_for_timeout(300)
    print("live banner:", pp.is_visible("#liveBanner"), "|", pp.inner_text("#liveBanner")[:40])
    pp.click("#nav [data-v=home]"); pp.wait_for_timeout(300); print("front live cards:", pp.locator("#rowLive .mc").count())
    # player bracket tab for a team that is in the bracket: switch session to a sample team owner
    tm2 = pp.evaluate("JSON.parse(localStorage.getItem('eb_teams'))"); tm2[0]['uid'] = 'dev-player'; pp.evaluate("([t])=>localStorage.setItem('eb_teams',JSON.stringify(t))", [tm2])
    pp.evaluate("localStorage.setItem('eb_session',JSON.stringify({user:'Dev player',uid:'dev-player',role:'player',email:'p@x.com',photo:'',followedTeamId:null}))"); pp.reload(); pp.wait_for_timeout(500)
    pp.click("#openBtn"); pp.click("#nav [data-v=teams]"); pp.click("[data-tt=bracket]"); pp.wait_for_timeout(300)
    print("player bracket:", pp.locator("#pbr .mb").count(), "matches,", pp.locator("#pbr .mb.pth").count(), "highlighted")
    print("player: create tab visible:", pp.is_visible("#nav [data-v=create]"))
    # phone
    ph = b.new_page(viewport={"width": 390, "height": 800}); ph.on("pageerror", lambda e: errs.append("PHONEERR " + str(e)))
    ph.goto(BASE); ph.wait_for_timeout(1000); print("phone front h-scroll:", ph.evaluate("document.documentElement.scrollWidth>document.documentElement.clientWidth"))
    ph.click("[data-dev=host]"); ph.click("#openBtn"); ph.wait_for_timeout(300)
    for v in ["list", "rewards", "teams", "live", "matches"]:
        ph.click(f"#nav [data-v={v}]"); ph.wait_for_timeout(300); print("  phone", v, "h-scroll:", ph.evaluate("document.documentElement.scrollWidth>document.documentElement.clientWidth"))
    print("ERRORS:", errs); b.close(); sys.exit(1 if errs else 0)
