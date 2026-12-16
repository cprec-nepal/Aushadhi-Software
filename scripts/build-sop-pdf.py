#!/usr/bin/env python3
"""Build docs/SOP.pdf from docs/SOP.md.

Optional tooling — the app itself never needs Python. Requirements:

    python3 -m pip install markdown xhtml2pdf
    DejaVu Sans fonts (fonts-dejavu-core on Debian/Ubuntu, or any DejaVuSans*.ttf)

Usage:
    python3 scripts/build-sop-pdf.py [--out docs/SOP.pdf]

The generated PDF is committed to the repository so readers do not need the toolchain.
Fonts are embedded; only long UI glyphs that DejaVu cannot draw (⎙, ＋) are replaced
by readable equivalents in the PDF (the Markdown keeps the exact on-screen labels).
"""
from __future__ import annotations

import argparse
import os
import re
import shutil
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOP_MD = ROOT / "docs" / "SOP.md"
DEFAULT_OUT = ROOT / "docs" / "SOP.pdf"

DOC_ID = "CPREC-AUS-SOP-001"
DOC_VERSION = "1.0"
EFFECTIVE = "16 December 2026"
NEXT_REVIEW = "16 December 2027"
APP_VERSION = (ROOT / "VERSION").read_text(encoding="utf-8").strip() if (ROOT / "VERSION").exists() else "1.1.0"

FONT_CANDIDATES = [
    "/usr/share/fonts/truetype/dejavu",
    "/usr/share/fonts/dejavu",
    "/usr/local/share/fonts",
    "/Library/Fonts",
    "C:/Windows/Fonts",
]


def find_fonts() -> dict[str, Path]:
    needed = {
        "DejaVuSans.ttf": None,
        "DejaVuSans-Bold.ttf": None,
        "DejaVuSansMono.ttf": None,
    }
    for folder in FONT_CANDIDATES:
        p = Path(folder)
        if not p.exists():
            continue
        for name in needed:
            cand = p / name
            if cand.exists():
                needed[name] = cand
    missing = [n for n, v in needed.items() if v is None]
    if missing:
        raise SystemExit(f"DejaVu fonts not found: {', '.join(missing)}. Install fonts-dejavu-core and retry.")
    return {k: v for k, v in needed.items() if v is not None}  # type: ignore[dict-item]


def markdown_to_html(md_text: str) -> str:
    import markdown  # type: ignore

    return markdown.markdown(
        md_text,
        extensions=["tables", "sane_lists", "toc"],
        extension_configs={"toc": {"permalink": False}},
    )


def cover_html() -> str:
    return f"""
<div class="cover">
  <table class="coverbar"><tr>
    <td><img src="icon-512.png" width="64" height="64" /></td>
    <td class="covertop"><b>CPREC NEPAL</b><br/><span>Health systems · Aushadhi</span></td>
  </tr></table>
  <div class="covertitle">
    <div class="coverkicker">STANDARD OPERATING PROCEDURE</div>
    <h1 class="covername">Aushadhi</h1>
    <div class="coversub">Facility medicine stock, batch/expiry control,<br/>dispensing billing, requisition and reporting</div>
  </div>
  <table class="covermeta">
    <tr><td>Document ID</td><td><b>{DOC_ID}</b></td></tr>
    <tr><td>Version</td><td><b>{DOC_VERSION}</b></td></tr>
    <tr><td>Effective date</td><td>{EFFECTIVE}</td></tr>
    <tr><td>Next scheduled review</td><td>{NEXT_REVIEW}</td></tr>
    <tr><td>Application covered</td><td>Aushadhi {APP_VERSION}</td></tr>
    <tr><td>Document owner</td><td>CPREC Nepal — Aushadhi product team</td></tr>
    <tr><td>Classification</td><td>Internal — facility operating document</td></tr>
    <tr><td>Support</td><td>info@cprecnepal.org.np</td></tr>
  </table>
  <div class="coverfoot">Read the controlled revision before use. Verify the printed copy shows version {DOC_VERSION} and effective date {EFFECTIVE}.</div>
</div>
<div style="page-break-after: always;"></div>
"""


