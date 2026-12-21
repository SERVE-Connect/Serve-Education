import os
import sys
import json
from PIL import Image, ImageDraw, ImageFont

# CI sets MARGDARSHAK_ROOT; the default is the original Windows folder
ROOT = os.environ.get("MARGDARSHAK_ROOT", "c:/Users/Hp/antigravity/Margdarshak")

COURSES = [
    {
        "id": "course-ml-detective",
        "title": "Pune Realty Detective",
        "category": "MARGDARSHAK INTERACTIVE LAB",
        "difficulty": "Beginner",
        "minutes": 40,
        "description": "Gamified ML discovery lab: click-to-drop scatter plot regression wobbler, Tug-of-War MSE loss minimizer, Data Clinic bad-data swatting game, Baner homebuyer detective case, and verified SERVE certificate.",
        "accent": (245, 158, 11) # Amber
    },
    {
        "id": "course-house-price-pred",
        "title": "House Price Prediction App",
        "category": "MARGDARSHAK INTERACTIVE LAB",
        "difficulty": "Beginner",
        "minutes": 45,
        "description": "SERVE Tutorial (AI Project #1): Predict real estate prices with Python, Pandas, Scikit-learn, interactive regression visualizer, in-browser Pyodide playground, and practice zone with verified scoreboard.",
        "accent": (99, 102, 241) # Indigo
    },
    {
        "id": "course-agi-101",
        "title": "AGI Architecture & Alignment Lab",
        "category": "MARGDARSHAK INTERACTIVE LAB",
        "difficulty": "Intermediate",
        "minutes": 30,
        "description": "Master core concepts of Artificial General Intelligence, safety guardrails, reinforcement learning with human feedback (RLHF), and interactive knowledge checks with real-time scoreboard.",
        "accent": (168, 85, 247) # Purple
    },
    {
        "id": "course-quantum-101",
        "title": "Quantum Qubits & Superposition Explorer",
        "category": "MARGDARSHAK INTERACTIVE LAB",
        "difficulty": "Intermediate",
        "minutes": 25,
        "description": "Interactive quantum state simulator: explore Bloch sphere coordinates, Hadamard gates, quantum entanglement, and test your comprehension.",
        "accent": (14, 165, 233) # Sky Blue
    },
    {
        "id": "course-crispr-101",
        "title": "CRISPR Cas9 & Longevity Interventions",
        "category": "MARGDARSHAK INTERACTIVE LAB",
        "difficulty": "Advanced",
        "minutes": 35,
        "description": "Learn modern precision genome editing with CRISPR Cas9, cellular senescence mechanisms, and age-reversal interventions.",
        "accent": (16, 185, 129) # Emerald
    }
]

