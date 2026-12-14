# Draw the Wakppu app icon (a jelly Mallang inside a milky wax shell with a crack) and write
# web icons, Android launcher icons, and splash images.
import cairocffi as cairo, math, os, glob
from PIL import Image
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def draw(S, bg=True, scale=1.0):
    surf=cairo.ImageSurface(cairo.FORMAT_ARGB32,S,S); c=cairo.Context(surf)
    if bg:
        g=cairo.LinearGradient(0,0,0,S); g.add_color_stop_rgb(0,1.0,0.96,0.88); g.add_color_stop_rgb(1,0.98,0.86,0.70); c.set_source(g); c.paint()
    cx,cy,R=S/2,S*0.53,S*0.36*scale
    # 그림자
    c.save(); c.translate(cx,cy+R*0.98); c.scale(1,0.22); c.arc(0,0,R*0.8,0,2*math.pi); c.restore(); c.set_source_rgba(0.45,0.32,0.18,0.18); c.fill()
    # 속살(민트 젤리)
    g=cairo.RadialGradient(cx-R*0.2,cy-R*0.3,R*0.1,cx,cy,R*0.8); g.add_color_stop_rgb(0,0.70,0.97,0.88); g.add_color_stop_rgb(1,0.30,0.78,0.66)
    c.arc(cx,cy+R*0.06,R*0.74,0,2*math.pi); c.set_source(g); c.fill()
    # 얼굴: 아래쪽, 눈 사이 넓게
    c.set_source_rgb(0.16,0.18,0.20)
    for sx in (-1,1): c.arc(cx+sx*R*0.30,cy+R*0.12,R*0.075,0,2*math.pi); c.fill()
    c.set_line_width(R*0.05); c.set_line_cap(cairo.LINE_CAP_ROUND); c.arc(cx,cy+R*0.20,R*0.13,0.25*math.pi,0.75*math.pi); c.stroke()
    c.set_source_rgba(1,0.55,0.6,0.55)
    for sx in (-1,1): c.save(); c.translate(cx+sx*R*0.44,cy+R*0.28); c.scale(1,0.6); c.arc(0,0,R*0.09,0,2*math.pi); c.restore(); c.fill()
    # 우윳빛 왁스 껍질: 가장자리 두껍고 뿌옇게
    g=cairo.RadialGradient(cx,cy,R*0.55,cx,cy,R); g.add_color_stop_rgba(0,1,0.99,0.95,0.10); g.add_color_stop_rgba(0.75,1,0.98,0.92,0.45); g.add_color_stop_rgba(1,0.99,0.95,0.86,0.95)
    c.arc(cx,cy,R,0,2*math.pi); c.set_source(g); c.fill()
    c.arc(cx,cy,R,0,2*math.pi); c.set_source_rgba(0.85,0.74,0.58,0.9); c.set_line_width(R*0.045); c.stroke()
    # 윤기
    c.save(); c.translate(cx-R*0.42,cy-R*0.5); c.rotate(-0.6); c.scale(1,0.45); c.arc(0,0,R*0.28,0,2*math.pi); c.restore(); c.set_source_rgba(1,1,1,0.85); c.fill()
    # 금
    c.set_source_rgba(0.62,0.48,0.32,0.9); c.set_line_width(R*0.035); c.set_line_join(cairo.LINE_JOIN_ROUND)
    pts=[(0.55,-0.62),(0.38,-0.40),(0.50,-0.26),(0.30,-0.06)]
    c.move_to(cx+pts[0][0]*R,cy+pts[0][1]*R)
    for x,y in pts[1:]: c.line_to(cx+x*R,cy+y*R)
    c.stroke()
    # 반짝이
    for (x,y,r) in [(-0.55,0.05,0.05),(0.15,-0.25,0.04),(0.45,0.35,0.035)]:
        c.save(); c.translate(cx+x*R,cy+y*R); c.set_source_rgba(1,0.83,0.35,0.95)
        c.move_to(0,-r*R*2); c.line_to(r*R*0.5,0); c.line_to(0,r*R*2); c.line_to(-r*R*0.5,0); c.close_path(); c.fill()
        c.move_to(-r*R*2,0); c.line_to(0,r*R*0.5); c.line_to(r*R*2,0); c.line_to(0,-r*R*0.5); c.close_path(); c.fill(); c.restore()
    return surf
def save(surf,path,size=None):
    os.makedirs(os.path.dirname(path),exist_ok=True); tmp='/tmp/_icon.png'; surf.write_to_png(tmp)
    im=Image.open(tmp)
    if size: im=im.resize((size,size),Image.LANCZOS)
    im.save(path)
big=draw(1024)
for n in (512,192,180): save(big,f'{ROOT}/icons/icon-{n}.png',n)
res=f'{ROOT}/android/app/src/main/res'
for d,n in {'mdpi':48,'hdpi':72,'xhdpi':96,'xxhdpi':144,'xxxhdpi':192}.items():
    save(big,f'{res}/mipmap-{d}/ic_launcher.png',n); save(big,f'{res}/mipmap-{d}/ic_launcher_round.png',n)
fg=draw(1024,bg=False,scale=0.66)
for d,n in {'mdpi':108,'hdpi':162,'xhdpi':216,'xxhdpi':324,'xxxhdpi':432}.items():
    save(fg,f'{res}/mipmap-{d}/ic_launcher_foreground.png',n)
# 스플래시: 크림색 바탕 가운데 작은 공
for p in glob.glob(f'{res}/drawable*/splash.png'):
    w,h=Image.open(p).size; S=min(w,h); ball=draw(1024,bg=False,scale=0.9); save(ball,'/tmp/_b.png',int(S*0.42))
    bgim=Image.new('RGBA',(w,h),(245,239,228,255)); b=Image.open('/tmp/_b.png'); bgim.alpha_composite(b,((w-b.size[0])//2,(h-b.size[1])//2)); bgim.convert('RGB').save(p)
open(f'{res}/values/ic_launcher_background.xml','w').write('<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">#FBE7C9</color>\n</resources>\n')
print('icons done')
