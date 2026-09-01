import base64
import json
import os
import shutil
import subprocess
import tempfile
import time
import urllib.request
from pathlib import Path

import websocket


ROOT = Path(__file__).resolve().parent
CHROME = Path(r"C:\Program Files\Google\Chrome\Application\chrome.exe")
URL = "http://127.0.0.1:4173/"


class CDP:
    def __init__(self, ws_url):
        self.ws = websocket.create_connection(ws_url, timeout=8, origin="http://127.0.0.1")
        self.next_id = 0
        self.events = []

    def call(self, method, params=None):
        self.next_id += 1
        message_id = self.next_id
        self.ws.send(json.dumps({"id": message_id, "method": method, "params": params or {}}))
        while True:
            message = json.loads(self.ws.recv())
            if message.get("id") == message_id:
                if "error" in message:
                    raise RuntimeError(message["error"])
                return message.get("result", {})
            self.events.append(message)

    def evaluate(self, expression):
        result = self.call("Runtime.evaluate", {
            "expression": expression,
            "returnByValue": True,
            "awaitPromise": True,
        })
        return result.get("result", {}).get("value")

    def close(self):
        self.ws.close()


def wait_for_debugger(profile):
    port_file = profile / "DevToolsActivePort"
    deadline = time.time() + 12
    while time.time() < deadline:
        if port_file.exists():
            port = int(port_file.read_text(encoding="utf-8").splitlines()[0])
            return port
        time.sleep(0.1)
    raise TimeoutError("Chrome DevTools port was not created")


def page_websocket(port):
    deadline = time.time() + 8
    endpoint = f"http://127.0.0.1:{port}/json/list"
    while time.time() < deadline:
        try:
            pages = json.loads(urllib.request.urlopen(endpoint, timeout=2).read())
            page = next(item for item in pages if item.get("type") == "page")
            return page["webSocketDebuggerUrl"]
        except Exception:
            time.sleep(0.1)
    raise TimeoutError("Chrome page target was not available")


def safe_remove_profile(profile):
    temp_root = Path(tempfile.gettempdir()).resolve()
    target = profile.resolve()
    if temp_root not in target.parents or not target.name.startswith("onca-cdp-"):
        raise RuntimeError(f"Refusing to remove unexpected profile path: {target}")
    shutil.rmtree(target, ignore_errors=True)


def capture(cdp, output_name):
    result = cdp.call("Page.captureScreenshot", {
        "format": "png",
        "fromSurface": True,
        "captureBeyondViewport": False,
    })
    (ROOT / "assets" / output_name).write_bytes(base64.b64decode(result["data"]))