def create_card(course, output_path, logo_path):
    width, height = 1200, 630
    
    # Base dark gradient image
    img = Image.new("RGB", (width, height), color=(11, 15, 25))
    draw = ImageDraw.Draw(img)

    # Gradient background simulation
    for y in range(height):
        ratio = y / height
        # Blend from dark indigo (22, 27, 46) to deep slate (11, 15, 25)
        r = int(22 * (1 - ratio) + 11 * ratio)
        g = int(27 * (1 - ratio) + 15 * ratio)
        b = int(55 * (1 - ratio) + 25 * ratio)
        draw.line([(0, y), (width, y)], fill=(r, g, b))

    # Glow in top-right
    accent = course.get("accent", (99, 102, 241))
    
    # Outer card border with rounded rectangle
    card_margin = 36
    card_box = [card_margin, card_margin, width - card_margin, height - card_margin]
    draw.rounded_rectangle(card_box, radius=28, fill=(17, 24, 39), outline=(45, 55, 75), width=2)

    # Top banner area inside the card
    banner_height = 340
    banner_box = [card_margin, card_margin, width - card_margin, card_margin + banner_height]
    # Gradient for top banner
    for y in range(card_margin, card_margin + banner_height):
        r_ratio = (y - card_margin) / banner_height
        br = int(30 * (1 - r_ratio) + 20 * r_ratio)
        bg = int(35 * (1 - r_ratio) + 25 * r_ratio)
        bb = int(75 * (1 - r_ratio) + 40 * r_ratio)
        draw.line([(card_margin + 1, y), (width - card_margin - 1, y)], fill=(br, bg, bb))

    # Divider line between banner and bottom info
    draw.line(
        [(card_margin, card_margin + banner_height), (width - card_margin, card_margin + banner_height)],
        fill=(45, 55, 75),
        width=2
    )

    # Load Windows fonts
    font_dir = "C:/Windows/Fonts"
    font_bold = os.path.join(font_dir, "segoeuib.ttf")
    font_regular = os.path.join(font_dir, "segoeui.ttf")
    if not os.path.exists(font_bold):
        font_bold = os.path.join(font_dir, "arialbd.ttf")
        font_regular = os.path.join(font_dir, "arial.ttf")

    font_badge = ImageFont.truetype(font_bold, 20)
    font_title = ImageFont.truetype(font_bold, 44)
    font_meta = ImageFont.truetype(font_bold, 24)
    font_body_title = ImageFont.truetype(font_bold, 28)
    font_desc = ImageFont.truetype(font_regular, 22)
    font_footer = ImageFont.truetype(font_bold, 20)

    # Draw Category Tag Badge
    badge_x = card_margin + 44
    badge_y = card_margin + 40
    badge_text = course.get("category", "MARGDARSHAK INTERACTIVE LAB")
    badge_bbox = font_badge.getbbox(badge_text)
    badge_w = badge_bbox[2] - badge_bbox[0] + 32
    badge_h = badge_bbox[3] - badge_bbox[1] + 18
    
    draw.rounded_rectangle(
        [badge_x, badge_y, badge_x + badge_w, badge_y + badge_h],
        radius=10,
        fill=(49, 46, 129),
        outline=accent,
        width=2
    )
    draw.text((badge_x + 16, badge_y + 8), badge_text, font=font_badge, fill=(199, 210, 254))

    # Draw Big Course Title in Banner
    title_y = badge_y + badge_h + 24
    title_text = course["title"]
    # Wrap title if long
    if len(title_text) > 36:
        words = title_text.split()
        line1 = " ".join(words[:4])
        line2 = " ".join(words[4:])
        draw.text((badge_x, title_y), line1, font=font_title, fill=(255, 255, 255))
        draw.text((badge_x, title_y + 54), line2, font=font_title, fill=(255, 255, 255))
        meta_y = title_y + 120
    else:
        draw.text((badge_x, title_y), title_text, font=font_title, fill=(255, 255, 255))
        meta_y = title_y + 68

    # Metadata pills
    meta_text = f"⏱️  {course['minutes']} Mins   •   {course['difficulty']} Level   •   Interactive Sandbox"
    draw.text((badge_x, meta_y), meta_text, font=font_meta, fill=(165, 180, 252))

    # Logo on right side of top banner
    if os.path.exists(logo_path):
        logo = Image.open(logo_path).convert("RGBA")
        logo_size = 140
        logo = logo.resize((logo_size, logo_size), Image.Resampling.LANCZOS)
        
        logo_box_x = width - card_margin - 44 - logo_size - 24
        logo_box_y = card_margin + 60
        # Glassmorphic rounded box behind logo
        draw.rounded_rectangle(
            [logo_box_x, logo_box_y, logo_box_x + logo_size + 24, logo_box_y + logo_size + 24],
            radius=24,
            fill=(255, 255, 255, 20),
            outline=(255, 255, 255, 60),
            width=2
        )
        img.paste(logo, (logo_box_x + 12, logo_box_y + 12), logo)

    # Bottom Area: Course Description & Branding
    bot_y = card_margin + banner_height + 28
    
    # Subhead
    draw.text((badge_x, bot_y), course["title"], font=font_body_title, fill=(241, 245, 249))

    # Description (wrap nicely across lines)
    desc = course["description"]
    desc_words = desc.split()
    lines = []
    curr = []
    for w in desc_words:
        curr.append(w)
        test_str = " ".join(curr)
        if len(test_str) > 85:
            curr.pop()
            lines.append(" ".join(curr))
            curr = [w]
    if curr:
        lines.append(" ".join(curr))

    line_y = bot_y + 44
    for line in lines[:2]: # Max 2 lines
        draw.text((badge_x, line_y), line, font=font_desc, fill=(148, 163, 184))
        line_y += 32

    # Bottom Footer Domain URL
    footer_text = "🌐  margdarshak.web.app   •   SERVE Education Career Guidance"
    draw.text((badge_x, height - card_margin - 36), footer_text, font=font_footer, fill=(129, 140, 248))

    # Save as high-quality, lightweight JPEG
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    img.save(output_path, "JPEG", quality=88, optimize=True)
    size_kb = os.path.getsize(output_path) / 1024
    print(f"Generated {output_path} ({size_kb:.1f} KB)")

