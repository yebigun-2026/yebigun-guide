"""
훈령 폴더(본문 + 별표 + 별지 HWP) → 검색용 조항 데이터(JSON) 변환기

사용법 (hidden-benefits 폴더에서):
    python scripts/build_regulations.py            (기본: data-src/훈령 → src/data/regulations.json)

- 표준 라이브러리만 사용합니다 (추가 설치 불필요).
- 폴더 구조 예:
    훈령/
      예비군 교육훈련 훈령/
        예비군 교육훈련 훈령(국방부훈령)(제3216호)(20261014).hwp   ← 본문 (국가법령정보센터 HWP 저장)
        [별표 3] 예비군훈련 유형 및 ...(제8조 관련)(예비군 교육훈련 훈령).hwp
        [별지 4] 개인 사유서(제24조 관련)(예비군 교육훈련 훈령).hwp
- 훈령이 개정되면 새 파일로 바꾸고 다시 실행하면 됩니다.
"""
import json, os, re, sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from hwp_extract import extract_lines, hwpml_title, kind  # noqa: E402

HERE = os.path.dirname(os.path.abspath(__file__))
LOGO_PICS = 3        # 본문 앞부분 로고 이미지 개수 (법제처/국가법령정보센터)
MAX_CHUNK = 900      # 이보다 긴 조문은 항(①②…) → 호(1. 2. …) 단위로 나눔
MAX_ANNEX = 1200     # 별표·별지 조각 최대 길이

ART = re.compile(r'^제(\d+)조(?:의(\d+))?\s*\(([^)]*)\)\s*(.*)')
HANG = re.compile(r'^[①②③④⑤⑥⑦⑧⑨⑩⑪⑫⑬⑭⑮⑯⑰⑱⑲⑳]')
ANNEX = re.compile(r'\[(별표|별지)\s*(\d+)\]\s*(.+?)\((예비군[^()]*훈령)\)\.hwp$')


def short_name(title):
    return title.replace('예비군 ', '').replace(' 훈령', '').replace('에 관한', '')


def apply_tables(title, lines):
    """본문 안의 표 이미지([그림]) 자리에 table_overrides.json 의 텍스트를 넣음"""
    overrides = json.load(open(os.path.join(HERE, 'table_overrides.json'), encoding='utf-8')).get(title, [])
    out, pic = [], 0
    for ln in lines:
        if '[그림]' in ln:
            pic += 1
            ln = ln.replace('[그림]', '').strip()
            k = pic - LOGO_PICS - 1
            if 0 <= k < len(overrides):
                ln = (ln + ' ' + overrides[k]).strip()
        if ln:
            out.append(ln)
    return out


def split_long(lines, limit, head=None):
    """줄 목록을 limit 글자 안팎으로 나눔. head 가 있으면 두 번째 조각부터 앞에 붙임"""
    pieces, cur = [], []
    for ln in lines:
        if cur and len('\n'.join(cur)) + len(ln) > limit:
            pieces.append(cur)
            cur = [head + ' (계속)'] if head else []
        cur.append(ln)
    if cur:
        pieces.append(cur)
    return pieces


def parse_body(title, lines):
    short = short_name(title)
    chap = sec = ''
    arts, cur = [], None
    for ln in lines:
        if re.match(r'^제\d+장', ln):
            chap, sec, cur = re.sub(r'\s+', ' ', ln), '', None
            continue
        if re.match(r'^제\d+절', ln):
            sec, cur = re.sub(r'\s+', ' ', ln), None
            continue
        if ln.startswith('부칙'):
            break
        m = ART.match(ln)
        if m:
            no = f"제{m.group(1)}조" + (f"의{m.group(2)}" if m.group(2) else '')
            first = m.group(4).strip()
            cur = {'no': no, 'title': m.group(3).strip(), 'chapter': chap, 'section': sec, 'lines': [first] if first else []}
            arts.append(cur)
        elif cur:
            cur['lines'].append(ln)

    # 목차(제목만 있는 줄)와 본문이 같은 조번호로 두 번 나오므로 내용이 있는 마지막 것을 사용
    best = {}
    for a in arts:
        if a['lines']:
            best[a['no']] = a
    chunks = []
    for a in best.values():
        if a['title'].startswith('삭제'):
            continue
        full = '\n'.join(a['lines'])
        groups, g = [], []
        if len(full) > MAX_CHUNK:
            for ln in a['lines']:
                if HANG.match(ln) and g:
                    groups.append(g); g = []
                g.append(ln)
            groups.append(g)
        else:
            groups = [a['lines']]
        split = []
        for gl in groups:
            if len('\n'.join(gl)) <= MAX_CHUNK * 1.5:
                split.append(gl)
                continue
            head, piece = gl[0], [gl[0]]
            for ln in gl[1:]:
                if len('\n'.join(piece)) + len(ln) > MAX_CHUNK and re.match(r'^\d+\.', ln) and len(piece) > 1:
                    split.append(piece); piece = [head + ' (계속)']
                piece.append(ln)
            split.append(piece)
        for i, gl in enumerate(split):
            chunks.append({
                'id': f"{short}-{a['no']}" + (f"-{i+1}" if len(split) > 1 else ''),
                'doc': title, 'docShort': short, 'type': 'article',
                'no': a['no'], 'hang': gl[0][0] if HANG.match(gl[0]) else '',
                'title': a['title'], 'chapter': a['chapter'], 'section': a['section'],
                'text': '\n'.join(gl),
            })
    return chunks


