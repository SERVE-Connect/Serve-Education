#!/usr/bin/env python3
"""
Compile modular courses-src/modules/** sources into standalone HTML files under
public/courses/data-science-2026/, sync metadata if requested, and run full QA:
  1. Core exercise points sum to EXACTLY 100
  2. Unique exercise IDs & valid CONCEPTS keys
  3. Reference Python/SQLite solutions pass 100% of their own tests in Python 3.12
  4. Extracted inline JS passes `node --check`
  5. Hygiene checks (no leftover serve_hpv2_ or demo-only strips or HTML download)
"""
import argparse
import html
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
TPL_DIR = os.path.join(ROOT, "courses-src", "template")
MOD_DIR = os.path.join(ROOT, "courses-src", "modules")
OUT_DIR = os.path.join(ROOT, "public", "courses", "data-science-2026")


def read_text(path):
    with open(path, "r", encoding="utf-8") as f:
        return f.read()


def esc_attr(s):
    return html.escape(str(s), quote=True)


def render_exercise(ex):
    eid = ex["id"]
    etype = ex["type"]
    pts = ex["pts"]
    label = ex["label"]
    concept = ex.get("concept", "")
    bonus_attr = ' data-bonus="1"' if ex.get("bonus") else ""
    bonus_tag = f' <span class="bonus-tag">{html.escape(ex.get("bonusLabel", f"BONUS +{pts}"))}</span>' if ex.get("bonus") else f' <span class="ctag">+{pts} pts</span>'
    heading = f'<h4>{html.escape(ex.get("heading", label))}{bonus_tag}</h4>'
    prompt_html = ex["promptHtml"]

    if etype == "mcq":
        opts_html = "".join(
            f'<button type="button" class="opt"{" data-ok=\"1\"" if o.get("ok") else ""}>{o["html"]}</button>'
            for o in ex["options"]
        )
        return (
            f'<div class="ex" data-id="{esc_attr(eid)}" data-type="mcq"{bonus_attr} '
            f'data-pts="{pts}" data-label="{esc_attr(label)}" data-concept="{esc_attr(concept)}">'
            f'{heading}{prompt_html}<div class="opts">{opts_html}</div>'
            f'<div class="why" hidden>{ex.get("whyHtml", "")}</div></div>'
        )
    if etype == "fill":
        ans_pipe = "|".join(ex["answers"])
        return (
            f'<div class="ex" data-id="{esc_attr(eid)}" data-type="fill"{bonus_attr} '
            f'data-answers="{esc_attr(ans_pipe)}" data-pts="{pts}" data-label="{esc_attr(label)}" '
            f'data-concept="{esc_attr(concept)}">'
            f'{heading}{prompt_html}'
            f'<div class="row"><input type="text" class="blank" aria-label="{esc_attr(label)}" placeholder="{esc_attr(ex.get("placeholder", "answer"))}">'
            f'<button type="button" class="btn small chk">Check</button></div>'
            f'<div class="msg" aria-live="polite"></div>'
            f'<div class="why" hidden>{ex.get("whyHtml", "")}</div></div>'
        )
    if etype == "url":
        return (
            f'<div class="todo" data-id="{esc_attr(eid)}" data-type="url"{bonus_attr} '
            f'data-pts="{pts}" data-label="{esc_attr(label)}" data-concept="{esc_attr(concept)}">'
            f'<label class="t"><input type="checkbox"> <span>{html.escape(label)}{bonus_tag}</span></label>'
            f'{prompt_html}'
            f'<div class="ans" hidden><input type="url" placeholder="{esc_attr(ex.get("placeholder", "https://..."))}"></div>'
            f'<div class="msg" aria-live="polite"></div></div>'
        )
    if etype == "code":
        pkgs = ",".join(ex.get("packages", []))
        prelude = ex.get("prelude", "")
        hints = ex.get("hints", [])
        hint_btns = "".join(
            f'<button type="button" class="btn light small hb" data-n="{i+1}"{" disabled" if i > 0 else ""}>Hint {i+1}</button>'
            for i in range(len(hints))
        )
        hint_divs = "".join(
            f'<div data-n="{i+1}">{html.escape(h)}</div>' for i, h in enumerate(hints)
        )
        return (
            f'<div class="ex code" data-id="{esc_attr(eid)}" data-type="code"{bonus_attr} '
            f'data-pts="{pts}" data-label="{esc_attr(label)}" data-concept="{esc_attr(concept)}" '
            f'data-packages="{esc_attr(pkgs)}" data-prelude="{esc_attr(prelude)}">'
            f'{heading}{prompt_html}'
            f'<textarea class="editor sm" spellcheck="false" aria-label="{esc_attr(label)}">{html.escape(ex["starter"])}</textarea>'
            f'<div class="row"><button type="button" class="btn small run">▶ Check my code</button>'
            f'<button type="button" class="btn light small reset">Reset</button>{hint_btns}</div>'
            f'<div class="hints"></div><div class="hdata" hidden>{hint_divs}</div>'
            f'<div class="res" aria-live="polite"></div>'
            f'<script type="text/plain" class="tests">{ex["tests"]}</script></div>'
        )
    raise ValueError(f"Unknown exercise type: {etype}")


