# Picks the molecules and asks RDKit for the reference answers.
import csv,random,json,sys
from rdkit import Chem,RDLogger
from rdkit.Chem import AllChem,Descriptors,rdMolDescriptors as R
RDLogger.DisableLog('rdApp.*'); random.seed(2026)
D=sys.argv[1]
def rows(f,col): return [r[col] for r in csv.DictReader(open(f'{D}/{f}'))]
sets={'lipo':rows('Lipophilicity.csv','smiles')}
hiv=rows('HIV.csv','smiles'); random.shuffle(hiv); sets['hiv']=hiv
out=[]; skip={'lipo':0,'hiv':0}
for name,l in sets.items():
    n=0
    for s in l:
        if name=='hiv' and n==10000: break
        m=Chem.MolFromSmiles(s)
        if m is None: skip[name]+=1; continue
        n+=1
        AllChem.Compute2DCoords(m)
        out.append(dict(set=name,smiles=s,can=Chem.MolToSmiles(m),formula=R.CalcMolFormula(m),mw=Descriptors.MolWt(m),em=Descriptors.ExactMolWt(m),mol=Chem.MolToMolBlock(m)))
print({k:sum(o['set']==k for o in out) for k in sets},'not read by RDKit:',skip)
# four parts, so that they can run side by side
for i in range(4): json.dump(out[i::4],open(f'ref{i}.json','w'))
