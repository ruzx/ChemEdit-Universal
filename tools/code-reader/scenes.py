"""Made-up photos: a paper label with a code written with characters of people the network has never seen, on a busy bench."""
import random, json, numpy as np, os
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from data import *
im,lb=emnist("test")
import gzip
raw=np.frombuffer(gzip.open("test-labels-idx1-ubyte.gz").read(),np.uint8,offset=8)
pool={c:[i for i in np.where(raw==A.index(c))[0]] for c in A}   # digits and capitals only, no small letters
os.makedirs("sc",exist_ok=True); truth=[]
def hand(code,rng):
    H=rng.randint(60,110); x=20; o=Image.new("L",(len(code)*H*2+60,H*2+40)); touch=rng.random()<.15
    for c in code:
        if c=="-": ImageDraw.Draw(o).line((x,20+H//2,x+H//3,20+H//2+3),fill=255,width=8); x+=H//2; continue
        if c in"17" and rng.random()<.5: g=euro(c,rng)
        else: g=Image.fromarray(im[rng.choice(pool[c])])
        b=g.getbbox(); g=g.crop(b).resize((max(6,int((b[2]-b[0])*H*rng.uniform(.85,1.1)/(b[3]-b[1]))),int(H*rng.uniform(.9,1.1))),Image.BICUBIC)
        g=g.point(lambda v:255 if v>rng.randint(100,130) else 0).filter(ImageFilter.GaussianBlur(1))
        o.paste(255,(x,20+rng.randint(0,H//8)),g); x+=g.width+(rng.randint(-4,2) if touch else rng.randint(6,H//3))
    return o.crop((0,0,x+20,o.height))
def print_(code,rng):
    f=ImageFont.truetype(rng.choice(FONTS),rng.randint(70,130)); b=f.getbbox(code); o=Image.new("L",(b[2]+40,b[3]+40)); ImageDraw.Draw(o).text((20,20),code,font=f,fill=255); return o
def scene(s):
    rng=random.Random(s); np.random.seed(s); pre=rng.choice(["RS","RS","EXP","AB","MK"]); n=rng.randint(10,999); sep=rng.choice(["","","-"," "]); code=f"{pre}{sep}{n}"
    kind="hand" if s%4 else "print"; ink=(hand if kind=="hand" else print_)(code.replace(" ","") if kind=="hand" else code,rng)
    base=np.array([rng.randint(50,170) for _ in range(3)]); W,H=1500,1125
    bg=np.asarray(Image.fromarray(np.random.randint(0,60,(12,16,3),np.uint8)).resize((W,H),Image.BICUBIC)).astype(int)+base; bg=Image.fromarray(np.clip(bg,0,255).astype(np.uint8)); d=ImageDraw.Draw(bg)
    for _ in range(rng.randint(5,14)):
        x,y,r=rng.randint(0,W),rng.randint(0,H),rng.randint(20,170); col=tuple(rng.randint(20,240) for _ in range(3)); (d.ellipse if rng.random()<.5 else d.rectangle)((x,y,x+r,y+r*rng.uniform(.4,2)),fill=col if rng.random()<.6 else None,outline=(230,230,230),width=4)
    pw,ph=ink.width+rng.randint(60,200),ink.height+rng.randint(50,200); paper=Image.new("RGB",(pw,ph),tuple(rng.randint(200,250) for _ in range(3))); pd=ImageDraw.Draw(paper)
    if rng.random()<.35:
        for y in range(0,ph,34): pd.line((0,y,pw,y),fill=(170,185,215),width=1)
    if rng.random()<.5: pd.text((12,ph-34),rng.choice(["after 2 h","crude NMR","18.12.26","EtOAc/hex 1:4"]),font=ImageFont.truetype(FONTS[0],24),fill=(60,60,70))
    paper.paste(tuple(rng.randint(10,90) for _ in range(3)),((pw-ink.width)//2,(ph-ink.height)//2),ink)
    a=rng.gauss(0,9)+(rng.choice([90,-90,180]) if rng.random()<.12 else 0); m=Image.new("L",paper.size,255); k=rng.uniform(.45,1.1)
    paper=paper.rotate(a,Image.BICUBIC,expand=True); m=m.rotate(a,expand=True); sz=(int(paper.width*k),int(paper.height*k)); paper=paper.resize(sz,Image.BICUBIC); m=m.resize(sz)
    if sz[0]>W-20 or sz[1]>H-20: q=min((W-20)/sz[0],(H-20)/sz[1]); sz=(int(sz[0]*q),int(sz[1]*q)); paper=paper.resize(sz); m=m.resize(sz)
    bg.paste(paper,(rng.randint(0,W-sz[0]),rng.randint(0,H-sz[1])),m)
    light=np.asarray(Image.fromarray(np.random.randint(150,256,(3,4),np.uint8)).resize((W,H),Image.BICUBIC)).astype(float)/235; x=np.asarray(bg.filter(ImageFilter.GaussianBlur(rng.uniform(.3,1.6)))).astype(float)*light[:,:,None]+np.random.normal(0,rng.uniform(2,9),(H,W,1))
    Image.fromarray(np.clip(x,0,255).astype(np.uint8)).save(f"sc/{s}.jpg",quality=75)
    im2=Image.open(f"sc/{s}.jpg").convert("RGBA").resize((1400,1050),Image.BILINEAR); open(f"sc/{s}.rgba","wb").write(im2.tobytes())
    return dict(s=s,pre=pre,n=n,kind=kind,rot=abs(a)>45)
if __name__=="__main__":
    from multiprocessing import Pool
    with Pool(3) as p: json.dump(p.map(scene,range(160)),open("sc/truth.json","w"))