def run_python_check(module_id, ex, preludes):
    """Run reference solution against tests in Python 3.12."""
    if ex.get("type") != "code" or "solution" not in ex:
        return
    prelude = preludes.get(ex.get("prelude", ""), "") if ex.get("prelude") else ""
    import io, contextlib
    ns = {}
    buf = io.StringIO()
    try:
        with contextlib.redirect_stdout(buf):
            if prelude:
                exec(compile(prelude, f"<{module_id}:{ex['id']}:prelude>", "exec"), ns)
            exec(compile(ex["solution"], f"<{module_id}:{ex['id']}:solution>", "exec"), ns)
        ns["__out__"] = buf.getvalue()
        # Evaluate the final expression in tests (usually `_check()`)
        lines = ex["tests"].strip().splitlines()
        last_expr = lines[-1]
        body = "\n".join(lines[:-1])
        if body:
            exec(compile(body, f"<{module_id}:{ex['id']}:tests>", "exec"), ns)
        res = eval(compile(last_expr, f"<{module_id}:{ex['id']}:eval>", "eval"), ns)
        failed = [item for item in res if not item[1]]
        if failed:
            raise AssertionError(f"Tests failed: {failed}")
    except Exception as e:
        raise AssertionError(f"[{module_id}/{ex['id']}] Python solution check failed: {e}")


def load_preludes(mod_path):
    preludes_path = os.path.join(mod_path, "preludes.json")
    if not os.path.exists(preludes_path):
        return {}
    raw = json.loads(read_text(preludes_path))
    resolved = {}
    for k, v in raw.items():
        if isinstance(v, dict) and "__file__" in v:
            resolved[k] = read_text(os.path.join(ROOT, "courses-src", v["__file__"]))
        else:
            resolved[k] = v
    return resolved


def run_bank_checks(module_id, banks, preludes):
    import io, contextlib
    for bank_id, cfg in banks.items():
        mode = cfg.get("mode", "python")
        pre = preludes.get(cfg.get("prelude", ""), "") if cfg.get("prelude") else ""
        seen = set()
        for it in cfg.get("items", []):
            qid = it["id"]
            if qid in seen:
                raise AssertionError(f"[{module_id}/{bank_id}] Duplicate drill id: {qid}")
            seen.add(qid)
            if mode == "sql":
                ns = {}
                try:
                    exec(compile(pre, f"<{module_id}:{bank_id}:prelude>", "exec"), ns)
                    cur = ns["__con__"].execute(it["solution"])
                    rows = cur.fetchall()
                    if not isinstance(rows, list):
                        raise AssertionError("Non-list result")
                except Exception as e:
                    raise AssertionError(f"[{module_id}/{bank_id}/{qid}] SQL check failed: {e}\nSQL: {it['solution']}")
            else:
                ns = {}
                buf = io.StringIO()
                try:
                    with contextlib.redirect_stdout(buf):
                        if pre:
                            exec(compile(pre, f"<{module_id}:{bank_id}:prelude>", "exec"), ns)
                        exec(compile(it["solution"], f"<{module_id}:{bank_id}:{qid}:sol>", "exec"), ns)
                    ns["__out__"] = buf.getvalue()
                    lines = it["tests"].strip().splitlines()
                    last_expr = lines[-1]
                    body = "\n".join(lines[:-1])
                    if body:
                        exec(compile(body, f"<{module_id}:{bank_id}:{qid}:tests>", "exec"), ns)
                    res = eval(compile(last_expr, f"<{module_id}:{bank_id}:{qid}:eval>", "eval"), ns)
                    failed = [x for x in res if not x[1]]
                    if failed:
                        raise AssertionError(f"Tests failed: {failed}")
                except Exception as e:
                    raise AssertionError(f"[{module_id}/{bank_id}/{qid}] Python drill check failed: {e}")


