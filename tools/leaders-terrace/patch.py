"""Fills the Terrace leaders' move lists to four from `gen.ts#json` (plan moves first, then
k = 4 attacks). Usage: python3 tools/leaders-terrace/patch.py <json> [trainer-id ...]"""
import json, re, sys
d = json.load(open(sys.argv[1]))
only = set(sys.argv[2:])
FILES = {
    'content/regions/terrace/trainers/halls.ts': ['te-hall-stepvale-master', 'te-hall-mistcloister-master', 'te-hall-icefall-master', 'te-hall-ropehang-master', 'te-hall-cinder-master', 'te-hall-saltstair-master'],
    'content/regions/terrace/trainers/factions.ts': ['te-continuum-ness'],
    'content/regions/terrace/trainers/championship.ts': ['te-champion-hallin'],
}
for path, order in FILES.items():
    s = open(path).read()
    seq = []
    for t in order:
        n = len(d[t]) if t != 'te-champion-hallin' else 6
        seq += [(t, mv) for mv in d[t][:n]]
    it = iter(seq)
    def rep(m):
        t, mv = next(it)
        if only and t not in only:
            return m.group(0)
        return m.group(1) + "moves: [" + ", ".join("'%s'" % x for x in mv) + "]"
    s2, n = re.subn(r"(\{\s*id: '[^']+',\s*)moves: \[[^\]]*\]", rep, s)
    assert n == len(seq), (path, n, len(seq))
    open(path, 'w').write(s2)
