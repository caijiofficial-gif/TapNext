#!/usr/bin/env python3
"""TapNext whole-site UI update. Run once from your project folder (where index.html is):
    python apply_ui.py
What it does, for EVERY .html file in the folder:
  1. backs it up to ./ui-backup/
  2. removes the old theme links (colors.css, dark.css, fresh.css)
  3. adds <link rel="stylesheet" href="tapnext-ui.css"> as the LAST stylesheet
In index.html it also swaps the "Choose your profile type" section for benefits-section.html.
Put tapnext-ui.css and benefits-section.html in the same folder first. To undo: copy ui-backup/* back."""
import glob, os, re, shutil
LINK = '<link rel="stylesheet" href="tapnext-ui.css">'
OLD = re.compile(r'\s*<link[^>]+href="(?:colors|dark|fresh)\.css"[^>]*>', re.I)
os.makedirs("ui-backup", exist_ok=True)
for f in sorted(glob.glob("*.html")):
    if f == "benefits-section.html": continue
    s = open(f, encoding="utf-8").read()
    shutil.copy(f, os.path.join("ui-backup", f))
    s = OLD.sub("", s)
    if "tapnext-ui.css" not in s:
        s = s.replace("</head>", LINK + "\n</head>", 1)
    note = ""
    if f == "index.html" and os.path.exists("benefits-section.html") and "tn-band" not in s:
        i = s.find("Choose your profile type")
        a, b = (s.rfind("<section", 0, i), s.find("</section>", i)) if i >= 0 else (-1, -1)
        if a >= 0 and b >= 0:
            s = s[:a] + open("benefits-section.html", encoding="utf-8").read() + s[b + 10:]
            note = " + benefits section replaced the profile-type cards"
        else:
            note = " (could not find the profile-type section; paste benefits-section.html by hand)"
    open(f, "w", encoding="utf-8").write(s)
    print("updated", f + note)
print("Done. Hard-refresh your browser (Ctrl+Shift+R).")
