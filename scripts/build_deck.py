#!/usr/bin/env python3
"""Compiles all organized card_bank/**/*.json files into data/deck.js with full 51-diagram auto-linking."""
import collections, json, os, re

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CB_DIR = os.path.join(REPO, "card_bank")
ASSETS_DIR = os.path.join(REPO, "assets")
OUT_JS = os.path.join(REPO, "data", "deck.js")

SUBJ_META = {
    "0610_Bio":     ("0610", "Bio 0610",     "bio"),
    "0620_Chem":    ("0620", "Chem 0620",    "chem"),
    "0625_Phys":    ("0625", "Phys 0625",    "phys"),
    "0478_CS":      ("0478", "CS 0478",      "cs"),
    "0580_Math":    ("0580", "Math 0580",    "math"),
    "0508_Arabic":  ("0508", "Arabic 0544",  "arab"),
    "0500_English": ("0500", "English 0500", "eng"),
    "0470_History": ("0470", "History 0470", "hist"),
}

# Post-finals / external-exam chapters (tucked cleanly under Menu -> Topics until Dec 15+ or 1-tap Add!)
POST_FINALS_CHAPTERS = {
    ("0620", 10),
    ("0625", 5), ("0625", 6),
    ("0478", 5), ("0478", 6),
    ("0610", 19), ("0610", 20), ("0610", 21),
}