def validate_js(module_id, js_code, label):
    with tempfile.NamedTemporaryFile("w", suffix=".js", delete=False, encoding="utf-8") as tf:
        tf.write(js_code)
        tmp_path = tf.name
    try:
        r = subprocess.run(["node", "--check", tmp_path], capture_output=True, text=True)
        if r.returncode != 0:
            raise AssertionError(f"[{module_id}] JS syntax error in {label}:\n{r.stderr}")
    finally:
        os.unlink(tmp_path)


def build_module(mod_path, tpl, shared, cat_map):
    meta = json.loads(read_text(os.path.join(mod_path, "meta.json")))
    practice = json.loads(read_text(os.path.join(mod_path, "practice.json")))
    body_html = read_text(os.path.join(mod_path, "body.html"))
    scenes_js = read_text(os.path.join(mod_path, "scenes.js"))
    preludes = load_preludes(mod_path)
    banks_path = os.path.join(mod_path, "banks.json")
    banks = json.loads(read_text(banks_path)) if os.path.exists(banks_path) else {}

    mod_id = meta["id"]
    cat_entry = cat_map.get(mod_id, {})
    core_items = practice.get("core", [])
    adv_items = practice.get("advanced", [])
    exp_items = practice.get("expert", [])
    all_items = core_items + adv_items + exp_items

    # QA 1: Core points == 100
    core_sum = sum(x["pts"] for x in core_items)
    if core_sum != 100:
        raise AssertionError(f"[{mod_id}] Core points sum to {core_sum}, expected exactly 100!")

    # QA 2: Unique IDs & valid concepts
    seen_ids = set()
    valid_concepts = set(meta.get("concepts", {}).keys())
    for ex in all_items:
        if ex["id"] in seen_ids:
            raise AssertionError(f"[{mod_id}] Duplicate exercise id: {ex['id']}")
        seen_ids.add(ex["id"])
        if ex.get("concept") and ex["concept"] not in valid_concepts:
            raise AssertionError(f"[{mod_id}/{ex['id']}] Invalid concept '{ex['concept']}' not in {valid_concepts}")

    # QA 3: Reference Python/SQLite checks + Drill bank checks
    for ex in all_items:
        run_python_check(mod_id, ex, preludes)
    if banks:
        run_bank_checks(mod_id, banks, preludes)

    # Render exercises
    core_html = "\n".join(render_exercise(x) for x in core_items)
    adv_html = "\n".join(render_exercise({**x, "bonus": True}) for x in adv_items)
    exp_html = "\n".join(render_exercise({**x, "bonus": True}) for x in exp_items)

    nav_links = "".join(
        f'<a href="{esc_attr(href)}">{html.escape(txt)}</a>' for href, txt in meta["nav"]
    )
    hero_chips = "".join(
        f'<span class="chip">{html.escape(c)}</span>' for c in meta.get("chips", [])
    )

    part_num = cat_entry.get("partNumber")
    total_parts = cat_entry.get("totalParts")
    cfg = {
        "id": mod_id,
        "title": meta["title"],
        "partNumber": part_num,
        "totalParts": total_parts,
        "isFirstModule": (part_num == 1),
        "isConcludingPart": bool(cat_entry.get("isConcludingPart", False)),
        "concepts": meta.get("concepts", {}),
        "glossary": meta.get("glossary", []),
        "recallBank": practice.get("recallBank", []),
        "flow": meta.get("flow", []),
        "sections": meta.get("sections", []),
        "inviteNeed": {"exp": meta.get("inviteNeed", 2)},
    }

    compiled = tpl
    replacements = {
        "{{TITLE}}": html.escape(meta["title"]),
        "{{STYLES}}": shared["styles"],
        "{{ID}}": esc_attr(mod_id),
        "{{NAV_LINKS}}": nav_links,
        "{{PHASE_BADGE}}": html.escape(meta.get("phaseBadge", "DATA SCIENCE ROADMAP · 2026")),
        "{{HERO_TITLE}}": meta["heroTitle"],
        "{{HERO_SUBTITLE}}": html.escape(meta["heroSubtitle"]),
        "{{HERO_CHIPS}}": hero_chips,
        "{{HERO_CANVAS_ID}}": esc_attr(meta.get("heroCanvasId", "canvas-hero")),
        "{{BODY_HTML}}": body_html,
        "{{PRACTICE_CORE_HTML}}": core_html,
        "{{PRACTICE_ADV_HTML}}": adv_html,
        "{{PRACTICE_EXP_HTML}}": exp_html,
        "{{COMPLETE_TITLE}}": html.escape(meta.get("completeTitle", "Module complete!")),
        "{{COMPLETE_MSG}}": html.escape(meta.get("completeMsg", "Submit your score to record progress and unlock the next module.")),
        "{{CONFIG_JSON}}": json.dumps(cfg, ensure_ascii=False),
        "{{PRELUDES_JSON}}": json.dumps(preludes, ensure_ascii=False),
        "{{BANKS_JSON}}": json.dumps(banks, ensure_ascii=False),
        "{{HOST_BRIDGE_JS}}": shared["host_bridge"],
        "{{ENGINE_3D_JS}}": shared["engine_3d"],
        "{{ENGINE_PYODIDE_JS}}": shared["engine_pyodide"],
        "{{ENGINE_CORE_JS}}": shared["engine_core"],
        "{{ENGINE_BANKS_JS}}": shared["engine_banks"],
        "{{ENGINE_WIDGETS_JS}}": shared["engine_widgets"],
        "{{SCENES_JS}}": scenes_js,
    }
    for k, v in replacements.items():
        compiled = compiled.replace(k, v)

    # QA 4: JS syntax check on scenes.js
    validate_js(mod_id, scenes_js, "scenes.js")

    # QA 5: Hygiene checks
    if "serve_hpv2_" in compiled:
        raise AssertionError(f"[{mod_id}] Found hardcoded serve_hpv2_ localStorage key!")
    if "previewRecall" in compiled or "simInv" in compiled or "Demo only:" in compiled:
        raise AssertionError(f"[{mod_id}] Found leftover demo links!")
    if "Share as Standalone File" in compiled:
        raise AssertionError(f"[{mod_id}] Standalone HTML sharing is forbidden!")
    if "{{" in compiled and "}}" in compiled:
        leftover = re.findall(r"\{\{[A-Z0-9_]+\}\}", compiled)
        if leftover:
            raise AssertionError(f"[{mod_id}] Unreplaced template tokens: {leftover}")

    os.makedirs(OUT_DIR, exist_ok=True)
    out_file = os.path.join(OUT_DIR, meta["fileName"])
    with open(out_file, "w", encoding="utf-8") as f:
        f.write(compiled)
    bank_n = sum(len(b.get("items", [])) for b in banks.values())
    extra = f", bank={bank_n} drills" if bank_n else ""
    print(f"OK  {meta['fileName']} ({len(compiled.encode('utf-8'))/1024:.1f} KB, core={core_sum} pts, code_labs={sum(1 for x in all_items if x['type']=='code')}{extra})")
    return out_file


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--module", help="Build only modules whose path contains this substring")
    args = parser.parse_args()

    shared = {
        "styles": read_text(os.path.join(TPL_DIR, "styles.css")),
        "host_bridge": read_text(os.path.join(TPL_DIR, "engine-host-bridge.js")),
        "engine_3d": read_text(os.path.join(TPL_DIR, "engine-3d.js")),
        "engine_pyodide": read_text(os.path.join(TPL_DIR, "engine-pyodide.js")),
        "engine_core": read_text(os.path.join(TPL_DIR, "engine-core.js")),
        "engine_banks": read_text(os.path.join(TPL_DIR, "engine-banks.js")),
        "engine_widgets": read_text(os.path.join(TPL_DIR, "engine-widgets.js")),
    }
    tpl = read_text(os.path.join(TPL_DIR, "shell.html"))

    cat_path = os.path.join(ROOT, "src", "data", "dataScienceCatalog.json")
    cat_map = {}
    if os.path.exists(cat_path):
        cat_data = json.loads(read_text(cat_path))
        cat_map = {c["id"]: c for c in cat_data.get("courses", [])}

    # Validate shared engine JS first
    for k in ("host_bridge", "engine_3d", "engine_pyodide", "engine_core", "engine_banks", "engine_widgets"):
        validate_js("template", shared[k], f"{k}.js")

    built = 0
    for root, dirs, files in os.walk(MOD_DIR):
        dirs.sort()
        if "meta.json" in files:
            if args.module and args.module not in root:
                continue
            build_module(root, tpl, shared, cat_map)
            built += 1

    if built == 0:
        print("No matching modules found.", file=sys.stderr)
        sys.exit(1)
    print(f"\nBuilt & verified {built} module(s) cleanly.")


if __name__ == "__main__":
    main()
