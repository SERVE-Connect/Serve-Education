import os
import re
import sys
import json
from PIL import Image, ImageDraw, ImageFont

# CI sets MARGDARSHAK_ROOT; otherwise resolve relative to this script's repo root
DEFAULT_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
ROOT = os.environ.get("MARGDARSHAK_ROOT", DEFAULT_ROOT)

BASE_COURSES = [
    {
        "id": "course-agi-101",
        "title": "AGI Architecture & Alignment Lab",
        "category": "MARGDARSHAK INTERACTIVE LAB",
        "difficulty": "Intermediate",
        "minutes": 30,
        "description": "Master core concepts of Artificial General Intelligence, safety guardrails, reinforcement learning with human feedback (RLHF), and interactive knowledge checks with real-time scoreboard.",
        "accent": (168, 85, 247)
    },
    {
        "id": "course-quantum-101",
        "title": "Quantum Qubits & Superposition Explorer",
        "category": "MARGDARSHAK INTERACTIVE LAB",
        "difficulty": "Intermediate",
        "minutes": 25,
        "description": "Interactive quantum state simulator: explore Bloch sphere coordinates, Hadamard gates, quantum entanglement, and test your comprehension.",
        "accent": (14, 165, 233)
    },
    {
        "id": "course-crispr-101",
        "title": "CRISPR Cas9 & Longevity Interventions",
        "category": "MARGDARSHAK INTERACTIVE LAB",
        "difficulty": "Advanced",
        "minutes": 35,
        "description": "Learn modern precision genome editing with CRISPR Cas9, cellular senescence mechanisms, and age-reversal interventions.",
        "accent": (16, 185, 129)
    }
]


def slugify(text):
    text = text.lower()
    text = re.sub(r"[^a-z0-9]+", "-", text)
    return text.strip("-")


def load_courses():
    courses = list(BASE_COURSES)
    catalog_path = os.path.join(ROOT, "src", "data", "dataScienceCatalog.json")
    if os.path.exists(catalog_path):
        with open(catalog_path, "r", encoding="utf-8") as f:
            catalog = json.load(f)
        preface = catalog.get("preface", {})
        all_courses = catalog.get("courses", [])
        total_mins = sum(int(c.get("estimatedMinutes", 45)) for c in all_courses)
        # 1) Master Series OG card (opens Course Index / Preface)
        courses.append({
            "id": catalog.get("seriesId", "series-ds-roadmap-2026"),
            "title": catalog.get("seriesTitle", "Complete Data Science Roadmap (2026)"),
            "category": "INTERACTIVE E-BOOK · 5 LEVELS · 20 PHASES · 57 MODULES",
            "difficulty": "Basic → Expert",
            "minutes": total_mins,
            "description": preface.get("summary", "Interactive 26-week Data Science e-book with Python, SQL, ML, DL, GenAI, MLOps, Cloud, 10 capstones & certificates."),
            "accent": (99, 102, 241),
            "url": f"https://margdarshak.web.app/c/{catalog.get('seriesId', 'series-ds-roadmap-2026')}"
        })
        # 2) One shareable OG card per Track / Level (Basic, Intermediate, Advanced, Pro, Expert)
        by_id = {c["id"]: c for c in all_courses}
        parent_map = {fld["id"]: fld.get("parentId") for fld in catalog.get("folders", [])}
        def track_of(fid):
            cur = fid
            while cur and parent_map.get(cur) not in (None, "ds-roadmap-2026"):
                cur = parent_map.get(cur)
            return cur
        for fld in catalog.get("folders", []):
            if fld.get("level") and fld.get("entryCourseId"):
                t_courses = [c for c in all_courses if track_of(c["folderId"]) == fld["id"]]
                t_mins = sum(int(c.get("estimatedMinutes", 45)) for c in t_courses)
                entry_c = by_id.get(fld["entryCourseId"], {})
                accent = tuple(fld.get("ogAccent", [99, 102, 241]))
                courses.append({
                    "id": fld["id"],
                    "title": f"{fld['level']} Level — {fld['name'].split(': ', 1)[-1]}",
                    "category": f"DATA SCIENCE 2026 · {fld['level'].upper()} LEVEL ({len(t_courses)} MODULES)",
                    "difficulty": fld["level"],
                    "minutes": t_mins,
                    "description": f"Start at {entry_c.get('title', 'Module 1')} and progress sequentially through {len(t_courses)} interactive modules to earn your {fld['level']} Level Certificate.",
                    "accent": accent,
                    "url": f"https://margdarshak.web.app/c/{fld['id']}"
                })
    return courses


