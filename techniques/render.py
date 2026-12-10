#!/usr/bin/env python3
"""技術庫 renderer：把 techniques/*.md（唯一來源）渲染成 *.html（發佈用）。

- `.md` 是 source of truth；`.html` 一律由本檔重建，不手寫（避免 drift）。
- 支援的 markdown 子集：frontmatter、# / ## / ### 標題、> 引言、表格、- 清單、
  ```mermaid``` 圖、``` 程式碼、`inline code`、**粗體**、[文字](連結)、--- 分隔線、#標籤 行。
- 連結改寫：指向 `.md` 的相對連結自動轉成 `.html`（外部 http 連結不動）。

用法：
    python3 render.py                 # 渲染 techniques/ 下所有 .md（_SPEC.md 除外）
    python3 render.py a.md b.md       # 只渲染指定檔
"""
import html
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
FRONTMATTER_RE = re.compile(r"\A---\s*\n(.*?)\n---\s*\n", re.DOTALL)
TITLE_RE = re.compile(r"^title\s*:\s*(.+?)\s*$", re.MULTILINE)

CSS = """
:root{--ink:#1b1b1a;--muted:#5c5c57;--rule:#cfc9bd;--accent:#0f6f6a;--soft:#f2f0ea}
*{box-sizing:border-box}
body{margin:0;background:#f5f4f0;color:var(--ink);
  font-family:"Noto Serif TC",Georgia,"Times New Roman",serif;line-height:1.85}
main{max-width:820px;margin:0 auto;background:#fff;padding:56px 68px 90px;
  box-shadow:0 0 0 1px #ddd8cf;min-height:100vh}
h1{font-size:29px;line-height:1.25;margin:0 0 18px;letter-spacing:0}
h2{font-size:20px;margin:38px 0 12px;padding-bottom:6px;border-bottom:1px solid var(--rule);font-weight:700}
h3{font-size:16.5px;margin:24px 0 8px;font-weight:700}
p{font-size:16px;margin:0 0 13px}
blockquote{margin:20px 0;padding:14px 20px;background:var(--soft);
  border-left:4px solid var(--accent);border-radius:0 6px 6px 0}
blockquote p{margin:0;font-size:16.5px}
ul{padding-left:1.35em;margin:8px 0 16px}
li{font-size:15.5px;margin:6px 0;line-height:1.7}
a{color:var(--accent);text-decoration:none;border-bottom:1px solid rgba(15,111,106,.3)}
a:hover{border-bottom-color:var(--accent)}
code{background:var(--soft);padding:1px 5px;border-radius:3px;font-size:14px;
  font-family:"SFMono-Regular",Consolas,monospace}
pre{background:var(--soft);padding:12px 14px;border-radius:6px;overflow-x:auto}
pre.mermaid{background:#fff;text-align:center;border:1px solid var(--rule)}
table{border-collapse:collapse;width:100%;font-size:13.5px;margin:12px 0 20px;
  display:block;overflow-x:auto}
th,td{border-top:1px solid var(--rule);padding:8px 10px;text-align:left;vertical-align:top}
th{font-weight:700;background:#faf9f5}tr:last-child td{border-bottom:1px solid var(--rule)}
hr{border:0;border-top:1px solid var(--rule);margin:30px 0 16px}
.tags{color:var(--muted);font-size:13px}
@media(max-width:700px){main{padding:32px 20px}h1{font-size:24px}p{font-size:15.5px}}
""".strip()

SHELL = """<!doctype html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<script type="module">
import mermaid from 'https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs';
mermaid.initialize({{ startOnLoad: true, theme: 'neutral' }});
</script>
<style>
{css}
</style>
</head>
<body><main>
{body}
</main></body>
</html>
"""


def rewrite_link(url: str) -> str:
    if url.startswith(("http://", "https://", "#", "mailto:")):
        return url
    base, sep, anchor = url.partition("#")
    # method 檔只有 .md 原始檔（paper pipeline 未發佈其 html），保留 .md 當追溯來源。
    if base.endswith(".md") and "/method/" not in base:
        base = base[:-3] + ".html"
    return base + sep + anchor


