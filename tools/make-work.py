#!/usr/bin/env python3
"""Builds personal-work/index.html from personal/index.html: the same page without ColoRogue or the itch.io
link (itch.io lists ColoRogue). Those parts sit between <!-- cr --> and <!-- /cr --> in personal/index.html.
The newsletter block is emptied here and filled by make-newsletter.mjs. Run everything with: node tools/build.mjs"""
import re, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src, dst = root / "personal", root / "personal-work"
s = (src / "index.html").read_text()
assert s.count("<!-- cr -->") == s.count("<!-- /cr -->") > 0, "unbalanced cr markers"
s = re.sub(r"[ \t]*<!-- cr -->.*?<!-- /cr -->\n?", "", s, flags=re.S)
s, k = re.subn(r"(<!-- posts:start -->).*?(<!-- posts:end -->)", r"\1\n\2", s, flags=re.S)
assert k == 1, "posts block"
s = s.replace("https://kodasdream.github.io/personal/", "https://kodasdream.github.io/personal-work/")
s = re.sub(r'(href|src)="assets/', r'\1="../personal/assets/', s)
s = s.replace('href="favicon.svg"', 'href="../personal/favicon.svg"')
s = s.replace('href="Cservid_Zsombor_CV', 'href="../personal/Cservid_Zsombor_CV')
s = s.replace("Posts, benchmark updates and build notes", "Posts and benchmark updates")
assert not re.search(r"colorogue|itch\.io", s, re.I), "ColoRogue left"
dst.mkdir(exist_ok=True)
(dst / "index.html").write_text(s)
print("wrote", dst / "index.html")