def find_font(bold=True, size=24):
    candidates = (
        [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf",
            "C:/Windows/Fonts/segoeuib.ttf",
            "C:/Windows/Fonts/arialbd.ttf",
        ]
        if bold
        else [
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
            "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf",
            "C:/Windows/Fonts/segoeui.ttf",
            "C:/Windows/Fonts/arial.ttf",
        ]
    )
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def create_card(course, output_path, logo_path):
    width, height = 1200, 630
    img = Image.new("RGB", (width, height), color=(11, 15, 25))
    draw = ImageDraw.Draw(img)

    for y in range(height):
        ratio = y / height
        r = int(22 * (1 - ratio) + 11 * ratio)
        g = int(27 * (1 - ratio) + 15 * ratio)
        b = int(55 * (1 - ratio) + 25 * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    accent = course.get("accent", (99, 102, 241))
    card_margin = 36
    draw.rounded_rectangle([card_margin, card_margin, width - card_margin, height - card_margin], radius=28, fill=(17, 24, 39), outline=(45, 55, 75), width=2)

    banner_height = 340
    for y in range(card_margin, card_margin + banner_height):
        r_ratio = (y - card_margin) / banner_height
        br = int(30 * (1 - r_ratio) + 20 * r_ratio)
        bg = int(35 * (1 - r_ratio) + 25 * r_ratio)
        bb = int(75 * (1 - r_ratio) + 40 * r_ratio)
        draw.line([(card_margin + 1, y), (width - card_margin - 1, y)], fill=(br, bg, bb))

    draw.line([(card_margin, card_margin + banner_height), (width - card_margin, card_margin + banner_height)], fill=(45, 55, 75), width=2)

    font_badge = find_font(True, 20)
    font_title = find_font(True, 42)
    font_meta = find_font(True, 22)
    font_body_title = find_font(True, 26)
    font_desc = find_font(False, 21)
    font_footer = find_font(True, 20)

    badge_x = card_margin + 44
    badge_y = card_margin + 40
    badge_text = course.get("category", "MARGDARSHAK INTERACTIVE LAB")
    badge_bbox = font_badge.getbbox(badge_text)
    badge_w = badge_bbox[2] - badge_bbox[0] + 32
    badge_h = badge_bbox[3] - badge_bbox[1] + 18

    draw.rounded_rectangle([badge_x, badge_y, badge_x + badge_w, badge_y + badge_h], radius=10, fill=(49, 46, 129), outline=accent, width=2)
    draw.text((badge_x + 16, badge_y + 8), badge_text, font=font_badge, fill=(199, 210, 254))

    title_y = badge_y + badge_h + 24
    title_text = course["title"]
    if len(title_text) > 30:
        words = title_text.split()
        mid = max(1, len(words) // 2)
        line1 = " ".join(words[:mid])
        line2 = " ".join(words[mid:])
        draw.text((badge_x, title_y), line1, font=font_title, fill=(255, 255, 255))
        draw.text((badge_x, title_y + 52), line2, font=font_title, fill=(255, 255, 255))
        meta_y = title_y + 118
    else:
        draw.text((badge_x, title_y), title_text, font=font_title, fill=(255, 255, 255))
        meta_y = title_y + 66

    if course["id"].startswith("series-"):
        hrs = max(1, round(course["minutes"] / 60))
        meta_text = f"~{hrs} Hrs  |  {course['difficulty']}  |  Interactive E-Book"
    elif course["id"].startswith("ds-track-"):
        hrs = max(1, round(course["minutes"] / 60))
        meta_text = f"~{hrs} Hrs  |  {course['difficulty']} Level  |  Track Certificate"
    else:
        meta_text = f"{course['minutes']} Mins  |  {course['difficulty']} Level  |  Interactive 3D Lab"
    draw.text((badge_x, meta_y), meta_text, font=font_meta, fill=(165, 180, 252))

    if os.path.exists(logo_path):
        logo = Image.open(logo_path).convert("RGBA").resize((140, 140), Image.Resampling.LANCZOS)
        logo_box_x = width - card_margin - 44 - 164
        logo_box_y = card_margin + 60
        draw.rounded_rectangle([logo_box_x, logo_box_y, logo_box_x + 164, logo_box_y + 164], radius=24, fill=(255, 255, 255, 20), outline=(255, 255, 255, 60), width=2)
        img.paste(logo, (logo_box_x + 12, logo_box_y + 12), logo)

    bot_y = card_margin + banner_height + 28
    draw.text((badge_x, bot_y), course["title"], font=font_body_title, fill=(241, 245, 249))

    desc_words = course["description"].split()
    lines, curr = [], []
    for w in desc_words:
        curr.append(w)
        if len(" ".join(curr)) > 82:
            curr.pop()
            lines.append(" ".join(curr))
            curr = [w]
    if curr:
        lines.append(" ".join(curr))

    line_y = bot_y + 42
    for line in lines[:2]:
        draw.text((badge_x, line_y), line, font=font_desc, fill=(148, 163, 184))
        line_y += 30

    draw.text((badge_x, height - card_margin - 36), "margdarshak.web.app  |  SERVE Education Career Guidance", font=font_footer, fill=(129, 140, 248))

    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    img.save(output_path, "JPEG", quality=88, optimize=True)
    print(f"Generated {output_path} ({os.path.getsize(output_path) / 1024:.1f} KB)")


def generate_html_landing(course, output_dirs):
    import html
    title = html.escape(f"{course['title']} | Margdarshak", quote=True)
    og_label = "Interactive E-Book" if course["id"].startswith("series-") else "Level Track" if course["id"].startswith("ds-track-") else "Interactive Lab"
    og_title = html.escape(f"{course['title']} - Margdarshak {og_label}", quote=True)
    desc = html.escape(course["description"], quote=True)
    img_url = f"https://margdarshak.web.app/og-cards/{course['id']}.jpg"
    page_url = html.escape(course.get("url", f"https://margdarshak.web.app/c/{course['id']}"), quote=True)

    base_html_path = os.path.join(ROOT, "dist", "index.html")
    if not os.path.exists(base_html_path):
        base_html_path = os.path.join(ROOT, "index.html")

    with open(base_html_path, "r", encoding="utf-8") as f:
        content = f.read()

    content = re.sub(r'<title>.*?</title>', lambda _: f'<title>{title}</title>', content)
    content = re.sub(r'<meta name="description" content=".*?" />', lambda _: f'<meta name="description" content="{desc}" />', content)
    content = re.sub(r'<meta property="og:title" content=".*?" />', lambda _: f'<meta property="og:title" content="{og_title}" />', content)
    content = re.sub(r'<meta property="og:description" content=".*?" />', lambda _: f'<meta property="og:description" content="{desc}" />', content)
    content = re.sub(r'<meta property="og:image" content=".*?" />', lambda _: f'<meta property="og:image" content="{img_url}" />', content)
    content = re.sub(r'<meta property="og:image:secure_url" content=".*?" />', lambda _: f'<meta property="og:image:secure_url" content="{img_url}" />', content)
    content = re.sub(r'<meta property="og:url" content=".*?" />', lambda _: f'<meta property="og:url" content="{page_url}" />', content)
    content = re.sub(r'<meta name="twitter:title" content=".*?" />', lambda _: f'<meta name="twitter:title" content="{og_title}" />', content)
    content = re.sub(r'<meta name="twitter:description" content=".*?" />', lambda _: f'<meta name="twitter:description" content="{desc}" />', content)
    content = re.sub(r'<meta name="twitter:image" content=".*?" />', lambda _: f'<meta name="twitter:image" content="{img_url}" />', content)

    for out_dir in output_dirs:
        course_dir = os.path.join(out_dir, course["id"])
        os.makedirs(course_dir, exist_ok=True)
        with open(os.path.join(course_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(content)
        with open(os.path.join(out_dir, f"{course['id']}.html"), "w", encoding="utf-8") as f:
            f.write(content)
    print(f"Generated landing for {course['id']}")


if __name__ == "__main__":
    logo = os.path.join(ROOT, "public", "logo.png")
    out_dir = os.path.join(ROOT, "public", "og-cards")
    pages_only = "--pages-only" in sys.argv
    c_dirs = [os.path.join(ROOT, "dist", "c")] if pages_only else [os.path.join(ROOT, "public", "c"), os.path.join(ROOT, "dist", "c")]

    general_course = {
        "id": "general",
        "title": "Margdarshak: Interactive Learning & Roadmaps",
        "category": "SERVE EDUCATION PLATFORM",
        "difficulty": "All Levels",
        "minutes": 30,
        "description": "Explore hands-on interactive courses in Data Science, AI, Machine Learning, Quantum Computing, and Robotics with verifiable scoreboards and certificates.",
        "accent": (99, 102, 241)
    }

    if not pages_only:
        create_card(general_course, os.path.join(out_dir, "general.jpg"), logo)
        create_card(general_course, os.path.join(ROOT, "public", "og-preview.jpg"), logo)

    for c in load_courses():
        if not pages_only:
            create_card(c, os.path.join(out_dir, f"{c['id']}.jpg"), logo)
        generate_html_landing(c, c_dirs)
