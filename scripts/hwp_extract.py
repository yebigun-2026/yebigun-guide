"""
한글 파일(3종)에서 텍스트를 뽑는 모듈 — 표준 라이브러리만 사용
  - HWPML(XML)  : 국가법령정보센터 '훈령 본문' HWP 저장 형식
  - HWPX(zip)   : 한글 2014+ 기본 형식
  - HWP 5.0(OLE): 기존 바이너리 형식
표는 행 단위로 '셀 | 셀 | 셀' 형태로 바꾸고, 병합된 셀은 내용을 반복해 각 행만 읽어도 뜻이 통하게 합니다.
"""
import html, re, struct, zipfile, zlib
import xml.etree.ElementTree as ET


def kind(path):
    head = open(path, 'rb').read(8)
    if head.startswith(b'<?xml'):
        return 'hwpml'
    if head.startswith(b'PK'):
        return 'hwpx'
    if head.startswith(b'\xd0\xcf\x11\xe0'):
        return 'hwp5'
    return 'unknown'


def clean(t):
    t = t.encode('utf-16', 'surrogatepass').decode('utf-16', 'ignore')
    return re.sub(r'[ \t　]+', ' ', t.replace('\xa0', ' ')).strip()


def grid_to_lines(cells):
    """cells: [(row, col, rowspan, colspan, text)] → ['a | b | c', ...]"""
    if not cells:
        return []
    rows = max(r + rs for r, c, rs, cs, t in cells)
    cols = max(c + cs for r, c, rs, cs, t in cells)
    g = [[''] * cols for _ in range(rows)]
    for r, c, rs, cs, t in cells:
        for i in range(r, min(rows, r + rs)):
            for j in range(c, min(cols, c + cs)):
                g[i][j] = t
    out = []
    for row in g:
        dedup = []
        for v in row:
            if v and (not dedup or dedup[-1] != v):
                dedup.append(v)
        if dedup:
            out.append(' | '.join(dedup))
    return out


# ───────────────────────── HWPX ─────────────────────────
def _local(tag):
    return tag.rsplit('}', 1)[-1]


def _hwpx_text(el):
    """el 안의 글자(표 내부 제외)"""
    parts = []
    for ch in el:
        n = _local(ch.tag)
        if n == 'tbl':
            continue
        if n == 't':
            parts.append(ch.text or '')
            for sub in ch:  # <hp:t> 안의 탭/공백 요소 뒤 텍스트
                parts.append(' ' + (sub.tail or ''))
        else:
            parts.append(_hwpx_text(ch))
    return ''.join(parts)


def _hwpx_block(el, out):
    for ch in el:
        n = _local(ch.tag)
        if n == 'p':
            t = clean(_hwpx_text(ch))
            if t:
                out.append(t)
            _hwpx_tables_in(ch, out)  # 문단 안에 들어 있는 표
        elif n == 'tbl':
            _hwpx_table(ch, out)
        else:
            _hwpx_block(ch, out)


def _hwpx_tables_in(p, out):
    for ch in p:
        n = _local(ch.tag)
        if n == 'tbl':
            _hwpx_table(ch, out)
        elif n in ('run', 'ctrl', 'container'):
            _hwpx_tables_in(ch, out)


def _hwpx_table(tbl, out):
    cells = []
    for tr in tbl:
        if _local(tr.tag) != 'tr':
            continue
        for tc in tr:
            if _local(tc.tag) != 'tc':
                continue
            addr = next((e for e in tc if _local(e.tag) == 'cellAddr'), None)
            span = next((e for e in tc if _local(e.tag) == 'cellSpan'), None)
            r = int(addr.get('rowAddr', 0)) if addr is not None else 0
            c = int(addr.get('colAddr', 0)) if addr is not None else 0
            rs = int(span.get('rowSpan', 1)) if span is not None else 1
            cs = int(span.get('colSpan', 1)) if span is not None else 1
            inner = []
            _hwpx_block(tc, inner)
            cells.append((r, c, rs, cs, ' '.join(inner)))
    out.extend(grid_to_lines(cells))


def hwpx_lines(path):
    z = zipfile.ZipFile(path)
    out = []
    for name in sorted(n for n in z.namelist() if re.match(r'Contents/section\d+\.xml', n)):
        root = ET.fromstring(z.read(name))
        _hwpx_block(root, out)
    return out


