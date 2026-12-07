import json,csv,glob,collections,sys
D='$B1_SCRATCH'
key={(k['fam'],k['form']):k for k in json.load(open(f'{D}/KEY-DO-NOT-READ.json'))}
fams=json.load(open(f'{D}/fams.json'))
codes={c['code']:(c['fam'],c['form']) for c in json.load(open(f'{D}/A/codes.json'))}
rows={}
for f in sorted(glob.glob(f'{D}/results/A-*.tsv')):
    for r in csv.DictReader(open(f),delimiter='\t'):
        c=(r.get('code') or '').strip()
        if c in codes: rows[c]=r
norm=lambda t:(t or '').strip().lower()
out={'n':len(rows),'top1':0,'top2':0,'anytype1':0,'verdict':collections.Counter(),'byType':collections.defaultdict(lambda:[0,0]),'confusion':collections.Counter(),'byBatch':collections.defaultdict(lambda:[0,0,0])}
perfam=collections.defaultdict(lambda:{'n':0,'t1':0,'t2':0,'bad':0,'readings':[],'verd':[]})
for c,r in rows.items():
    fam,form=codes[c]; k=key[(fam,form)]; types=[t.lower() for t in k['types']]
    g1,g2=norm(r['type1']),norm(r['type2'])
    t1=g1==types[0]; t2=t1 or g2==types[0]; a1=g1 in types
    out['top1']+=t1; out['top2']+=t2; out['anytype1']+=a1
    v=norm(r['verdict']); out['verdict'][v]+=1
    out['byType'][types[0]][0]+=t1; out['byType'][types[0]][1]+=1
    if not t1: out['confusion'][(types[0],g1)]+=1
    b=fams[fam]['batch']; out['byBatch'][b][0]+=t1; out['byBatch'][b][1]+=1; out['byBatch'][b][2]+= v in('object','blob')
    p=perfam[fam]; p['n']+=1;p['t1']+=t1;p['t2']+=t2;p['bad']+=v in('object','blob','weak');p['readings'].append(r['reading']);p['verd'].append(v)
n=out['n']
print(f"A: n={n} top1={out['top1']}/{n} {out['top1']/n:.1%} top2={out['top2']/n:.1%} type1-in-any-type={out['anytype1']/n:.1%}")
print('verdicts',dict(out['verdict']))
print('by primary type (hit/total):'); [print(f'  {t:9s} {h}/{m} {h/m:.0%}') for t,(h,m) in sorted(out['byType'].items(),key=lambda x:x[1][0]/x[1][1])]
print('top confusions', out['confusion'].most_common(15))
print('by batch top1 / object-blob:'); [print(f'  {b} {h}/{m} {h/m:.0%} obj/blob {o}') for b,(h,m,o) in sorted(out['byBatch'].items())]
json.dump({f:dict(p) for f,p in perfam.items()},open(f'{D}/results/A-perfam.json','w'))
# B: line grouping
bc=json.load(open(f'{D}/B/codes.json')); code2=dict((c['code'],c) for c in bc)
B={}
for f in glob.glob(f'{D}/results/B-[0-9].json'): B.update(json.load(open(f)))
famcodes=collections.defaultdict(set)
for c in bc: famcodes[c['fam']].add(c['code'])
ok=0;fail=[];multi_ok=0;multi=0;order_ok=0;order_n=0
for fam,cs in famcodes.items():
    sheet='B%02d'%code2[next(iter(cs))]['sheet']
    groups=[set(g) for g in B.get(sheet,{}).get('groups',[])]
    hit=any(g==cs for g in groups)
    if len(cs)>1: multi+=1; multi_ok+=hit
    ok+=hit
    if not hit: fail.append(fam)
    for g in B.get(sheet,{}).get('groups',[]):
        if set(g)==cs and len(g)>1:
            st=[code2[x]['stage'] for x in g]; order_n+=1; order_ok+= st==sorted(st)
print(f"B: families exactly grouped {ok}/{len(famcodes)} {ok/len(famcodes):.1%}; multi-form {multi_ok}/{multi} {multi_ok/max(multi,1):.1%}; stage order right {order_ok}/{order_n}")
flags=[]
for s,v in B.items():
    for fl in v.get('same_stage_flags',[]):
        fs={code2[c]['fam'] for c in fl['codes'] if c in code2}; flags.append((sorted(fs),fl.get('why','')))
json.dump({'fail':sorted(fail),'flags':flags},open(f'{D}/results/B-score.json','w'),indent=0)
print('B fails:',len(fail)); print('same-stage flags:',len(flags))
