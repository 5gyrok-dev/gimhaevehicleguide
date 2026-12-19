#!/usr/bin/env python3
"""검수표.xlsx -> src/vehicle-guide/{ko,en,zh,vi,uz}.ts + entries.ts
글자는 엑셀 칸 그대로 옮긴다(앞뒤 공백 포함 수정 없음). 유일한 예외는 ERRATA.
사용: python3 scripts/vehicle-guide-from-sheet.py <검수표.xlsx> [--check]
"""
import json, sys, pathlib, openpyxl

CHAPTERS = {1, 2, 3, 4, 5, 6, 7, 8}
# 아래 두 목록은 화면 배치용 표시일 뿐, 글자는 바꾸지 않는다.
# 과태료·가산세 등 불이익을 알리는 ※ 줄과 그에 딸린 ☞ 줄 → 연한 빨간 카드
WARN = {"1.12", "1.13", "1.14", "1.32", "1.33", "1.34", "2.06", "2.13", "3.08", "4.06"}
# 책자에서 앞 항목과 같은 단계의 새 굵은 항목 → 새 카드로 시작
SECTION = {"7.04", "7.08"}
LANGS = ["ko", "en", "zh", "vi", "uz"]
# 책자 정오표 적용 (id, lang, 책자 표기, 화면 표기)
ERRATA = [("7.03", "uz", "0,12%", "1,2%")]
OUT = pathlib.Path(__file__).resolve().parent.parent / "src" / "vehicle-guide"

def build(path):
    ws = openpyxl.load_workbook(path)["검수표"]
    texts = {l: {} for l in LANGS}; entries = []
    for r in ws.iter_rows(min_row=2, values_only=True):
        if r[0] is None: continue
        id_ = str(r[0]); ch = int(r[1])
        if not (id_.endswith(".00") or ch in CHAPTERS): continue
        name = str(r[2]); ko = str(r[4] or "")
        kind = "title" if id_.endswith(".00") and ch else "preface" if ch == 0 else "contact" if name.startswith("문의") else "heading" if name.endswith("제목") else "row" if " | " in ko else "note" if ko.startswith("※") else "item"
        entry = {"id": id_, "chapter": ch, "name": name, "pages": [int(p) for p in str(r[3]).split("/")], "kind": kind}
        if id_ in WARN: entry["warn"] = True
        if id_ in SECTION: entry["section"] = True
        entries.append(entry)
        for l, v in zip(LANGS, r[4:9]):
            if v is None or str(v).startswith("(없음"): continue  # 그 언어 책자에 없는 줄
            v = str(v)
            for eid, el, printed, shown in ERRATA:
                if (eid, el) == (id_, l):
                    assert printed in v; v = v.replace(printed, shown)
            texts[l][id_] = v
    files = {}
    for l in LANGS:
        body = "".join(f"  {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)},\n" for k, v in texts[l].items())
        note = "".join(f"// 책자 정오표 적용: {eid} — 책자 \"{p}\" → 화면 \"{s}\"\n" for eid, el, p, s in ERRATA if el == l and eid in texts[l])
        files[f"{l}.ts"] = f"// 자동 생성 파일 — 손으로 고치지 않는다. 원문: 검수표.xlsx ({l.upper()} 칸 그대로)\n{note}const text: Record<string, string> = {{\n{body}}};\nexport default text;\n"
    rows = "".join(f"  {json.dumps(e, ensure_ascii=False)},\n" for e in entries)
    files["entries.ts"] = ("// 자동 생성 파일 — 손으로 고치지 않는다. 원문: 검수표.xlsx\n"
        "/** heading: 표·묶음의 제목, row: \" | \"로 칸이 나뉜 표 줄, note: ※ 줄 */\n"
        "export type EntryKind = 'preface' | 'title' | 'heading' | 'item' | 'row' | 'note' | 'contact';\n"
        "/** pages: 책자 쪽수 [KO, EN, ZH, VI, UZ] */\n"
        "/** warn: 불이익 안내(빨간 카드), section: 새 카드로 시작 — 배치용 표시 */\n"
        "export type Entry = { id: string; chapter: number; name: string; pages: number[]; kind: EntryKind; warn?: true; section?: true };\n"
        f"export const entries: Entry[] = [\n{rows}];\n"
        f"/** 책자 정오표 적용 */\nexport const errata: {{ id: string; lang: string; printed: string; shown: string }}[] = {json.dumps([dict(id=a, lang=b, printed=c, shown=d) for a, b, c, d in ERRATA], ensure_ascii=False)};\n")
    return files

files = build(sys.argv[1])
if "--check" in sys.argv:
    bad = [n for n, c in files.items() if not (OUT / n).exists() or (OUT / n).read_text(encoding="utf-8") != c]
    print("불일치:", bad) if bad else print("OK — 데이터 파일이 검수표와 한 글자도 다르지 않음:", ", ".join(files))
    sys.exit(1 if bad else 0)
for n, c in files.items(): (OUT / n).write_text(c, encoding="utf-8")
print("written", list(files))