def inline(text: str) -> str:
    """行內格式：escape → 連結 → 粗體 → inline code。"""
    text = html.escape(text)
    # 連結（先抽出，避免內部字元被後續規則破壞）
    def _link(m):
        label, url = m.group(1), html.unescape(m.group(2))
        return f'<a href="{html.escape(rewrite_link(url))}">{label}</a>'
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", _link, text)
    text = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", text)
    text = re.sub(r"`([^`]+)`", r"<code>\1</code>", text)
    return text


def render(md: str) -> str:
    fm = FRONTMATTER_RE.match(md)
    if fm:
        md = md[fm.end():]
    lines = md.split("\n")
    out, i, n = [], 0, len(lines)
    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # fenced code / mermaid
        if stripped.startswith("```"):
            lang = stripped[3:].strip()
            i += 1
            buf = []
            while i < n and not lines[i].strip().startswith("```"):
                buf.append(lines[i])
                i += 1
            i += 1  # skip closing ```
            raw = "\n".join(buf)
            if lang == "mermaid":
                out.append(f'<pre class="mermaid">\n{raw}\n</pre>')
            else:
                out.append(f"<pre><code>{html.escape(raw)}</code></pre>")
            continue

        # table
        if stripped.startswith("|"):
            tbl = []
            while i < n and lines[i].strip().startswith("|"):
                tbl.append(lines[i].strip())
                i += 1
            out.append(render_table(tbl))
            continue

        # unordered list
        if stripped.startswith("- "):
            items = []
            while i < n and lines[i].strip().startswith("- "):
                items.append(lines[i].strip()[2:])
                i += 1
            lis = "\n".join(f"  <li>{inline(x)}</li>" for x in items)
            out.append(f"<ul>\n{lis}\n</ul>")
            continue

        # heading
        m = re.match(r"(#{1,3})\s+(.*)$", line)
        if m:
            level = len(m.group(1))
            out.append(f"<h{level}>{inline(m.group(2).strip())}</h{level}>")
            i += 1
            continue

        # blockquote
        if stripped.startswith(">"):
            buf = []
            while i < n and lines[i].strip().startswith(">"):
                buf.append(lines[i].strip().lstrip(">").strip())
                i += 1
            out.append(f"<blockquote><p>{inline(' '.join(buf))}</p></blockquote>")
            continue

        # horizontal rule
        if stripped == "---":
            out.append("<hr>")
            i += 1
            continue

        # tag line（#a #b，# 後無空格）
        if re.match(r"^#\S", stripped) and " " in stripped and all(
            w.startswith("#") for w in stripped.split()
        ):
            out.append(f'<p class="tags">{html.escape(stripped)}</p>')
            i += 1
            continue

        # paragraph
        out.append(f"<p>{inline(stripped)}</p>")
        i += 1

    return "\n".join(out)


def render_table(rows: list) -> str:
    def cells(r):
        return [c.strip() for c in r.strip().strip("|").split("|")]
    header = cells(rows[0])
    body = rows[2:] if len(rows) >= 2 else []
    th = "".join(f"<th>{inline(c)}</th>" for c in header)
    trs = [f"<tr>{th}</tr>"]
    for r in body:
        tds = "".join(f"<td>{inline(c)}</td>" for c in cells(r))
        trs.append(f"<tr>{tds}</tr>")
    return "<table>\n" + "\n".join(trs) + "\n</table>"


def title_of(md: str, fallback: str) -> str:
    fm = FRONTMATTER_RE.match(md)
    if fm:
        tm = TITLE_RE.search(fm.group(1))
        if tm:
            return tm.group(1).strip().strip('"').strip("'")
    return fallback


def render_file(path: Path):
    md = path.read_text(encoding="utf-8")
    title = title_of(md, path.stem)
    doc = SHELL.format(title=html.escape(title), css=CSS, body=render(md))
    out = path.with_suffix(".html")
    out.write_text(doc, encoding="utf-8")
    print(f"rendered {out.relative_to(HERE)}")


def main():
    args = sys.argv[1:]
    if args:
        targets = [Path(a) if Path(a).is_absolute() else HERE / a for a in args]
    else:
        targets = [p for p in sorted(HERE.glob("*.md")) if p.name != "_SPEC.md"]
    for p in targets:
        render_file(p)


if __name__ == "__main__":
    main()
