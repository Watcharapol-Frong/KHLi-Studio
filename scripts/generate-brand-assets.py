#!/usr/bin/env python3
"""Regenerate KHLi favicon, touch icon, and the default Open Graph image.

Requires Pillow (`pip install pillow`) and the Noto Sans Thai + Inter fonts
shipped with the dev environment. The site build does not run this script;
commit the files it writes under public/.
"""

from __future__ import annotations

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"

SODIUM = (0x8A, 0xB4, 0xFF, 255)
INK = (0x0A, 0x0A, 0x0A, 255)
PAPER = (0xFF, 0xFF, 0xFF, 255)
BLUE = (0x1A, 0x4E, 0xC4, 255)
PINK = (0xD8, 0x73, 0xB3, 255)
GREEN = (0x2B, 0xA6, 0x76, 255)
LAVENDER = (0xA9, 0x8B, 0xF7, 255)
STRIPE = (BLUE, PINK, GREEN, LAVENDER)

# KHLi 7×9 bitmap, matching src/lib/data/glyphs.ts (lowercase i).
GLYPHS = {
    "K": [
        "#.....#",
        "#....#.",
        "#...#..",
        "#..#...",
        "###....",
        "#..#...",
        "#...#..",
        "#....#.",
        "#.....#",
    ],
    "H": [
        "#.....#",
        "#.....#",
        "#.....#",
        "#.....#",
        "#######",
        "#.....#",
        "#.....#",
        "#.....#",
        "#.....#",
    ],
    "L": [
        "#......",
        "#......",
        "#......",
        "#......",
        "#......",
        "#......",
        "#......",
        "#......",
        "#######",
    ],
    "i": [
        "#",
        ".",
        ".",
        "#",
        "#",
        "#",
        "#",
        "#",
        "#",
    ],
}

WORD = "KHLi"
THAI_FONT = "/usr/share/fonts/truetype/noto/NotoSansThai-Bold.ttf"
THAI_FONT_REG = "/usr/share/fonts/truetype/noto/NotoSansThai-Regular.ttf"
LATIN_FONT = "/usr/share/fonts/truetype/macos/Inter-SemiBold.ttf"
LATIN_FONT_REG = "/usr/share/fonts/truetype/macos/Inter-Regular.ttf"


def word_width(cell: int) -> int:
    widths = [len(GLYPHS[ch][0]) for ch in WORD]
    gaps = len(widths) - 1
    return (sum(widths) + gaps) * cell


def blit_glyph(
    img: Image.Image,
    glyph: list[str],
    origin: tuple[int, int],
    cell_w: int,
    cell_h: int,
    color: tuple[int, int, int, int],
) -> None:
    px = img.load()
    x0, y0 = origin
    for row, line in enumerate(glyph):
        for col, bit in enumerate(line):
            if bit != "#":
                continue
            x1 = x0 + col * cell_w
            y1 = y0 + row * cell_h
            for y in range(y1, y1 + cell_h):
                for x in range(x1, x1 + cell_w):
                    px[x, y] = color


def blit_word(img: Image.Image, origin: tuple[int, int], cell_w: int, cell_h: int, color: tuple[int, int, int, int]) -> None:
    px = img.load()
    x0, y0 = origin
    cursor = 0
    for index, ch in enumerate(WORD):
        glyph = GLYPHS[ch]
        for row, line in enumerate(glyph):
            for col, bit in enumerate(line):
                if bit != "#":
                    continue
                x1 = x0 + (cursor + col) * cell_w
                y1 = y0 + row * cell_h
                for y in range(y1, y1 + cell_h):
                    for x in range(x1, x1 + cell_w):
                        px[x, y] = color
        cursor += len(glyph[0]) + (1 if index < len(WORD) - 1 else 0)


def paint_stripe(img: Image.Image, y: int, height: int, x0: int = 0, width: int | None = None) -> None:
    draw = ImageDraw.Draw(img)
    span = img.width if width is None else width
    slice_w = span / len(STRIPE)
    for index, color in enumerate(STRIPE):
        left = round(x0 + index * slice_w)
        right = round(x0 + (index + 1) * slice_w)
        draw.rectangle((left, y, right - 1, y + height - 1), fill=color)


def favicon_master() -> Image.Image:
    img = Image.new("RGBA", (32, 32), SODIUM)
    # K is 7×9. At 2px cells that is 14×18, centered above a 2px stripe.
    blit_glyph(img, GLYPHS["K"], (9, 6), 2, 2, INK)
    paint_stripe(img, 30, 2)
    return img


