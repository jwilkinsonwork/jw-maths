import sys, glob
from PIL import Image, ImageDraw
d = sys.argv[1]; pat = sys.argv[2] if len(sys.argv) > 2 else "[0-9]*.png"; per = int(sys.argv[3]) if len(sys.argv) > 3 else 6
fs = sorted(glob.glob(d + pat)); W, H = 720, 450
for n in range(0, len(fs), per):
    out = Image.new("RGB", (W * 2, H * ((per + 1) // 2)), "white"); dr = ImageDraw.Draw(out)
    for i, f in enumerate(fs[n:n + per]):
        im = Image.open(f).convert("RGB"); im = im.resize((W, int(im.height * W / im.width)))
        im = im.crop((0, 0, W, H)); out.paste(im, ((i % 2) * W, (i // 2) * H)); dr.rectangle([(i % 2) * W, (i // 2) * H, (i % 2) * W + 200, (i // 2) * H + 22], fill="black"); dr.text(((i % 2) * W + 4, (i // 2) * H + 4), f.split("/")[-1], fill="yellow")
    out.save(d + f"sheet_{n // per:02d}.png")
print(len(fs))
