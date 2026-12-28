import numpy as np, torch, torch.nn as nn, torch.nn.functional as F, json, base64
torch.set_num_threads(3); torch.manual_seed(0)
d=np.load("train.npz"); X=torch.tensor(d["x"]); Y=torch.tensor(d["y"].astype(np.int64)); t=np.load("test.npz"); tx=torch.tensor(t["x"]).float()[:,None]/255; ty=torch.tensor(t["y"].astype(np.int64))
class N(nn.Module):
    def __init__(s):
        super().__init__(); s.a=nn.Conv2d(1,24,3,padding=1); s.b=nn.Conv2d(24,48,3,padding=1); s.c=nn.Conv2d(48,72,3,padding=1); s.f=nn.Linear(72*9,37)
        s.n=nn.ModuleList([nn.BatchNorm2d(c) for c in (24,48,72)])
    def forward(s,x):
        for c,n in zip((s.a,s.b,s.c),s.n): x=F.max_pool2d(F.relu(n(c(x))),2)
        return s.f(F.dropout(x.flatten(1),.2,s.training))
m=N(); E=8; B=256; n=len(X)//B; o=torch.optim.AdamW(m.parameters(),1e-3,weight_decay=1e-3); sch=torch.optim.lr_scheduler.OneCycleLR(o,5e-3,total_steps=E*n)
def acc(f):
    p=torch.cat([f(tx[i:i+2000]) for i in range(0,len(tx),2000)]); dg=ty<10
    return (p.argmax(1)==ty).float().mean().item(),(p[dg][:,:10].argmax(1)==ty[dg]).float().mean().item()
import time; t0=time.time()
for e in range(E):
    m.train(); I=torch.randperm(len(X))
    for i in range(n):
        j=I[i*B:i*B+B]; l=F.cross_entropy(m(X[j].float()[:,None]/255),Y[j],label_smoothing=.03); o.zero_grad(); l.backward(); o.step(); sch.step()
    m.eval()
    with torch.no_grad(): print(e,round(l.item(),3),"all, digits only:",acc(m),int(time.time()-t0),"s",flush=True)
# fold the batch norm in, int8 per layer
torch.save(m.state_dict(),"m.pt"); W=[]
with torch.no_grad():
    for c,b in zip((m.a,m.b,m.c),m.n):
        g=b.weight/torch.sqrt(b.running_var+b.eps); W+= [c.weight*g[:,None,None,None], c.bias*g+b.bias-b.running_mean*g]
    W+=[m.f.weight,m.f.bias]
out=b"";Q=[];W=[w.detach() for w in W]
for w in W:
    if w.dim()>1: # one scale per output channel
        s=w.flatten(1).abs().amax(1)/127; q=torch.round(w/s.view(-1,*[1]*(w.dim()-1))).to(torch.int8); out+=np.float32(s.numpy()).tobytes()+q.numpy().tobytes(); Q.append(q*s.view(-1,*[1]*(w.dim()-1)))
    else: out+=np.float32(w.numpy()).tobytes(); Q.append(w)
def q(x):
    for i in range(3): x=F.max_pool2d(F.relu(F.conv2d(x,Q[2*i],Q[2*i+1],padding=1)),2)
    return F.linear(x.flatten(1),Q[6],Q[7])
with torch.no_grad(): print("int8",acc(q),len(out)); 
open("weights.bin","wb").write(out)
with torch.no_grad(): json.dump({"x":t["x"][:20].tolist(),"y":q(tx[:20]).tolist()},open("ref.json","w"))
