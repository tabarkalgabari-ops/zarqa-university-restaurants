"""Generate light/dark variants of the sponsor logos (run once)."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent / "assets" / "logos"


def crop(img):
    bbox = img.getchannel("A").point(lambda a: 255 if a > 10 else 0).getbbox()
    return img.crop(bbox) if bbox else img


def recolor(img, fn):
    px = img.load()
    for y in range(img.height):
        for x in range(img.width):
            px[x, y] = fn(*px[x, y])
    return img


# ---- Link Up: white wordmark on transparent background -------------------
lu = Image.open(root / "linkup_raw.png").convert("RGBA")
print("linkup corner", lu.getpixel((0, 0)))


def lu_bg(r, g, b, a):  # drop any opaque white/near-white background
    return (r, g, b, a)


lu = crop(lu)
lu.save(root / "linkup_dark.png")  # white text -> for dark mode


def lu_to_light(r, g, b, a):
    if a > 0 and r > 200 and g > 200 and b > 200:  # whitish -> charcoal
        return (32, 33, 36, a)
    return (r, g, b, a)


recolor(lu.copy(), lu_to_light).save(root / "linkup_light.png")

# ---- GDG: black text on white background ---------------------------------
gd = Image.open(root / "gdg_raw.png").convert("RGBA")
print("gdg corner", gd.getpixel((0, 0)))


def gd_alpha(r, g, b, a):
    # luminance-based transparency for white bg (keeps antialiasing smooth)
    m = min(r, g, b)
    if m > 245:
        return (r, g, b, 0)
    return (r, g, b, a)


gd = crop(recolor(gd, gd_alpha))
gd.save(root / "gdg_light.png")


def gd_to_dark(r, g, b, a):
    if a == 0:
        return (r, g, b, a)
    sat = max(r, g, b) - min(r, g, b)
    if sat < 40 and max(r, g, b) < 140:  # black/dark gray strokes & text -> white
        return (240, 242, 245, a)
    if r < 40 and g < 90 and b > 120 and b < 200:  # deep navy subtitle -> lighter blue
        return (138, 180, 248, a)
    return (r, g, b, a)


recolor(gd.copy(), gd_to_dark).save(root / "gdg_dark.png")
print("done", lu.size, gd.size)
