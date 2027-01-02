#!/usr/bin/env python3
"""Writes src/chem/gfn2data.ts from the sources of tblite, dftd4 and mctc-lib (LGPL-3.0-or-later / Apache-2.0).
   python3 tools/make-gfn2data.py <folder that holds the clones tblite, dftd4, mctc-lib> src/chem/gfn2data.ts"""
import re, sys, math
root, out = sys.argv[1], sys.argv[2]
rd = lambda p: re.sub(r"![^\n]*", "", open(f"{root}/{p}").read()).replace("_wp", "")
def arr(text, name):
    m = re.search(r"parameter\s*::\s*" + name + r"\s*(\([^=]*\))?\s*=\s*", text)
    s = text[m.end():]; a = s.index("["); d = 0
    for i in range(a, len(s)):
        d += s[i] in "[("; d -= s[i] in "])"
        if d == 0: break
    return [float(v) for v in s[a+1:i].replace("&", " ").replace("\n", " ").split(",") if v.strip()]
E36 = "0123456789abcdefghijklmnopqrstuvwxyz"
def b36(n):
    if n < 0: return "-" + b36(-n)
    r = ""
    while True:
        r = E36[n % 36] + r; n //= 36
        if not n: return r
def pack(v, scale):
    for x in v: assert abs(round(x*scale) - x*scale) < 1e-3, (x, scale)
    return " ".join("" if round(x*scale) == 0 else b36(round(x*scale)) for x in v)
N = 86
g = rd("tblite/src/tblite/xtb/gfn2.f90")
o = []
def put(name, v, scale, doc=""):
    o.append(f'export const {name} = "{pack(v, scale)}"; // x {scale:g}{("; " + doc) if doc else ""}')