def generate_html_landing(course, output_dirs):
    title = f"{course['title']} | Margdarshak"
    og_title = f"{course['title']} - Margdarshak Interactive Lab"
    desc = course["description"]
    img_url = f"https://margdarshak.web.app/og-cards/{course['id']}.jpg"
    page_url = f"https://margdarshak.web.app/c/{course['id']}"

    # Prefer dist/index.html if available (for production build assets), otherwise index.html
    base_html_path = ROOT + "/dist/index.html"
    if not os.path.exists(base_html_path):
        base_html_path = ROOT + "/index.html"
    
    with open(base_html_path, "r", encoding="utf-8") as f:
        content = f.read()

    import re
    content = re.sub(r'<title>.*?</title>', f'<title>{title}</title>', content)
    content = re.sub(r'<meta name="description" content=".*?" />', f'<meta name="description" content="{desc}" />', content)
    content = re.sub(r'<meta property="og:title" content=".*?" />', f'<meta property="og:title" content="{og_title}" />', content)
    content = re.sub(r'<meta property="og:description" content=".*?" />', f'<meta property="og:description" content="{desc}" />', content)
    content = re.sub(r'<meta property="og:image" content=".*?" />', f'<meta property="og:image" content="{img_url}" />', content)
    content = re.sub(r'<meta property="og:image:secure_url" content=".*?" />', f'<meta property="og:image:secure_url" content="{img_url}" />', content)
    content = re.sub(r'<meta property="og:url" content=".*?" />', f'<meta property="og:url" content="{page_url}" />', content)
    content = re.sub(r'<meta name="twitter:title" content=".*?" />', f'<meta name="twitter:title" content="{og_title}" />', content)
    content = re.sub(r'<meta name="twitter:description" content=".*?" />', f'<meta name="twitter:description" content="{desc}" />', content)
    content = re.sub(r'<meta name="twitter:image" content=".*?" />', f'<meta name="twitter:image" content="{img_url}" />', content)

    for out_dir in output_dirs:
        course_dir = os.path.join(out_dir, course["id"])
        os.makedirs(course_dir, exist_ok=True)
        with open(os.path.join(course_dir, "index.html"), "w", encoding="utf-8") as f:
            f.write(content)
        with open(os.path.join(out_dir, f"{course['id']}.html"), "w", encoding="utf-8") as f:
            f.write(content)
    print(f"Generated instant-loading SPA landing for {course['id']}")

if __name__ == "__main__":
    logo = ROOT + "/public/logo.png"
    out_dir = ROOT + "/public/og-cards"
    c_dirs = [
        ROOT + "/public/c",
        ROOT + "/dist/c"
    ]
    # --pages-only (CI): rebuild only dist/c after a build; the cards are already committed
    pages_only = "--pages-only" in sys.argv
    if pages_only:
        c_dirs = [ROOT + "/dist/c"]
    
    general_course = {
        "id": "general",
        "title": "Margdarshak: Interactive Learning & Roadmaps",
        "category": "SERVE EDUCATION PLATFORM",
        "difficulty": "All Levels",
        "minutes": 30,
        "description": "Explore hands-on interactive courses in AI, Machine Learning, Quantum Computing, and Robotics with verifiable scoreboards and certificates.",
        "accent": (99, 102, 241)
    }
    
    if not pages_only:
        create_card(general_course, os.path.join(out_dir, "general.jpg"), logo)
        create_card(general_course, ROOT + "/public/og-preview.jpg", logo)

    for c in COURSES:
        out_file = os.path.join(out_dir, f"{c['id']}.jpg")
        if not pages_only:
            create_card(c, out_file, logo)
        generate_html_landing(c, c_dirs)

