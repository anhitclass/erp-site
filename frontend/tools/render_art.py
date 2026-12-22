"""Re-renders the 3D section artwork to frontend/public/assets/art/*.webp.

Only needed after editing src/three/models.js:
  pip install playwright pillow && playwright install chromium
  npm run dev            (in another terminal)
  python tools/render_art.py [http://127.0.0.1:5173]
"""
import base64
import sys
from pathlib import Path

from PIL import Image
from playwright.sync_api import sync_playwright

url = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5173") + "/tools/render-art.html"
out = Path(__file__).resolve().parent.parent / "public" / "assets" / "art"
out.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    browser = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 900, "height": 900})
    page.goto(url)
    page.wait_for_function("window.shoot && window.names")
    for name in page.evaluate("window.names"):
        data = page.evaluate("(n) => window.shoot(n)", name)
        (out / f"{name}.webp").write_bytes(base64.b64decode(data.split(",", 1)[1]))
        print(name)
    # Sophia is cropped to a head-and-shoulders portrait.
    portrait = out / "sophia.webp"
    image = Image.open(portrait)
    image.crop((0, 0, 900, 690)).crop((105, 0, 795, 690)).save(out.parent / "sophia.webp", quality=90)
    portrait.unlink()
    browser.close()