def parse_annex(path, rel):
    m = ANNEX.search(rel.replace(os.sep, '/'))
    if not m:
        return None, []
    kind_, num, name, doc = m.group(1), m.group(2), m.group(3).strip(), m.group(4)
    ref = re.search(r'\((제[\d조의 ,]+관련[^)]*)\)\s*$', name)
    title = re.sub(r'\s*\((제[\d조의 ,]+관련[^)]*)\)\s*$', '', name).strip()
    if title.startswith('삭제'):
        return doc, []
    lines = extract_lines(path)
    # 앞의 '[별표 3]' / 제목 줄은 메타데이터로 대신함
    lines = [ln for ln in lines if not re.match(r'^\[(별표|별지)\s*\d+', ln)]
    if lines and title.replace(' ', '') in lines[0].replace(' ', ''):
        lines = lines[1:]
    if len('\n'.join(lines)) < 30:
        return doc, []
    short = short_name(doc)
    head = f'[{kind_} {num}] {title}'
    pieces = split_long(lines, MAX_ANNEX, head)
    return doc, [{
        'id': f'{short}-{kind_}{num}' + (f'-{i+1}' if len(pieces) > 1 else ''),
        'doc': doc, 'docShort': short, 'type': 'annex' if kind_ == '별표' else 'form',
        'no': f'{kind_} {num}', 'hang': '',
        'title': title + (' (서식)' if kind_ == '별지' else ''),
        'chapter': ref.group(1) if ref else '', 'section': '',
        'text': '\n'.join(p),
    } for i, p in enumerate(pieces)]


def main():
    src = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, '..', 'data-src', '훈령')
    dst = sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, '..', 'src', 'data', 'regulations.json')
    files = []
    for r, _, fs in os.walk(src):
        for f in fs:
            if f.lower().endswith('.hwp') or f.lower().endswith('.hwpx'):
                files.append(os.path.join(r, f))
    docs, chunks, annex_count = {}, [], {}
    # 1) 본문
    for path in sorted(files):
        if '국방부훈령' not in os.path.basename(path) or kind(path) != 'hwpml':
            continue
        title = hwpml_title(path)
        if title in docs:
            continue  # 같은 훈령 본문이 여러 곳에 있으면 처음 것만
        c = parse_body(title, apply_tables(title, extract_lines(path)))
        f = os.path.basename(path)
        no = re.search(r'제(\d+)호', f)
        date = re.search(r'\((\d{8})\)', f)
        docs[title] = {'title': title, 'number': f'국방부훈령 제{no.group(1)}호' if no else '', 'date': date.group(1) if date else '', 'articles': len(c), 'annexes': 0}
        chunks += c
    # 2) 별표 · 별지
    for path in sorted(files):
        if '국방부훈령' in os.path.basename(path):
            continue
        try:
            doc, c = parse_annex(path, os.path.relpath(path, src))
        except Exception as e:  # 깨진 파일은 건너뜀
            print(f'건너뜀: {os.path.relpath(path, src)} ({e})')
            continue
        if doc in docs and c:
            docs[doc]['annexes'] += 1
            chunks += c
    json.dump({'docs': list(docs.values()), 'chunks': chunks}, open(dst, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    for d in docs.values():
        print(f"{d['title']}: 본문 조각 {d['articles']}개, 별표·별지 {d['annexes']}개")
    print(f'저장: {dst} (총 {len(chunks)}개 조각)')


if __name__ == '__main__':
    main()