def run_viewport(name, width, height, mobile=False, block_model=False, reduced_motion=False):
    profile = Path(tempfile.mkdtemp(prefix="onca-cdp-"))
    creation_flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
    process = subprocess.Popen([
        str(CHROME),
        "--headless=new",
        "--enable-unsafe-swiftshader",
        "--remote-debugging-port=0",
        "--remote-allow-origins=*",
        "--no-first-run",
        "--disable-background-networking",
        f"--user-data-dir={profile}",
        f"--window-size={width},{height}",
        "--force-device-scale-factor=1",
        "--lang=en-US",
        "about:blank",
    ], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, creationflags=creation_flags)

    cdp = None
    try:
        port = wait_for_debugger(profile)
        cdp = CDP(page_websocket(port))
        for domain in ("Page", "Runtime", "Log", "Network"):
            cdp.call(f"{domain}.enable")
        if mobile:
            cdp.call("Emulation.setDeviceMetricsOverride", {
                "width": width,
                "height": height,
                "deviceScaleFactor": 1,
                "mobile": False,
                "screenWidth": width,
                "screenHeight": height,
            })
            cdp.call("Emulation.setTouchEmulationEnabled", {"enabled": True})
        if reduced_motion:
            cdp.call("Emulation.setEmulatedMedia", {
                "features": [{"name": "prefers-reduced-motion", "value": "reduce"}]
            })
        if block_model:
            cdp.call("Network.setBlockedURLs", {"urls": ["*onca_lince_v1.glb*"]})

        cdp.call("Page.navigate", {"url": URL})
        deadline = time.time() + 18
        state = None
        while time.time() < deadline:
            state = cdp.evaluate("document.querySelector('[data-onca-stage]')?.dataset.state || 'missing'")
            if state in ("ready", "error"):
                break
            time.sleep(0.25)

        time.sleep(0.8)
        cdp.evaluate("window.scrollTo({top: 0, left: 0, behavior: 'instant'})")
        time.sleep(0.2)
        capture(cdp, f"qa-{name}-hero.png")

        if name == "desktop":
            for section in ("process", "documents", "co-production"):
                cdp.evaluate(f"document.getElementById('{section}').scrollIntoView({{behavior:'instant'}})")
                time.sleep(0.4)
                capture(cdp, f"qa-{name}-{section}.png")

        language_check = cdp.evaluate("""
          (() => {
            document.querySelector('[data-lang="de"]').click();
            const de = { lang: document.documentElement.lang, nav: document.querySelector('[data-i18n="nav_process"]').textContent };
            document.querySelector('[data-lang="en"]').click();
            return { de, restored: document.documentElement.lang };
          })()
        """)

        menu_check = None
        if mobile:
            menu_check = cdp.evaluate("""
              (() => {
                const button = document.querySelector('[data-menu-toggle]');
                button.click();
                const result = {
                  expanded: button.getAttribute('aria-expanded'),
                  navOpen: document.querySelector('[data-site-nav]').classList.contains('is-open')
                };
                button.click();
                return result;
              })()
            """)

        metrics = cdp.evaluate("""
          (() => ({
            state: document.querySelector('[data-onca-stage]').dataset.state,
            variant: document.querySelector('[data-onca-stage]').dataset.variant || null,
            meshCount: document.querySelector('[data-onca-stage]').dataset.meshCount || null,
            motion: document.querySelector('[data-onca-stage]').dataset.motion || null,
            animation: document.querySelector('[data-onca-stage]').dataset.animation || null,
            status: document.getElementById('onca-status').textContent,
            lang: document.documentElement.lang,
            viewport: [innerWidth, innerHeight],
            clientViewport: [document.documentElement.clientWidth, document.documentElement.clientHeight],
            visualViewport: [visualViewport.width, visualViewport.height, visualViewport.scale],
            bodyRect: (() => { const r = document.body.getBoundingClientRect(); return [r.left, r.right, r.width]; })(),
            scrollWidth: document.documentElement.scrollWidth,
            scrollHeight: document.documentElement.scrollHeight,
            overflowing: [...document.querySelectorAll('body *')]
              .map(el => ({ el, rect: el.getBoundingClientRect() }))
              .filter(({rect}) => rect.right > innerWidth + 1 || rect.left < -1)
              .sort((a, b) => Math.max(b.rect.right - innerWidth, -b.rect.left) - Math.max(a.rect.right - innerWidth, -a.rect.left))
              .slice(0, 20)
              .map(({el, rect}) => ({
                tag: el.tagName,
                className: typeof el.className === 'string' ? el.className : '',
                left: Math.round(rect.left),
                right: Math.round(rect.right),
                width: Math.round(rect.width)
              })),
            canvas: {
              width: document.getElementById('onca-canvas').width,
              height: document.getElementById('onca-canvas').height,
              opacity: getComputedStyle(document.getElementById('onca-canvas')).opacity
            },
            links: [...document.links].map(a => a.getAttribute('href')),
            headings: [...document.querySelectorAll('h1,h2')].map(h => h.textContent.trim())
          }))()
        """)

        failures = []
        for event in cdp.events:
            method = event.get("method")
            params = event.get("params", {})
            if method == "Runtime.exceptionThrown":
                failures.append({"type": method, "value": params.get("exceptionDetails", {}).get("text")})
            elif method == "Log.entryAdded" and params.get("entry", {}).get("level") == "error":
                failures.append({"type": method, "value": params.get("entry", {}).get("text")})
            elif method == "Network.loadingFailed":
                failures.append({"type": method, "value": params.get("errorText")})
            elif method == "Network.responseReceived" and params.get("response", {}).get("status", 0) >= 400:
                failures.append({"type": "HTTP", "value": params["response"].get("url"), "status": params["response"].get("status")})

        return {
            "name": name,
            "scenario": {"block_model": block_model, "reduced_motion": reduced_motion},
            "metrics": metrics,
            "language": language_check,
            "menu": menu_check,
            "failures": failures,
        }
    finally:
        if cdp:
            try:
                cdp.call("Browser.close")
            except Exception:
                pass
            try:
                cdp.close()
            except Exception:
                pass
        try:
            process.wait(timeout=5)
        except subprocess.TimeoutExpired:
            process.terminate()
            try:
                process.wait(timeout=3)
            except subprocess.TimeoutExpired:
                process.kill()
        safe_remove_profile(profile)


if __name__ == "__main__":
    results = [
        run_viewport("desktop", 1440, 1000),
        run_viewport("mobile", 390, 844, mobile=True),
        run_viewport("narrow", 320, 700, mobile=True),
        run_viewport("reduced", 1024, 800, reduced_motion=True),
        run_viewport("fallback", 1024, 800, block_model=True),
    ]
    print(json.dumps(results, ensure_ascii=False, indent=2))