A = lambda n, k=1: arr(g, n)[:N*k]
put("REP_ALPHA", A("rep_alpha"), 1e6); put("REP_ZEFF", A("rep_zeff"), 1e6)
put("HARDNESS", A("hubbard_parameter"), 1e6); put("SHELL_HARDNESS", A("shell_hubbard", 3), 1e7, "s p d of each element, added to 1")
put("GAMMA3", A("p_hubbard_derivs"), 1e6)
nsh = [int(x) for x in A("nshell")]
ang, pqn, npr = A("ang_shell", 3), A("principal_quantum_number", 3), A("number_of_primitives", 3)
put("NSHELL", nsh, 1)
put("SHELLS", [0 if i % 3 >= nsh[i//3] else ang[i]*100 + pqn[i]*10 + npr[i] for i in range(3*N)], 1, "l, n, number of Gaussians")
put("SHPOLY", A("p_shpoly", 3), 1e6); put("KCN", A("p_kcn", 3), 1e7); put("REFOCC", A("reference_occ", 3), 1e3)
put("ZETA", A("slater_exponent", 3), 1e6); put("LEVEL", A("p_selfenergy", 3), 1e6)
put("DKERNEL", A("p_dkernel"), 1e6); put("QKERNEL", A("p_qkernel"), 1e6); put("VCN", A("p_vcn"), 1); put("MRAD", A("p_rad"), 10)
put("ATOMRAD", arr(rd("mctc-lib/src/mctc/data/atomicrad.f90"), "atomic_rad")[:N], 100)
put("COVRAD", arr(rd("mctc-lib/src/mctc/data/covrad.f90"), "covalent_rad_2009")[:N], 100)
en = arr(rd("mctc-lib/src/mctc/data/paulingen.f90"), "pauling_en")[:N]
assert en == arr(rd("dftd4/src/dftd4/data/en.f90"), "pauling_en")[:N]
assert arr(rd("dftd4/src/dftd4/data/covrad.f90"), "covalent_rad_2009")[:N] == arr(rd("mctc-lib/src/mctc/data/covrad.f90"), "covalent_rad_2009")[:N]
put("PAULING", en, 100)
put("R4R2", arr(rd("dftd4/src/dftd4/data/r4r2.f90"), "r4_over_r2")[:N], 1e4)
hard = arr(rd("dftd4/src/dftd4/data/hardness.f90"), "chemical_hardness"); zeff = arr(rd("dftd4/src/dftd4/data/zeff.f90"), "effective_nuclear_charge")
put("D4HARD", hard[:N], 1e8); put("D4ZEFF", zeff[:N], 1)
# Slater functions as sums of Gaussians
s = rd("tblite/src/tblite/basis/slater.f90")
o.append("/** Slater functions as Gaussians: exponents, then factors, for 1s 2s 3s 4s 5s 2p 3p 4p 5p 3d 4d 5d … (15 rows); by number of Gaussians */")
def num(v): return [float(f"{x:.11g}") for x in v]
o.append("export const STO: Record<number, number[][]> = {")
for n in (1, 2, 3, 4, 5, 6):
    a = arr(s, f"pAlpha{n}"); c = arr(s, f"pCoeff{n}") if n > 1 else [1.0]*15
    if n in (1, 2, 5): continue
    o.append(f"  {n}: {[num(a[i*n:i*n+n] + c[i*n:i*n+n]) for i in range(12)]},".replace(" ", "").replace("'", ""))
o.append("};")
for k in "sp": o.append(f"export const STO6{k.upper()} = {num(arr(s, 'pAlpha6'+k) + arr(s, 'pCoeff6'+k))}; // 6{k}".replace(", ", ","))
# D4 reference systems
r = rd("dftd4/src/dftd4/reference.inc").replace("&", " ")
V = {}
for m in re.finditer(r"data\s+(\w+)\s*\(([^)]*)\)\s*/([^/]*)/", r):
    k = tuple(x.strip() for x in m.group(2).split(","))
    V[(m.group(1).lower(),) + k] = [float(x) for x in m.group(3).split(",")]
one = lambda n, *k: V[(n,) + tuple(str(x) for x in k)][0]
def zeta(a, c, qr, qm): return math.exp(a) if qm < 0 else math.exp(a*(1 - math.exp(c*(1 - qr/qm))))
refs, freq = [], [1e-6,.05,.1,.2,.3,.4,.5,.6,.7,.8,.9,1,1.2,1.4,1.6,1.8,2,2.5,3,4,5,7.5,10]
def sig(x):  # three significant figures more than the spread of the method needs
    if x < 5e-7: return ""
    e = max(0, 5 - math.floor(math.log10(x))); e = min(e, 7)
    return E36[e] + b36(round(x*10**e))
for z in range(1, N+1):
    nr = int(one("refn", z)); cn = [one("refcn", i, z) for i in range(1, nr+1)]
    cnc = [1] + [0]*19
    nint = lambda x: int(math.floor(x + .5))
    for c in cn: cnc[min(nint(c), 19)] += 1
    rows = []
    for i in range(1, nr+1):
        y = int(one("refsys", i, z)); al = V[("alphaiw", ":", str(i), str(z))]; assert len(al) == 23
        iz = zeff[y-1]; f = one("sscale", y)*zeta(3.0, hard[y-1]*2.0, iz, one("refh", i, z) + iz); sec = V[("secaiw", ":", str(y))]
        aiw = [max(one("ascale", i, z)*(al[k] - one("hcount", i, z)*f*sec[k]), 0) for k in range(23)]
        ng = cnc[min(nint(cn[i-1]), 19)]
        rows.append(",".join([b36(round(one("refcovcn", i, z)*1e7)), b36(ng*(ng+1)//2), b36(round(one("refq", i, z)*1e7)), " ".join(map(sig, aiw))]))
    refs.append(";".join(rows))
o.append("/** D4: for each element its reference molecules (;): coordination number x 1e7, Gaussians, charge x 1e7, dynamic polarizability at 23 frequencies (first digit: power of ten) */")
o.append('export const D4REF = "' + "|".join(refs) + '";')
head = """// Parameters of GFN2-xTB and of its D4 dispersion. Made by tools/make-gfn2data.py, do not edit by hand.
// GFN2-xTB: C. Bannwarth, S. Ehlert, S. Grimme, J. Chem. Theory Comput. 2019, 15, 1652-1671. D4: E. Caldeweyher et al., J. Chem. Phys. 2019, 150, 154122.
// Numbers taken from tblite, dftd4 (LGPL-3.0-or-later) and mctc-lib (Apache-2.0), github.com/tblite, github.com/dftd4, github.com/grimme-lab.
// Whole numbers in base 36, H to Rn; an empty place is 0.
"""
open(out, "w").write(head + "\n".join(o) + "\n")
print(out, len(head + "\n".join(o)), "bytes,", sum(x.count(";")+1 for x in refs), "references")