CSS = """
@font-face { font-family: "Body"; src: url("DejaVuSans.ttf"); }
@font-face { font-family: "Body"; font-weight: bold; src: url("DejaVuSans-Bold.ttf"); }
@font-face { font-family: "Body"; font-style: italic; src: url("DejaVuSans.ttf"); }
@font-face { font-family: "Body"; font-weight: bold; font-style: italic; src: url("DejaVuSans-Bold.ttf"); }
@font-face { font-family: "Mono"; src: url("DejaVuSansMono.ttf"); }

@page {
  size: A4;
  margin: 21mm 15mm 19mm 15mm;
  @top-left { content: "CPREC-AUS-SOP-001  ·  Aushadhi Standard Operating Procedure  ·  v1.0"; font-family: "Body"; font-size: 7pt; color: #687970; }
  @top-right { content: "Internal"; font-family: "Body"; font-size: 7pt; color: #687970; }
  @bottom-left { content: "Effective 16 Dec 2026"; font-family: "Body"; font-size: 7pt; color: #687970; }
  @bottom-right { content: "Page " counter(page) " of " counter(pages); font-family: "Body"; font-size: 7pt; color: #687970; }
}
@page :first {
  margin: 0;
  @top-left { content: none; } @top-right { content: none; }
  @bottom-left { content: none; } @bottom-right { content: none; }
}

body { font-family: "Body"; font-size: 8.7pt; color: #1f2b25; line-height: 1.4; }
ol ul, ul ul { margin-top: 2pt; }
h1 { font-size: 18pt; color: #28745d; margin: 0 0 5pt 0; }
h2 { font-size: 14pt; color: #28745d; border-bottom: 1.1pt solid #28745d; padding-bottom: 3pt; margin: 0 0 8pt 0; }
h3 { font-size: 10.8pt; color: #245c4a; margin: 12pt 0 4pt 0; }
h4 { font-size: 9.2pt; color: #28745d; margin: 9pt 0 2pt 0; }
p { margin: 0 0 5pt 0; }
ul, ol { margin: 0 0 5pt 0; padding-left: 15pt; page-break-inside: avoid; }
li { margin: 0 0 2pt 0; }
h2, h3, h4 { page-break-after: avoid; }
strong, b { color: #173f33; }
a { color: #28745d; text-decoration: none; }
hr { border: 0; border-top: 0.6pt solid #cfd9d2; margin: 8pt 0; }
code { font-family: "Mono"; font-size: 7.3pt; color: #245c4a; }
pre { font-family: "Mono"; font-size: 7pt; background-color: #f2f7f4; border: 0.5pt solid #cfd9d2; padding: 5pt 6pt; margin: 3pt 0 8pt 0; color: #1f2b25; }
blockquote { margin: 5pt 0 8pt 0; padding: 5pt 7pt; background-color: #fdf6e7; border-left: 2.4pt solid #d4a238; font-size: 8pt; }
blockquote p { margin: 0; }

table { width: 100%; margin: 4pt 0 8pt 0; }
th, td { border: 0.5pt solid #b9c7bd; padding: 2.4pt 3.4pt; font-size: 7.5pt; vertical-align: top; line-height: 1.32; }
th { background-color: #e5f1e9; color: #173f33; text-align: left; }
tr { page-break-inside: avoid; }

.cover { background-color: #e5f1e9; padding: 36mm 20mm 0 20mm; height: 258mm; }
table.coverbar { width: 100%; margin: 0; }
table.coverbar td { border: none; padding: 0; vertical-align: middle; }
table.coverbar td.covertop { font-size: 9pt; color: #28745d; padding-left: 8pt; line-height: 1.5; }
table.coverbar td.covertop span { font-size: 8pt; color: #4b6a5d; }
.coverkicker { font-size: 9.5pt; letter-spacing: 2.2pt; color: #28745d; margin-top: 34mm; }
.covername { font-size: 42pt; color: #1d4a3b; margin: 4mm 0 3mm 0; line-height: 1.05; }
.coversub { font-size: 14pt; color: #355748; line-height: 1.45; }
table.covermeta { width: 100%; margin-top: 26mm; }
table.covermeta td { border: none; border-top: 0.6pt solid #b9cfc2; padding: 4pt 2pt; font-size: 8.8pt; color: #1f2b25; }
table.covermeta td:first-child { width: 34%; color: #4b6a5d; }
.coverfoot { margin-top: 16mm; font-size: 7.8pt; color: #4b6a5d; border-top: 0.6pt solid #b9cfc2; padding-top: 5pt; }
"""


def build(md_text: str) -> str:
    # PDF font substitutes for glyphs DejaVu cannot draw
    md_text = md_text.replace("⎙", "Print").replace("＋", "+")
    # Cover carries the title; start the body at the document-control table.
    start = md_text.find("| Document control |")
    if start < 0:
        raise SystemExit("docs/SOP.md: expected the '| Document control |' table near the top.")
    body_md = md_text[start:]
    body = markdown_to_html(body_md)
    # New page before each top-level section (Contents gets its own page too, so the
    # document-control tables on page 2 are not split). The first h1 stays on page 2.
    body = re.sub(r"(<h2[^>]*>)", r'<div style="page-break-before: always;"></div>\1', body)
    # Each Annex form starts on its own page, except Annex A which follows the Annexes intro.
    first_annex = True

    def annex_break(m: re.Match) -> str:
        nonlocal first_annex
        if first_annex:
            first_annex = False
            return m.group(0)
        return '<div style="page-break-before: always;"></div>' + m.group(0)

    body = re.sub(r"<h3([^>]*)>(Annex )", annex_break, body)
    html = (
        "<!doctype html><html><head><meta charset='utf-8'>"
        f"<title>{DOC_ID} — Aushadhi Standard Operating Procedure v{DOC_VERSION}</title>"
        f"<style>{CSS}</style></head><body>{cover_html()}{body}</body></html>"
    )
    return html


def render(html: str, out_path: Path, fonts: dict[str, Path]) -> None:
    from xhtml2pdf import pisa  # type: ignore

    with tempfile.TemporaryDirectory() as tmp:
        tmpdir = Path(tmp)
        for name, src in fonts.items():
            shutil.copyfile(src, tmpdir / name)
        icon = ROOT / "icon-512.png"
        if icon.exists():
            shutil.copyfile(icon, tmpdir / "icon-512.png")
        prev = os.getcwd()
        os.chdir(tmpdir)
        try:
            with open(out_path, "wb") as fh:
                result = pisa.CreatePDF(html, dest=fh, encoding="utf-8")
            if result.err:
                raise SystemExit("PDF generation reported errors; see output above.")
        finally:
            os.chdir(prev)


def main() -> int:
    ap = argparse.ArgumentParser(description="Build docs/SOP.pdf from docs/SOP.md")
    ap.add_argument("--out", default=str(DEFAULT_OUT), help="output PDF path (default docs/SOP.pdf)")
    args = ap.parse_args()
    fonts = find_fonts()
    md_text = SOP_MD.read_text(encoding="utf-8")
    html = build(md_text)
    out = Path(args.out).resolve()
    out.parent.mkdir(parents=True, exist_ok=True)
    render(html, out, fonts)
    size_kb = out.stat().st_size / 1024
    print(f"Wrote {out} ({size_kb:.0f} KB) from {SOP_MD.relative_to(ROOT)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
