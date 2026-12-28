import gzip, numpy as np, random, math, subprocess
from PIL import Image, ImageDraw, ImageFont, ImageFilter
A="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"; JUNK=36
def norm(im):
    """ink (0..255, bright = ink) -> 28x28, longer side 20 px, centred. The plugin does the same."""
    a=np.asarray(im); ys,xs=np.where(a>90)
    if len(ys)==0: return np.zeros((28,28),np.uint8)
    im=im.crop((int(xs.min()),int(ys.min()),int(xs.max())+1,int(ys.max())+1)); k=20/max(im.size); w,h=max(1,round(im.width*k)),max(1,round(im.height*k))
    o=Image.new("L",(28,28)); o.paste(im.resize((w,h),Image.BOX if k<1 else Image.BILINEAR),((28-w)//2,(28-h)//2)); return np.asarray(o)
def emnist(kind):
    im=np.frombuffer(gzip.open(kind+"-images-idx3-ubyte.gz").read(),np.uint8,offset=16).reshape(-1,28,28).transpose(0,2,1)
    lb=np.frombuffer(gzip.open(kind+"-labels-idx1-ubyte.gz").read(),np.uint8,offset=8)
    mp={int(l.split()[0]):chr(int(l.split()[1])).upper() for l in open("mapping.txt") if l.strip()}
    return im, np.array([A.index(mp[int(x)]) for x in lb])
FONTS=[f for f in subprocess.run("fc-list : file",shell=True,capture_output=True,text=True).stdout.replace(": ","").replace(":","").split("\n") if f.endswith((".ttf",".otf")) and not any(b in f for b in("Emoji","Symbol","OpenS","ipag","wqy","unifont","Dingbat","Math","opens___"))]
def printed(c,rng):
    f=ImageFont.truetype(rng.choice(FONTS),rng.randint(34,70)); im=Image.new("L",(130,130)); d=ImageDraw.Draw(im); d.text((25,15),c,font=f,fill=255); return im
def stroke(pts,rng,w): 
    im=Image.new("L",(120,120)); d=ImageDraw.Draw(im)
    for p in pts:
        p=[(x+rng.uniform(-4,4),y+rng.uniform(-4,4)) for x,y in p]; d.line(p,fill=255,width=w,joint="curve")
        for x,y in p: d.ellipse((x-w/2,y-w/2,x+w/2,y+w/2),fill=255)
    return im
def euro(c,rng):
    """1 with a long upstroke (and foot), 7 with a bar, as written in Germany"""
    w=rng.randint(6,13)
    if c=="1":
        l=rng.uniform(18,45); x=70; s=rng.uniform(-8,8); p=[[(x-l,15+rng.uniform(.5,1.1)*l),(x,15),(x+s,105)]]
        if rng.random()<.3: p.append([(x+s-20,105),(x+s+20,105)])
    else:
        x=rng.uniform(45,65); p=[[(25,rng.uniform(15,22)),(90,15),(x,105)]]; m=(90+x)/2
        if rng.random()<.8: p.append([(m-22,60),(m+22,60+rng.uniform(-6,3))])
        if rng.random()<.2: p[0].insert(0,(25,30))
    return stroke(p,rng,w)
def junk(rng,im,lb):
    k=rng.random()
    if k<.35: # two characters touching
        a=Image.new("L",(90,60)); 
        for i in range(2): a.paste(Image.fromarray(im[rng.randrange(len(im))]).resize((50,50)),(i*rng.randint(26,38),5))
        return a
    if k<.55: # a slice of one
        s=Image.fromarray(im[rng.randrange(len(im))]).resize((56,56)); t=rng.randint(12,26); return s.crop((0,t,56,56)) if rng.random()<.5 else s.crop((0,0,56,t))
    if k<.8: return stroke([[(rng.uniform(5,115),rng.uniform(5,115)) for _ in range(rng.randint(2,6))] for _ in range(rng.randint(1,3))],rng,rng.randint(4,16))
    a=np.asarray(Image.fromarray(np.random.randint(0,256,(rng.randint(3,9),rng.randint(3,9)),np.uint8)).resize((80,80),Image.BICUBIC)); return Image.fromarray(((a>rng.randint(90,170))*255).astype(np.uint8))
def aug(im,rng):
    im=im if im.width>=56 else im.resize((im.width*2,im.height*2),Image.BILINEAR)
    p=Image.new("L",(im.width+40,im.height+40)); p.paste(im,(20,20)); a=rng.gauss(0,10); sh=rng.gauss(0,.15)
    p=p.rotate(a,Image.BILINEAR).transform(p.size,Image.AFFINE,(1,sh,-sh*p.height/2,rng.gauss(0,.05),1,0),Image.BILINEAR)
    r=rng.random()
    if r<.25: p=p.filter(ImageFilter.MaxFilter(3))
    elif r<.45: p=p.filter(ImageFilter.MinFilter(3))
    if rng.random()<.5: p=p.resize((rng.randint(24,60),)*2,Image.BILINEAR)
    p=p.point(lambda v:255 if v>110 else 0) if rng.random()<.75 else p
    n=norm(p); return n
