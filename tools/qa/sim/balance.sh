#!/bin/bash
# 다섯 친구 견주기: 같은 판을 같은 솜씨로, 저마다 재주를 쓰며 돈다. 사용: balance.sh "판들" "씨앗들" [솜씨]
cd "$(dirname "$0")"; T=$(mktemp -d); run(){ SKILL=1 QA_SEED=$2 node jumpbot.js "$3" "$4" "$1" 2>/dev/null | grep "^s" > "$T/$1.$2"; }; export -f run; export T
for s in $2; do for c in ${COMPS:-wakppu sparkle torr chewy rainbow}; do echo "$c $s"; done; done | xargs -P 2 -L 1 bash -c 'run "$0" "$1" "'"$1"'" "'"${3:-good,late}"'"'
python3 - "$T" <<'P'
import sys,glob,re,os,collections
R=collections.defaultdict(lambda:[0,0,0,0,0])
for f in glob.glob(sys.argv[1]+'/*'):
    c=os.path.basename(f).split('.')[0]
    for l in open(f):
        a=R[c]; a[0]+=1; a[1]+=int(re.search(r'(\d+)초',l)[1]); a[2]+=int(re.search(r'다침 (\d+)',l)[1]); a[3]+=sum(map(int,re.findall(r':(\d+)',re.search('{.*?}',l)[0]))); a[4]+='못감' in l
for c in 'wakppu sparkle torr chewy rainbow'.split():
    n,s,h,d,b=R[c]; n=n or 1; print(f'BAL {c:8s} 판 {n} 평균 {s/n:.1f}초 다침 {h/n:.2f} 쓰러짐 {d/n:.2f} 못감 {b} 종합 {s/n+4*h/n+8*d/n:.1f}')
P