def apple_icon() -> Image.Image:
    img = Image.new("RGBA", (180, 180), SODIUM)
    # 16px cells: 112×144, centered above a 12px stripe.
    blit_glyph(img, GLYPHS["K"], (34, 12), 16, 16, INK)
    paint_stripe(img, 168, 12)
    return img


def scale_nearest(img: Image.Image, factor: int) -> Image.Image:
    return img.resize((img.width * factor, img.height * factor), Image.Resampling.NEAREST)


def hex_rgb(color: tuple[int, int, int, int]) -> str:
    return f"#{color[0]:02X}{color[1]:02X}{color[2]:02X}"


def svg_favicon(master: Image.Image) -> str:
    px = master.load()
    rects: list[str] = []
    seen: set[tuple[int, int, int, int]] = set()
    # Merge horizontal runs so the file stays small and still crisp.
    for y in range(master.height):
        x = 0
        while x < master.width:
            color = px[x, y]
            if color[3] == 0:
                x += 1
                continue
            end = x + 1
            while end < master.width and px[end, y] == color:
                end += 1
            # Skip the full-bleed background; it is one rect below.
            if color != SODIUM:
                key = (x, y, end - x, color[0] << 16 | color[1] << 8 | color[2])
                if key not in seen:
                    seen.add(key)
                    rects.append(
                        f'<rect x="{x}" y="{y}" width="{end - x}" height="1" fill="{hex_rgb(color)}"/>'
                    )
            x = end
    body = "\n  ".join(rects)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" shape-rendering="crispEdges">\n'
        f'  <rect width="32" height="32" fill="{hex_rgb(SODIUM)}"/>\n'
        f"  {body}\n"
        "</svg>\n"
    )


def load_font(path: str, size: int) -> ImageFont.FreeTypeFont:
    file = Path(path)
    if not file.exists():
        raise SystemExit(f"Missing font: {file}")
    return ImageFont.truetype(str(file), size)


def og_image() -> Image.Image:
    width, height = 1200, 630
    img = Image.new("RGBA", (width, height), SODIUM)
    draw = ImageDraw.Draw(img)

    margin = 84
    cell_w, cell_h = 26, 20
    word_w = word_width(cell_w)
    word_h = 9 * cell_h
    word_y = 92
    blit_word(img, (margin, word_y), cell_w, cell_h, INK)
    paint_stripe(img, word_y + word_h + 22, 12, margin, word_w)

    thai = load_font(THAI_FONT, 54)
    latin = load_font(LATIN_FONT, 28)
    latin_reg = load_font(LATIN_FONT_REG, 22)
    thai_reg = load_font(THAI_FONT_REG, 22)

    slogan_y = word_y + word_h + 64
    draw.text((margin, slogan_y), "เรื่องใกล้ตัว คลี่ด้วยข้อมูล", font=thai, fill=INK)
    draw.text((margin, slogan_y + 78), "Data storytelling & visual journalism", font=latin, fill=INK)

    footer_y = 548
    draw.text((margin, footer_y), "khli.studio", font=latin_reg, fill=INK)
    right = "Bangkok"
    right_w = draw.textlength(right, font=latin_reg)
    draw.text((width - margin - right_w, footer_y), right, font=latin_reg, fill=INK)

    # Quiet Thai credit under the English line, kept off the stripe.
    draw.text((margin, slogan_y + 122), "สื่อเล่าเรื่องด้วยข้อมูลจากกรุงเทพฯ", font=thai_reg, fill=INK)

    paint_stripe(img, height - 16, 16)
    return img


def main() -> None:
    PUBLIC.mkdir(parents=True, exist_ok=True)
    (PUBLIC / "og").mkdir(parents=True, exist_ok=True)

    master = favicon_master()
    master.save(PUBLIC / "favicon-32x32.png")
    scale_nearest(master, 6).save(PUBLIC / "icon-192.png")
    scale_nearest(master, 16).save(PUBLIC / "icon-512.png")
    # 16px is an exact half of the 32px grid, so the bitmap stays on pixel edges.
    icon16 = master.resize((16, 16), Image.Resampling.NEAREST)
    icon16.save(PUBLIC / "favicon.ico", format="ICO", sizes=[(16, 16)])
    master.save(PUBLIC / "favicon.ico", format="ICO", append_images=[icon16])

    apple_icon().save(PUBLIC / "apple-touch-icon.png")
    (PUBLIC / "favicon.svg").write_text(svg_favicon(master), encoding="utf-8")
    og_image().convert("RGB").save(PUBLIC / "og" / "og-default.png", format="PNG", optimize=True)
    print("wrote favicon, touch icon, and og/og-default.png")


if __name__ == "__main__":
    main()