def assign_day(subj_code, ch_num, subtopic, idx_in_group, total_in_group):
    if (subj_code, ch_num) in POST_FINALS_CHAPTERS:
        return 14 + (ch_num % 7)  # Post-finals chapters stay tucked under Menu -> Topics until Dec 15+ or 1-tap Add!
    s = str(subtopic)
    if subj_code == "0620":
        # Weekend mastery targets (Ch 1, 3, 4, 5, 6.4, 7, 11, 12.5) all live by Fri/Sat (Days 0-4)!
        if ch_num == 11: return 0
        if ch_num == 4: return 1
        if ch_num == 6: return 1 if s.startswith("6.4") else 2
        if ch_num == 7: return 2 if s.startswith(("7.1", "7.2")) else 3
        if ch_num == 12:
            if s.startswith("12.5"): return 3
            if s.startswith(("12.3", "12.4")): return 6
            return 7
        if ch_num == 5: return 3  # Chemical Energetics ready this weekend!
        if ch_num == 1: return 3  # States of Matter ready this weekend!
        if ch_num == 3: return 4  # Stoichiometry ready Saturday!
        if ch_num == 2: return 8
        if ch_num == 8: return 9
        if ch_num == 9: return 12
        return 13
    if subj_code == "0610":
        # Exact weekend Bio plan: Ch 16 review + Friday (Day 3) Ch 1-2 & Ch 17 basics + Saturday (Day 4) Ch 3-6 & Ch 17.3-17.4!
        if ch_num == 16: return 0
        if ch_num in (1, 2): return 3
        if ch_num == 17: return 3 if s.startswith(("17.1", "17.2")) else 4
        if ch_num in (3, 4, 5, 6): return 4
        if ch_num in (7, 8): return 6
        if ch_num in (9, 10): return 8
        if ch_num in (11, 12, 13): return 10
        if ch_num in (14, 15): return 12
        if ch_num == 18: return 13
        return 14
    if subj_code == "0625":
        # Phys Ch 1, 3, 4 active for weekend mastery!
        if ch_num == 4: return 0
        if ch_num == 1: return 3
        if ch_num == 3: return 4
        if ch_num == 2: return 6
        return 14
    if subj_code == "0478":
        if ch_num in (1, 7, 8): return 1
        if ch_num in (2, 3): return 8
        if ch_num in (4, 9, 10): return 11
        return 14
    if subj_code == "0580":
        if ch_num == 2: return 0 if idx_in_group < total_in_group / 2 else 4
        if ch_num == 3: return 1 if idx_in_group < total_in_group / 2 else 5
        if ch_num == 1: return 2 if idx_in_group < total_in_group / 2 else 7
        if ch_num == 4: return 6 if idx_in_group < total_in_group / 2 else 10
        return 9 if idx_in_group < total_in_group / 2 else 12
    if subj_code == "0508":  # Arabic 0544 Reading: ultra-light 1 new word/day!
        return idx_in_group
    if subj_code == "0500":  # English 0500/AP/SAT: 2–3 new words per week!
        return idx_in_group * 2 + (idx_in_group // 3)
    if subj_code == "0470":  # History KQ1-KQ6 ONLY
        if s == "KQ1": return 0
        if s == "KQ2": return 1
        if s == "KQ3": return 2
        if s == "KQ4": return 3 + min(2, int(idx_in_group * 3 / max(1, total_in_group)))
        if s == "KQ5": return 6 + min(5, int(idx_in_group * 6 / max(1, total_in_group)))
        if s == "KQ6": return 12
        return 12
    return 0

def infer_media(subj_code, ch_num, subtopic, prompt_text, ans_len=0):
    """Attach ONLY our 9 clean raster JPEGs when strictly relevant AND answer is concise (no coded SVGs, no long-answer + photo overload!)."""
    if ans_len > 240:
        return None
    t = prompt_text.lower()
    if subj_code == "0610":
        if ch_num == 16:
            if any(w in t for w in ("insect-pollinated", "anther", "stigma", "sepal", "carpel", "stamen")): return "flower"
            if any(w in t for w in ("placenta", "umbilical")): return "placenta"
        if ch_num == 17 and "meiosis" in t: return "meiosis"
    elif subj_code == "0620":
        if ch_num == 11 and any(w in t for w in ("fractionating", "fractional distillation", "bitumen", "refinery gas")): return "distillation"
        if ch_num == 12 and any(w in t for w in ("chromatography", "baseline", "solvent front", "rf")): return "chromatography"
    elif subj_code == "0625":
        if ch_num == 4:
            if any(w in t for w in ("split-ring", "commutator", "d.c. motor", "dc motor")): return "motor"
            if any(w in t for w in ("fleming", "left-hand rule")): return "fleming"
            if any(w in t for w in ("transformer", "step-up", "step-down", "soft iron core")): return "transformer"
    elif subj_code == "0470":
        if subtopic == "KQ5" and any(w in t for w in ("quarantine", "blockade", "missile crisis", "bay of pigs", "thirteen days")): return "cuba_map"
    return None

# Only raster photo/diagram files (.jpg/.png) — ZERO coded SVG/HTML diagrams!
ASSET_FILES = {}
for fn in sorted(os.listdir(ASSETS_DIR)):
    if fn.endswith((".jpg", ".png")):
        ASSET_FILES[os.path.splitext(fn)[0]] = fn

unified = []
seen_ids = set()
eng_global_idx = 0

for folder in sorted(SUBJ_META.keys()):
    sp = os.path.join(CB_DIR, folder)
    if not os.path.isdir(sp): continue
    subj_code, subj_name, tag = SUBJ_META[folder]
    for fn in sorted(os.listdir(sp)):
        if not fn.endswith(".json"): continue
        ch_m = re.match(r"(?:Ch(\d+)|KQ(\d+))_(.+)\.json", fn)
        if ch_m:
            ch_num = int(ch_m.group(1) or ch_m.group(2))
            prefix = f"KQ{ch_m.group(2)}" if ch_m.group(2) else f"Ch {ch_num}"
            ch_title = f"{prefix}: {ch_m.group(3).replace('_', ' ')}"
        else:
            ch_num = 1
            ch_title = fn.replace(".json", "").replace("_", " ")

        with open(os.path.join(sp, fn), encoding="utf-8") as f:
            raw = json.load(f)
        arr = raw["cards"] if isinstance(raw, dict) and "cards" in raw else raw

        grouped = collections.OrderedDict()
        for c in arr:
            cid = str(c.get("id", "")).strip()
            if not cid: continue
            if cid not in grouped:
                grouped[cid] = {
                    "id": cid, "subj": subj_name, "tag": tag,
                    "ch": ch_title, "sub": str(c.get("subtopic", ch_num)),
                    "trap": bool(c.get("trap", False)),
                    "fc": None, "mcq": None, "init": None,
                }
            g = grouped[cid]
            if c.get("trap"): g["trap"] = True
            if c.get("type") == "flashcard":
                g["fc"] = {"q": c.get("prompt", ""), "a": str(c.get("answer", "")), "why": c.get("why", "")}
            elif c.get("type") == "multiple-choice":
                opts = c.get("options", [])
                ans = c.get("answer", 0)
                if isinstance(opts, list) and len(opts) == 4 and isinstance(ans, int) and 0 <= ans <= 3:
                    g["mcq"] = {"q": c.get("prompt", ""), "opts": opts, "ans": ans, "why": c.get("why", "")}
            if subj_code == "0625" and ch_num == 4:
                g["init"] = {"s": 0.22, "m": 0.40}

        sub_totals = collections.Counter(g["sub"] for g in grouped.values())
        sub_seen = collections.Counter()
        for idx, g in enumerate(grouped.values()):
            if g["id"] in seen_ids:
                g["id"] = f"{subj_code}_{g['id']}"
            seen_ids.add(g["id"])
            if not g["fc"] and not g["mcq"]: continue
            sub_idx = sub_seen[g["sub"]]
            sub_seen[g["sub"]] += 1
            if subj_code == "0508":
                g["day"] = assign_day(subj_code, ch_num, g["sub"], idx, len(grouped))
            elif subj_code == "0500":
                g["day"] = assign_day(subj_code, ch_num, g["sub"], eng_global_idx, 100)
                eng_global_idx += 1
            else:
                g["day"] = assign_day(subj_code, ch_num, g["sub"], sub_idx, sub_totals[g["sub"]])
            txt = (g["fc"]["q"] if g["fc"] else "") + " " + (g["mcq"]["q"] if g["mcq"] else "")
            ans_len = len(re.sub(r"<[^>]*>", "", g["fc"]["a"])) if g["fc"] else 0
            med = infer_media(subj_code, ch_num, g["sub"], txt, ans_len)
            if med and med in ASSET_FILES:
                g["media"] = med
            if not g["init"]: del g["init"]
            g.pop("trap", None)
            if not g["fc"]: del g["fc"]
            if not g["mcq"]: del g["mcq"]
            unified.append(g)

with open(OUT_JS, "w", encoding="utf-8") as f:
    f.write("// Mastery Trainer — Complete Audited CIE 2026-2028 Curriculum Bank\n")
    f.write("window.TRAINER_DECK = ")
    json.dump(unified, f, ensure_ascii=False, separators=(",", ":"))
    f.write(";\n")

by_subj = collections.Counter(c["subj"] for c in unified)
used_media = collections.Counter(c["media"] for c in unified if c.get("media"))
print(f"Compiled {len(unified)} unique concepts ({sum((1 if c.get('fc') else 0)+(1 if c.get('mcq') else 0) for c in unified)} variants)")
print(f"By subject: {dict(sorted(by_subj.items()))}")
print(f"Traps: {sum(1 for c in unified if c.get('trap'))} | Diagram-linked concepts: {sum(used_media.values())} across {len(used_media)}/{len(ASSET_FILES)} asset files")
print(f"data/deck.js size: {os.path.getsize(OUT_JS) // 1024} KB")
