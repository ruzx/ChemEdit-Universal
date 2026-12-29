import json,collections
C=collections.defaultdict(collections.Counter)
for i in range(4):
    for k,v in json.load(open(f'result{i}.json')).items(): C[k].update(v)
for k in C: print(k,dict(C[k]))
json.dump(C,open('result.json','w'),indent=1)
