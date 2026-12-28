"""Bouwt docs/index.html (GitHub Pages) uit index.html (de Claude-versie) met de Firebase-laag uit web/."""
import pathlib, re, shutil
ROOT = pathlib.Path(__file__).parent
PAGES_URL = "https://sionmur.github.io/Road-to-Burrows/"
FB = "https://www.gstatic.com/firebasejs/10.14.1/"

s = (ROOT / "index.html").read_text(encoding="utf8")
def rep(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)

s = re.sub(r'\n<meta name="claude:[^>]*>', "", s)
rep('<script>\n{', "\n".join([
    f'<script src="{FB}firebase-app-compat.js"></script>',
    f'<script src="{FB}firebase-auth-compat.js"></script>',
    f'<script src="{FB}firebase-firestore-compat.js"></script>',
    '<script src="firebase-config.js"></script>',
    '<script src="seed.js"></script>',
    '<script src="shim.js"></script>',
    '<script>\n{']))
rep('const APP_URL = "https://claude.ai/artifact/6X8Tv3ypjoACLZpm3xzh25";', f'const APP_URL = "{PAGES_URL}";')
rep('Stuur de link. Je vrienden hebben een gratis Claude-account nodig.', 'Stuur de link. Je vrienden loggen in met hun Google-account.')
s = re.sub(r'<ol class="steps">.*?</ol>',
    '<ol class="steps"><li>Stuur de link via WhatsApp of plak hem waar je wilt.</li>'
    '<li>Je vrienden openen hem, loggen in met Google en vullen hun naam in.</li>'
    '<li>Ze staan meteen onder <b>Vrienden</b>. Tip: zet de site op je beginscherm via "Toevoegen aan startscherm".</li></ol>', s, count=1, flags=re.S)
# de database-timer pas starten na het inloggen
rep('''  const timer=setTimeout(()=>{ if(!S.ready){ S.err="De gedeelde database reageert niet. Ben je ingelogd bij Claude? Probeer de pagina later opnieuw."; render(); } },10000);
  const [db,user]=await Promise.all([window.claude.use("db"), window.claude.use("user")]);''',
'''  const [db,user]=await Promise.all([window.claude.use("db"), window.claude.use("user")]);
  const timer=setTimeout(()=>{ if(!S.ready){ S.err="De database reageert niet. Controleer je internet en probeer het opnieuw."; render(); } },15000);''')
s = s.replace("Log in bij Claude om je trainingen op te slaan en die van je vrienden te zien.", "Inloggen is nodig om je trainingen op te slaan.")
rep('<meta name="viewport"', '\n'.join([
    '<meta name="theme-color" content="#151515">',
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    '<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">',
    '<meta name="apple-mobile-web-app-title" content="Burrows">',
    '<link rel="manifest" href="manifest.webmanifest">',
    '<link rel="icon" href="icons/icon-192.png">',
    '<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">',
    '<meta name="viewport"']))
# service worker: snelle start en werkt bij slecht bereik
rep('</body>', '<script>if("serviceWorker" in navigator) addEventListener("load", ()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));</script>\n</body>')

out = ROOT / "docs"; out.mkdir(exist_ok=True)
(out / "index.html").write_text(s, encoding="utf8")
for f in ["firebase-config.js", "seed.js", "shim.js", "manifest.webmanifest", "sw.js"]:
    shutil.copy(ROOT / "web" / f, out / f)
shutil.copytree(ROOT / "web" / "icons", out / "icons", dirs_exist_ok=True)
(out / ".nojekyll").write_text("")
print("docs/ gebouwd")