# ───────────────────────── HWP 5.0 (OLE) ─────────────────────────
def _ole_streams(d):
    ss = 1 << struct.unpack_from('<H', d, 0x1E)[0]
    mss = 1 << struct.unpack_from('<H', d, 0x20)[0]
    nfat, fdir = struct.unpack_from('<II', d, 0x2C)
    cutoff, fmini, nmini, fdifat, ndifat = struct.unpack_from('<IIIII', d, 0x38)
    sec = lambda i: d[512 + i * ss: 512 + (i + 1) * ss]
    difat = list(struct.unpack_from('<109I', d, 0x4C))
    s = fdifat
    while s < 0xFFFFFFFA and ndifat:
        v = struct.unpack('<%dI' % (ss // 4), sec(s))
        difat += v[:-1]; s = v[-1]; ndifat -= 1
    fat = []
    for f in difat[:nfat]:
        fat += struct.unpack('<%dI' % (ss // 4), sec(f))

    def read(s):
        out, seen = [], 0
        while s < 0xFFFFFFFA and seen < len(fat):
            out.append(sec(s)); s = fat[s]; seen += 1
        return b''.join(out)

    dirs = read(fdir)
    ents = []
    for i in range(len(dirs) // 128):
        e = dirs[i * 128:(i + 1) * 128]
        nl = struct.unpack_from('<H', e, 64)[0]
        ents.append({'name': e[:max(nl - 2, 0)].decode('utf-16le', 'ignore'), 'st': struct.unpack_from('<I', e, 116)[0], 'sz': struct.unpack_from('<I', e, 120)[0], 'typ': e[66]})
    ministream = read(ents[0]['st'])
    mf = read(fmini) if nmini else b''
    minifat = list(struct.unpack('<%dI' % (len(mf) // 4), mf)) if mf else []

    def stream(e):
        if e['sz'] < cutoff:
            out, s = b'', e['st']
            while s < 0xFFFFFFFA and s < len(minifat):
                out += ministream[s * mss:(s + 1) * mss]; s = minifat[s]
            return out[:e['sz']]
        return read(e['st'])[:e['sz']]

    return {e['name']: stream(e) for e in ents if e['typ'] == 2}


def _para_text(t):
    out, i = bytearray(), 0
    while i + 1 < len(t):
        ch = struct.unpack_from('<H', t, i)[0]
        if ch < 32:
            if ch in (0, 10, 13) or 24 <= ch <= 31:
                i += 2
            else:
                if ch == 9:
                    out += b' \x00'
                i += 16
        else:
            out += t[i:i + 2]; i += 2
    # 한자·특수문자의 서로게이트 쌍도 올바르게 복원 (짝이 없는 것은 버림)
    return bytes(out).decode('utf-16le', errors='ignore')


def hwp5_lines(path):
    st = _ole_streams(open(path, 'rb').read())
    comp = struct.unpack_from('<I', st['FileHeader'], 36)[0] & 1
    secs = sorted((k for k in st if re.match(r'Section\d+$', k)), key=lambda k: int(k[7:]))
    out = []
    for k in secs:
        data = st[k]
        if comp:
            data = zlib.decompress(data, -15)
        recs, p = [], 0
        while p + 4 <= len(data):
            h = struct.unpack_from('<I', data, p)[0]; p += 4
            tag, lvl, size = h & 0x3FF, (h >> 10) & 0x3FF, (h >> 20) & 0xFFF
            if size == 0xFFF:
                size = struct.unpack_from('<I', data, p)[0]; p += 4
            recs.append((tag, lvl, data[p:p + size])); p += size
        _hwp5_walk(recs, 0, len(recs), out)
    return out


def _hwp5_walk(recs, i, end, out):
    """recs[i:end] 를 순회하며 문단/표를 out 에 추가"""
    while i < end:
        tag, lvl, body = recs[i]
        if tag == 67:  # PARA_TEXT
            t = clean(_para_text(body))
            if t:
                out.append(t)
            i += 1
        elif tag == 71 and body[:4] == b' lbt':  # CTRL_HEADER 'tbl '
            j = i + 1
            while j < end and recs[j][1] > lvl:
                j += 1
            out.extend(_hwp5_table(recs[i + 1:j]))
            i = j
        else:
            i += 1


def _hwp5_table(recs):
    nrows = ncols = 0
    for tag, lvl, body in recs:
        if tag == 77 and len(body) >= 8:  # TABLE
            nrows, ncols = struct.unpack_from('<HH', body, 4)
            break
    cell_lvl = min((lvl for tag, lvl, b in recs if tag == 72), default=None)
    cells, cur, buf = [], None, []
    idx = [k for k, (tag, lvl, b) in enumerate(recs) if tag == 72 and lvl == cell_lvl]
    for n, k in enumerate(idx):
        body = recs[k][2]
        addr = None
        for off in (8, 6):
            if len(body) >= off + 8:
                c, r, cs, rs = struct.unpack_from('<HHHH', body, off)
                if (not ncols or c < ncols) and (not nrows or r < nrows) and 1 <= cs <= 64 and 1 <= rs <= 256:
                    addr = (r, c, rs, cs); break
        stop = idx[n + 1] if n + 1 < len(idx) else len(recs)
        inner = []
        _hwp5_walk(recs, k + 1, stop, inner)
        if addr:
            cells.append((*addr, ' '.join(inner)))
    return grid_to_lines(cells)


# ───────────────────────── HWPML ─────────────────────────
def hwpml_lines(path):
    s = open(path, encoding='utf-8', errors='replace').read()
    body = s[s.find('<BODY'):]
    body = re.sub(r'<BINDATASTORAGE.*', '', body, flags=re.S)
    lines = []
    for p in re.findall(r'<P[ >].*?</P>', body, flags=re.S):
        t = ''.join(re.findall(r'<CHAR[^>]*>(.*?)</CHAR>', p, flags=re.S))
        t = clean(html.unescape(re.sub(r'<[^>]+>', '', t)))
        if '<PICTURE' in p:
            t = (t + ' [그림]').strip()
        if t:
            lines.append(t)
    return lines


def hwpml_title(path):
    s = open(path, encoding='utf-8', errors='replace').read(4000)
    m = re.search(r'<TITLE>(.*?)</TITLE>', s)
    return html.unescape(m.group(1)).strip() if m else ''


def extract_lines(path):
    k = kind(path)
    if k == 'hwpml':
        return hwpml_lines(path)
    if k == 'hwpx':
        return hwpx_lines(path)
    if k == 'hwp5':
        return hwp5_lines(path)
    raise ValueError(f'지원하지 않는 형식: {path}')
