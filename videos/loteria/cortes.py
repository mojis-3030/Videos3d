import re,json
v=open('visuals.ts').read(); m=re.findall(r"^    \[([\d.]+), ([\d.]+), \(c, t\)",v,re.M); c=[float(a) for a,_ in m]; e=[float(b) for _,b in m]
assert c[1:]==e[:-1],[(a,b) for a,b in zip(c[1:],e) if a!=b]; json.dump(c,open('cortes.json','w')); print(len(c),'tomas, la más larga',max(b-a for a,b in zip(c,e)))
