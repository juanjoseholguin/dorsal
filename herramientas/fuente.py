"""Recorta Fira Sans (OFL) al alfabeto latino y la guarda como WOFF, sin dependencias.
Uso: python fuente.py entrada.ttf salida.woff"""
import struct, sys, zlib

data = open(sys.argv[1], 'rb').read()
n = struct.unpack('>H', data[4:6])[0]
T = {}
for i in range(n):
    tag, _, off, ln = struct.unpack('>4sIII', data[12 + i * 16:28 + i * 16])
    T[tag.decode()] = data[off:off + ln]

longloc = struct.unpack('>h', T['head'][50:52])[0]
ng = struct.unpack('>H', T['maxp'][4:6])[0]
loca = struct.unpack(f'>{ng+1}I', T['loca'][:4 * (ng + 1)]) if longloc else [2 * x for x in struct.unpack(f'>{ng+1}H', T['loca'][:2 * (ng + 1)])]

want = set(range(0x20, 0x7F)) | set(range(0xA0, 0x100)) | {0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026, 0x20AC}
cm = T['cmap']
gid = {}
for i in range(struct.unpack('>H', cm[2:4])[0]):
    p, e, o = struct.unpack('>HHI', cm[4 + i * 8:12 + i * 8])
    if struct.unpack('>H', cm[o:o + 2])[0] != 4:
        continue
    sc = struct.unpack('>H', cm[o + 6:o + 8])[0] // 2
    rd = lambda at: struct.unpack(f'>{sc}H', cm[at:at + 2 * sc])
    end, start, delta, ro = rd(o + 14), rd(o + 16 + 2 * sc), rd(o + 16 + 4 * sc), rd(o + 16 + 6 * sc)
    for c in want:
        for k in range(sc):
            if start[k] <= c <= end[k]:
                if ro[k] == 0:
                    g = (c + delta[k]) & 0xFFFF
                else:
                    at = o + 16 + 6 * sc + 2 * k + ro[k] + 2 * (c - start[k])
                    g = struct.unpack('>H', cm[at:at + 2])[0]
                    g = (g + delta[k]) & 0xFFFF if g else 0
                if g:
                    gid[c] = g
                break

keep, todo = {0}, list(gid.values())
while todo:
    g = todo.pop()
    if g in keep:
        continue
    keep.add(g)
    b = T['glyf'][loca[g]:loca[g + 1]]
    if b and struct.unpack('>h', b[:2])[0] < 0:
        p = 10
        while True:
            fl, sub = struct.unpack('>HH', b[p:p + 4])
            todo.append(sub)
            p += 4 + (4 if fl & 1 else 2) + (2 if fl & 8 else 4 if fl & 0x40 else 8 if fl & 0x80 else 0)
            if not fl & 0x20:
                break

glyf, off = b'', [0]
for g in range(ng):
    if g in keep:
        b = T['glyf'][loca[g]:loca[g + 1]]
        glyf += b + b'\0' * (-len(b) % 4)
    off.append(len(glyf))
T['glyf'], T['loca'] = glyf, struct.pack(f'>{ng+1}I', *off)
h = bytearray(T['head']); h[50:52] = struct.pack('>h', 1); h[8:12] = b'\0' * 4; T['head'] = bytes(h)

codes = sorted(gid)
sc = len(codes) + 1
sr = 2 ** (sc.bit_length() - 1)
sub = struct.pack('>HHHHHHH', 4, 16 + 8 * sc, 0, sc * 2, sr * 2, sr.bit_length() - 1, sc * 2 - sr * 2)
sub += struct.pack(f'>{sc}H', *codes, 0xFFFF) + b'\0\0' + struct.pack(f'>{sc}H', *codes, 0xFFFF)
sub += struct.pack(f'>{sc}H', *[(gid[c] - c) & 0xFFFF for c in codes], 1) + b'\0\0' * sc
T['cmap'] = struct.pack('>HHHHI', 0, 1, 3, 1, 12) + sub
T['post'] = struct.pack('>I', 0x00030000) + T['post'][4:32]
T = {k: v for k, v in T.items() if k in ('head', 'hhea', 'maxp', 'OS/2', 'hmtx', 'cmap', 'loca', 'glyf', 'name', 'post', 'cvt ', 'fpgm', 'prep', 'gasp', 'GPOS')}

def suma(b):
    b += b'\0' * (-len(b) % 4)
    return sum(struct.unpack(f'>{len(b)//4}I', b)) & 0xFFFFFFFF

tags = sorted(T)
pos, dirs, body = 44 + 20 * len(tags), b'', b''
for t in tags:
    z = zlib.compress(T[t], 9)
    z = z if len(z) < len(T[t]) else T[t]
    dirs += struct.pack('>4sIIII', t.encode(), pos + len(body), len(z), len(T[t]), suma(T[t]))
    body += z + b'\0' * (-len(z) % 4)
total = 12 + 16 * len(tags) + sum((len(T[t]) + 3) & ~3 for t in tags)
out = struct.pack('>4sIIHHIHHIIIII', b'wOFF', 0x00010000, pos + len(body), len(tags), 0, total, 1, 0, 0, 0, 0, 0, 0) + dirs + body
open(sys.argv[2], 'wb').write(out)
print(len(keep), 'glifos', len(out) // 1024, 'KB')
