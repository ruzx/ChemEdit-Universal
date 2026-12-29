# 200 substructure queries: 40 common groups and rings, 160 fragments and scaffolds of molecules that are NOT searched.
import json,random
from rdkit import Chem,RDLogger
from rdkit.Chem import BRICS
from rdkit.Chem.Scaffolds import MurckoScaffold as M
RDLogger.DisableLog('rdApp.*'); random.seed(7)
ref=[r for p in zip(*[json.load(open(f'ref{i}.json')) for i in range(4)]) for r in p]
T=[r['smiles'] for r in ref if r['set']=='lipo']; H=[r['smiles'] for r in ref if r['set']=='hiv']
Q="c1ccccc1 c1ccncc1 c1ccc2ccccc2c1 c1ccc2[nH]ccc2c1 c1ccsc1 c1ccoc1 c1cn[nH]c1 c1c[nH]cn1 c1ncncn1 c1cscn1 C1CCNCC1 C1COCCN1 C1CNCCN1 C1CC1 C1CCCCC1 C(=O)O C(=O)N C(=O)OC S(=O)(=O)N S(=O)(=O)C C#N C#C C=C N=C C(F)(F)F Oc1ccccc1 Nc1ccccc1 COc1ccccc1 Clc1ccccc1 Brc1ccccc1 [N+](=O)[O-] C[N+](C)(C)C CO CN CCO CCN NC(=O)N OC(=O)N NC(=N)N O=C1CCCN1".split()
seen=set(Q); 
while len(Q)<200:
    m=Chem.MolFromSmiles(random.choice(H))
    if len(Q)%2: s=Chem.MolToSmiles(M.GetScaffoldForMol(m),isomericSmiles=False)
    else:
        fr=sorted(BRICS.BRICSDecompose(m,minFragmentSize=4)); 
        if not fr: continue
        f=Chem.MolFromSmiles(random.choice(fr)); e=Chem.RWMol(f)
        for a in sorted([a.GetIdx() for a in f.GetAtoms() if a.GetAtomicNum()==0],reverse=True): e.RemoveAtom(a)
        try: Chem.SanitizeMol(e); s=Chem.MolToSmiles(e,isomericSmiles=False)
        except Exception: continue
    if not s or s in seen or not 4<=Chem.MolFromSmiles(s).GetNumAtoms()<=25: continue
    seen.add(s); Q.append(s)
# RDKit reads a bare nitro group as a radical, so this one query is given to RDKit as SMARTS
import time; ms=[Chem.MolFromSmiles(s) for s in T]; qs=[Chem.MolFromSmarts(s) if s=='[N+](=O)[O-]' else Chem.MolFromSmiles(s) for s in Q]
t=time.time(); hits=[[i for i,m in enumerate(ms) if m.HasSubstructMatch(q)] for q in qs]; print('RDKit s/query',(time.time()-t)/len(qs))
json.dump(dict(T=T,Q=Q,hits=hits),open('sub.json','w')); print(len(T),len(Q),sum(map(len,hits)),'queries with hits',sum(1 for h in hits if h))
