#!/usr/bin/env python3
"""검수표.xlsx -> src/vehicle-guide/{ko,en,zh,vi,uz}.ts + entries.ts
글자는 엑셀 칸 그대로 옮긴다(앞뒤 공백 포함 수정 없음). 유일한 예외는 ERRATA.
사용: python3 scripts/vehicle-guide-from-sheet.py <검수표.xlsx> [--check]
"""
import json, sys, pathlib, openpyxl

CHAPTERS = {4}  # 1단계: 4장만. 2단계에서 {1,...,8}로 넓힌다.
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
        kind = "title" if id_.endswith(".00") and ch else "preface" if ch == 0 else "contact" if name.startswith("문의") else "note" if ko.startswith("※") else "item"
        entries.append({"id": id_, "chapter": ch, "name": name, "pages": [int(p) for p in str(r[3]).split("/")], "kind": kind})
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
        "export type EntryKind = 'preface' | 'title' | 'item' | 'note' | 'contact';\n"
        "/** pages: 책자 쪽수 [KO, EN, ZH, VI, UZ] */\n"
        "export type Entry = { id: string; chapter: number; name: string; pages: number[]; kind: EntryKind };\n"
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
