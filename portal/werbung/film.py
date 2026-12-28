"""Nimmt Titelbilder und Vorschauvideos auf. Aufruf im Hauptordner: python3 portal/werbung/film.py <Zielordner> [Motiv]
Braucht Playwright, Chrome und ffmpeg. Regeln von CrazyGames: 15 bis 20 Sekunden, kein Ton, erstes Bild = Titelbild, kein Mauszeiger, kein Text."""
import asyncio, base64, functools, http.server, os, subprocess, sys, threading
from playwright.async_api import async_playwright

ZIEL, MOTIV = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else 'duell'
WURZEL = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
FORMATE = {'landscape': (1920, 1080), 'portrait': (1080, 1620)}
COVER = {'landscape-1920x1080': (1920, 1080), 'portrait-800x1200': (800, 1200), 'square-800x800': (800, 800)}

class Still(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

async def cover(b, basis, motiv, w, h):
    s = await b.new_page(viewport={'width': w, 'height': h})
    await s.goto(f'{basis}/portal/werbung/titelbild.html?motiv={motiv}&b={w}&h={h}'); await s.wait_for_function("document.title==='fertig'")
    p = await s.screenshot(type='png'); await s.close(); return p

async def main():
    os.makedirs(ZIEL, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Still, directory=WURZEL)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    basis = f'http://127.0.0.1:{srv.server_port}'
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        for m in ('duell', 'held', 'schwarm'):
            for n, (w, h) in COVER.items(): open(f'{ZIEL}/cover-{m}-{n}.png', 'wb').write(await cover(b, basis, m, w, h))
        for n, (w, h) in FORMATE.items():
            bild0 = f'{ZIEL}/.start-{n}.png'; open(bild0, 'wb').write(await cover(b, basis, MOTIV, w, h))
            # 0,9 s Titelbild mit leichtem Zoom, danach die Szenen
            teile = f"[0:v]zoompan=z='1+0.0035*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=27:s={w}x{h}:fps=30,format=yuv420p,setsar=1[a];[1:v]format=yuv420p,setsar=1[b];[a][b]concat=n=2:v=1[v]"
            ff = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-i', bild0, '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-filter_complex', teile, '-map', '[v]', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21', '-movflags', '+faststart', f'{ZIEL}/preview-{n}-{w}x{h}.mp4'], stdin=subprocess.PIPE)
            s = await b.new_page(viewport={'width': 800, 'height': 600}); s.on('pageerror', lambda e: print('Fehler:', e)); await s.goto(f'{basis}/portal/werbung/film.html')
            for k in range(await s.evaluate('SZENEN.length')):
                i = await s.evaluate(f'szene({k},{w},{h})'); print(n, k, i, flush=True)
                for q in range(i['bilder']): ff.stdin.write(base64.b64decode((await s.evaluate(f"bild({q},{i['bilder']})")).split(',')[1]))
            ff.stdin.close(); ff.wait(); os.remove(bild0); await s.close()
        await b.close()
    srv.shutdown()
asyncio.run(main())
