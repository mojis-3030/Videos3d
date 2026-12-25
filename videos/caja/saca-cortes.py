import re,json
v=open('visuals.ts').read(); c=[float(a) for a,_ in re.findall(r"^    \[([\d.]+), ([\d.]+), \(c, t\)",v,re.M)]; e=[float(b) for _,b in re.findall(r"^    \[([\d.]+), ([\d.]+), \(c, t\)",v,re.M)]
assert c[1:]==e[:-1]; json.dump(c,open('cortes.json','w'))
