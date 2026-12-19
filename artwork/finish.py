import sys, oidn, numpy as np
from PIL import Image, ImageEnhance
from scipy.ndimage import gaussian_filter

dev = oidn.NewDevice()
oidn.CommitDevice(dev)
for name in sys.argv[1:]:
    if name == "agua":
        rng = np.random.default_rng(11)
        n = 1024

        def cloud(a, b):
            x = gaussian_filter(rng.normal(size=(n, n)), (a, b), mode="wrap")
            return x / np.std(x)

        x = cloud(15, 22) * 0.28 + cloud(4, 9) * 0.24 + cloud(44, 50) * 0.55
        r = cloud(0.84, 2.7) * 0.62 + cloud(1.68, 5.38) * 0.39
        c = (
            np.array([144, 204, 233])
            + (x + 0.43 * r)[:, :, None] * np.array([12, 7, 5])
            + np.maximum(0, r - 1.12)[:, :, None] * 38
        )
        Image.fromarray(np.clip(c, 0, 255).astype("uint8")).save("public/mapa/agua.webp", quality=86)
        continue
    im = Image.open("/tmp/" + name + ".png").convert("RGBA")
    w, h = im.size
    a = im.getchannel("A")
    bg = Image.new("RGB", (w, h), "#d2e6eb")
    bg.paste(im, mask=a)
    x = np.array(bg).astype("f") / 255
    out = np.empty_like(x)
    f = oidn.NewFilter(dev, "RT")
    for k, data in [("color", x), ("output", out)]:
        oidn.SetSharedFilterImage(f, k, data, oidn.FORMAT_FLOAT3, w, h)
    oidn.CommitFilter(f)
    oidn.ExecuteFilter(f)
    oidn.ReleaseFilter(f)
    out = np.clip((out * 0.94 + x * 0.06) * 255, 0, 255).astype("uint8")
    img = Image.fromarray(out)
    img = ImageEnhance.Color(img).enhance(1.11)
    img = ImageEnhance.Contrast(img).enhance(1.045)
    img.putalpha(a)
    img.save(
        ("public/" if name in ["terra", "mar"] else "public/mapa/") + name + ".webp",
        quality=91,
        method=5,
    )
    print(name, w, h, flush=True)
    del x, out, bg, img, im
oidn.ReleaseDevice(dev)
