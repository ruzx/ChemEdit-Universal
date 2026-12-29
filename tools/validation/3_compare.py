import json,collections,sys
S=sys.argv[1]
from rdkit import Chem,RDLogger
from rdkit.Chem import rdmolfiles
RDLogger.DisableLog('rdApp.*')
ref=json.load(open(f'ref{S}.json')); eng=json.load(open(f'engine{S}.json'))
import re
def fok(f,r):
    # same atoms and same charge; the charge sign is written differently ("2+" and "+2")
    q=Chem.GetFormalCharge(Chem.MolFromSmiles(r['can'])); sg=('' if abs(q)<2 else str(abs(q)))+('+' if q>0 else '-') if q else ''
    el=lambda x: sorted(re.findall(r'[A-Z][a-z]?\d*',x))
    return f.endswith(sg) and el(f[:len(f)-len(sg)])==el(re.sub(r'[+-]\d*$','',r['formula']))
def can(m,iso=True): return None if m is None else Chem.MolToSmiles(m,isomericSmiles=iso)
def cs(s,iso=True): return None if not s else can(Chem.MolFromSmiles(s),iso)
def cdx(x):
    ms=rdmolfiles.MolsFromCDXML(x); 
    if not ms: return None
    m=ms[0]
    for k in ms[1:]: m=Chem.CombineMols(m,k)
    return m
tests={'smi':lambda o:Chem.MolFromSmiles(o['smi']) if o.get('smi') else None,
'rdmol':lambda o:Chem.MolFromSmiles(o['rdmol']) if o.get('rdmol') else None,
'mol>RDKit':lambda o:Chem.MolFromMolBlock(o['mol']) if o.get('mol') else None,
'mol_rt':lambda o:Chem.MolFromSmiles(o['mol_rt']) if o.get('mol_rt') else None,
'cdxml>RDKit':lambda o:cdx(o['cdxml']) if o.get('cdxml') else None,
'cdxml_rt':lambda o:Chem.MolFromSmiles(o['cdxml_rt']) if o.get('cdxml_rt') else None,
'ket_rt':lambda o:Chem.MolFromSmiles(o['ket_rt']) if o.get('ket_rt') else None}
C=collections.defaultdict(collections.Counter); bad=collections.defaultdict(list)
for r,o in zip(ref,eng):
    # reference: molecule after RDKit's own Molfile trip where a Molfile is involved
    for k,f in tests.items():
        try: m=f(o); a=can(m)
        except Exception as e: m=None;a=None
        want=r['can']
        if a==want: c='same'
        elif a is None: c='not read'
        else:
            m2=Chem.MolFromSmiles(a); a2=can(m2) if m2 else a
            w2=cs(want)
            c='same' if a2==w2 else 'different'
            if c=='different' and m2 and can(m2,False)==cs(want,False):
                # is everything the source defines still there? then only an undefined double bond got the geometry it is drawn with
                q=Chem.MolFromSmiles(want); c='geometry added' if m2.HasSubstructMatch(q,useChirality=True) else 'stereo lost or changed'
        C[r['set'],k][c]+=1
        if c!='same': bad[r['set'],k].append((c,r['smiles'],a))
    if o.get('p'):
        f,mw,em=o['p']; C[r['set'],'formula'][fok(f,r)]+=1
        C[r['set'],'mw within 0.01%'][abs(mw-r['mw'])/r['mw']<1e-4]+=1; C[r['set'],'exact<0.001'][abs(em-r['em'])<.001]+=1
        if abs(mw-r['mw'])>=.02 or not fok(f,r) : bad[r['set'],'mass'].append((f,r['formula'],mw,r['mw'],r['smiles']))
for k,v in C.items(): print(*k,dict(v))
json.dump({'|'.join(k):v for k,v in bad.items()},open(f'bad{S}.json','w'),indent=0)
json.dump({'|'.join(k):{str(a):b for a,b in v.items()} for k,v in C.items()},open(f'result{S}.json','w'),indent=1)
