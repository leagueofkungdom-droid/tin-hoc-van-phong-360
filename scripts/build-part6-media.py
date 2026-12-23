#!/usr/bin/env python3
"""Deterministic educational assets authored with AI. No image/video model calls."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import cairosvg,subprocess,json,hashlib,tempfile
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/"ai-giao-trinh/mau"
for n in ("part6-anh-goc","part6-anh-sua","part6-infographic"):
    cairosvg.svg2png(url=str(OUT/(n+".svg")),write_to=str(OUT/(n+".png")))
scenes=json.loads((OUT/"part6-storyboard.json").read_text(encoding="utf-8"))
font="/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
bold="/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
def F(n,b=False):return ImageFont.truetype(bold if b else font,n)
def run(args):subprocess.run(args,check=True)
with tempfile.TemporaryDirectory() as td:
    td=Path(td); videos=[]
    for i,s in enumerate(scenes):
        im=Image.new("RGB",(1280,720),"#F5F8F8");d=ImageDraw.Draw(im)
        d.rounded_rectangle((54,48,1226,672),radius=30,fill="#FFFFFF")
        d.text((92,78),"TRA CỨU 365  /  MẪU HỌC TẬP",font=F(23,True),fill="#147D78")
        d.text((92,166),s["title"],font=F(60,True),fill="#163B4B")
        for j,line in enumerate(s["lines"]):d.text((94,302+j*68),line,font=F(37),fill="#163B4B")
        if "ratio" in s:
            d.rounded_rectangle((94,485,1186,520),radius=17,fill="#DCE6E8")
            d.rounded_rectangle((94,485,94+round(1092*s["ratio"]),520),radius=17,fill="#147D78")
        d.text((94,608),"Nguồn: S1/S2 Phần IV • Minh họa, không phải sự kiện thật",font=F(20),fill="#526A75")
        d.text((1150,608),f"{i+1}/4",font=F(20),fill="#526A75")
        frame=td/f"{i}.png";im.save(frame)
        if i==0:im.save(OUT/"part6-video-poster.png")
        v=td/f"{i}.mp4"
        run(["ffmpeg","-hide_banner","-loglevel","error","-y","-loop","1","-i",str(frame),"-t",str(s["seconds"]),"-r","25","-c:v","libx264","-pix_fmt","yuv420p","-preset","fast",str(v)])
        videos.append(v)
    concat=td/"concat.txt";concat.write_text("".join("file '"+str(v)+"'\n" for v in videos))
    run(["ffmpeg","-hide_banner","-loglevel","error","-y","-f","concat","-safe","0","-i",str(concat),"-c","copy","-movflags","+faststart",str(OUT/"part6-video.mp4")])
video=json.loads(subprocess.check_output(["ffprobe","-v","error","-show_streams","-show_format","-of","json",str(OUT/"part6-video.mp4")]))
streams=video["streams"]; assert len(streams)==1 and streams[0]["codec_name"]=="h264" and streams[0]["width"]==1280 and streams[0]["height"]==720
duration=float(video["format"]["duration"]);assert abs(duration-24)<.1
run(["ffmpeg","-hide_banner","-loglevel","error","-i",str(OUT/"part6-video.mp4"),"-f","null","-"])
names=["part6-anh-goc.png","part6-anh-sua.png","part6-infographic.png","part6-video-poster.png","part6-video.mp4"]
for n in names[:-1]:
    with Image.open(OUT/n) as im:im.verify()
manifest={"method":"AI-authored SVG and Python executed; rasterization and silent video assembly, not a generative image/video model trial.","video":{"duration_seconds":duration,"width":1280,"height":720,"codec":"h264","audio":False,"decoded_without_error":True},"files":[{"name":n,"bytes":(OUT/n).stat().st_size,"sha256":hashlib.sha256((OUT/n).read_bytes()).hexdigest()} for n in names]}
(ROOT/"docs/ai-part6-media-run.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
print("PART6_MEDIA "+json.dumps(manifest,ensure_ascii=False))
