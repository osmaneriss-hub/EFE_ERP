#!/usr/bin/env python3
"""Run only on a clean test checkout. Captures real ERP, not design mockups."""
import argparse
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import tempfile
import time
import urllib.request
from datetime import datetime, timezone

SCREENS = [
    ("URN-002", "/urunler", "product", "Temel birim katsayısı"),
    ("CRM-002", "/cariler", "party", "Adresler ve yetkili kişiler"),
    ("SAT-004", "/siparisler", "order", "Kaynak sipariş birimi"),
    ("SAT-006", "/irsaliye", "delivery", "Temel sevk miktarı"),
    ("SAT-008", "/faturalar", "invoice", "Kaynak sipariş birimi"),
    ("SAT-010", "/iadeler", "return", "Temel iade miktarı"),
    ("FIN-009", "/tahsilatlar", "collection", "Fatura eşleştirmeleri"),
]
SIZES = [(1366, 768), (1440, 900), (1920, 1080)]

def capture_screen(page, url, key, marker, prefix):
    page.goto(url, wait_until="domcontentloaded")
    row = page.locator("tr").filter(has_text=key)
    row.get_by_role("button", name="Detay", exact=True).click(timeout=15000)
    panel = page.get_by_text(marker, exact=False).first
    panel.wait_for(state="visible", timeout=15000)
    panel.scroll_into_view_if_needed()
    page.screenshot(path=str(prefix) + "-detay.png", animations="disabled")
    page.evaluate("window.scrollTo(0,0)")
    page.locator("h1").first.scroll_into_view_if_needed()
    page.screenshot(path=str(prefix) + "-liste.png", animations="disabled")

def main():
    from playwright.sync_api import sync_playwright
    p = argparse.ArgumentParser()
    p.add_argument("--chrome", help="Optional installed Chromium/Chrome executable")
    args = p.parse_args()
    root = Path(__file__).resolve().parent.parent
    def git(*a):
        return subprocess.check_output(["git", *a], cwd=root, text=True).strip()
    if git("status", "--porcelain", "--untracked-files=no"):
        raise SystemExit("Temiz test checkout gerekli; canlı çalışma dizinini kullanmayın.")
    sha = git("rev-parse", "HEAD")
    node = subprocess.check_output(["node", "-p", "process.versions.node"], text=True).strip()
    if tuple(map(int, node.split("."))) < (22,22,0):
        raise SystemExit("Node >=22.22.0 gerekli.")
    if not (root / "node_modules/.bin/vite").exists():
        raise SystemExit("İzole checkout içinde npm ci gerekli.")
    stamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    output = root / "audit/evidence" / ("screens-" + sha[:12] + "-" + stamp)
    output.mkdir(parents=True, exist_ok=False)
    manifest = {"commit":sha,"utc":stamp,"node":node,"environment":"isolated synthetic fixture","screens":[],"status":"NOT_RUN"}
    password = secrets.token_urlsafe(24)
    def save_manifest():
        (output/"manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
    try:
        with tempfile.TemporaryDirectory(prefix="efe-screen-") as tmp:
            env = {k:v for k,v in os.environ.items() if not k.startswith("EFE_")}
            env.update(EFE_DB_PATH=str(Path(tmp)/"fixture.sqlite"), EFE_MIGRATIONS=str(root/"migrations"), EFE_SCREEN_FIXTURE="1")
            with (output/"build.log").open("w") as log:
                subprocess.run(["npm","run","build"],cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT,check=True)
            if git("status","--porcelain","--untracked-files=no"):
                raise RuntimeError("Build izlenen kaynakları değiştirdi; commit kanıtı geçersiz.")
            seed = subprocess.check_output(["node","scripts/panorama-screen-seed.mjs"],cwd=root,env={**env,"EFE_SCREEN_PASSWORD":password},text=True)
            fixture = json.loads(seed.strip().splitlines()[-1])
            with socket.socket() as s:
                s.bind(("127.0.0.1",0))
                port = s.getsockname()[1]
            host = f"http://127.0.0.1:{port}"
            env.update(HOST="127.0.0.1",PORT=str(port),EFE_ORIGIN=host)
            env.pop("EFE_SCREEN_PASSWORD",None)
            with (output/"server.log").open("w") as log:
                app = subprocess.Popen(["node",".output/server/index.mjs"],cwd=root,env=env,stdout=log,stderr=subprocess.STDOUT)
                try:
                    for _ in range(100):
                        if app.poll() is not None:
                            raise RuntimeError("Test sunucusu durdu.")
                        try:
                            with urllib.request.urlopen(host+"/login",timeout=1) as r:
                                if r.status==200: break
                        except OSError: time.sleep(.2)
                    else: raise RuntimeError("Loopback test sunucusu hazır değil.")
                    with sync_playwright() as pw:
                        browser = pw.chromium.launch(executable_path=args.chrome,headless=True)
                        try:
                            manifest["browser"] = browser.version
                            for width,height in SIZES:
                                ctx=browser.new_context(viewport={"width":width,"height":height},device_scale_factor=1)
                                ctx.route("**/*",lambda route: route.continue_() if route.request.url.startswith(host+"/") else route.abort())
                                page=ctx.new_page()
                                page.goto(host+"/login")
                                page.locator('input[name="email"]').fill("screen@fixture.test")
                                page.locator('input[name="password"]').fill(password)
                                page.get_by_role("button",name="Giriş yap",exact=True).click()
                                page.wait_for_url(lambda url: "/login" not in url,timeout=15000)
                                for screen,route,key,marker in SCREENS:
                                    stem=f"{screen}-{width}x{height}"
                                    item={"id":screen,"route":route,"viewport":[width,height],"status":"NOT_RUN"}
                                    manifest["screens"].append(item)
                                    try:
                                        capture_screen(page,host+route,fixture[key],marker,output/stem)
                                        item.update(status="CAPTURED",files=[stem+"-liste.png",stem+"-detay.png"])
                                    except Exception as e:
                                        item.update(status="FAIL",error=type(e).__name__+": "+str(e)[:500])
                                    save_manifest()
                                ctx.close()
                        finally: browser.close()
                finally:
                    app.terminate()
                    try: app.wait(timeout=10)
                    except subprocess.TimeoutExpired: app.kill();app.wait()
        manifest["status"]="CAPTURED" if len(manifest["screens"])==len(SCREENS)*len(SIZES) and all(r["status"]=="CAPTURED" for r in manifest["screens"]) else "FAIL"
    except Exception as e:
        manifest.update(status="FAIL",error=type(e).__name__+": "+str(e)[:500])
    finally: save_manifest()
    print(output)
    print("SCREEN_CAPTURE="+manifest["status"])
    return 0 if manifest["status"]=="CAPTURED" else 1

if __name__=="__main__":
    raise SystemExit(main())
