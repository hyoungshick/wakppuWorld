# 4x4 시트를 온 장면이 들어가는 가장 작은 칸으로 잘라 묶는다
from PIL import Image; import json,os,numpy as np
D='/home/claude/test/vfx/'; O='/home/claude/wakppuworld/vfx/'; os.makedirs(O,exist_ok=True); M={}
CW={'blast':224,'dust':200,'pop':224,'quake':256,'violet':256,'heal':200}
for k,cw in CW.items():
    im=Image.open(D+f'S_{k}.png').convert('RGBA'); n=im.width//4; F=[im.crop((i%4*n,i//4*n,i%4*n+n,i//4*n+n)) for i in range(16)]
    A=np.max([np.array(f)[:,:,3] for f in F],0)>40; ys,xs=np.where(A); x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1
    x0=max(0,min(x0,n-x1)); x1=n-x0; w,h=x1-x0,y1-y0; ch=round(cw*h/w)
    S=Image.new('RGBA',(cw*4,ch*4))
    for i,f in enumerate(F):
        a=np.array(f); a[a[:,:,3]<14]=0; S.paste(Image.fromarray(a).crop((x0,y0,x1,y1)).resize((cw,ch),Image.LANCZOS),(i%4*cw,i//4*ch))
    S.save(O+k+'.webp',quality=62,alpha_quality=55,method=6); M[k]=dict(cw=cw,ch=ch,box=[int(v) for v in (x0,y0,x1,y1)],n=n,kb=os.path.getsize(O+k+'.webp')//1024)
print(json.dumps(M))
