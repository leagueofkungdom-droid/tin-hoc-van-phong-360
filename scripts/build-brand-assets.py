"""Deterministic branding assets for static sharing and home screen shortcuts.
Build dependency only; no third-party script or API is used by visitors.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT=Path(__file__).resolve().parents[1]/"assets"
ROOT.mkdir(exist_ok=True)
brand="#1E4E5F"
paper="#FAF9F6"
accent="#B45309"
def icon(size):
    im=Image.new("RGB",(size,size),brand)
    d=ImageDraw.Draw(im)
    def box(x,y,a,b): return tuple(round(n*size/64) for n in (x,y,a,b))
    d.ellipse(box(13,10,39,36),outline="white",width=max(1,round(size*5/64)))
    d.line(box(35,33,48,46),fill="white",width=max(1,round(size*6/64)))
    d.ellipse(box(45,43,51,49),fill="white")
    d.rounded_rectangle(box(12,47,29,51),radius=max(1,round(size/32)),fill="#B8D8D8")
    return im
for size in (192,512):
    icon(size).save(ROOT/f"icon-{size}.png",optimize=True)
im=Image.new("RGB",(1200,630),paper);d=ImageDraw.Draw(im)
d.rectangle((0,0,1200,18),fill=brand)
d.rectangle((0,600,1200,630),fill=brand)
d.rounded_rectangle((80,70,208,198),radius=24,fill=brand)
logo=icon(120);im.paste(logo,(84,74))
fontpath="/usr/share/fonts/truetype/dejavu/"
def font(size,bold=False):
    return ImageFont.truetype(fontpath+("DejaVuSans-Bold.ttf" if bold else "DejaVuSans.ttf"),size)
d.text((242,85),"Tra Cứu 365",font=font(63,True),fill=brand)
d.text((80,264),"Tra cứu nhanh.",font=font(62,True),fill=brand)
d.text((80,346),"Kiến thức dễ hiểu.",font=font(62,True),fill="#1F2937")
d.line((80,453,1120,453),fill="#E4DFD5",width=3)
d.text((80,487),"Đa lĩnh vực  •  Miễn phí  •  Không cần tài khoản",font=font(31),fill=accent)
d.text((80,542),"tracuu365.github.io",font=font(26),fill=brand)
im.save(ROOT/"share.png",optimize=True)
