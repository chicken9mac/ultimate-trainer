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
    "APWH_Unit1":   ("APWH", "AP World",     "apwh"),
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
        # THIS WEEK (Days 0-5): High-level weak spots ONLY -> Ch 12.5, Ch 7, Ch 4, Ch 6.4, Ch 11 (Organic), Ch 5 (Energetics)!
        # NEXT WEEK (Days 7-12): Solidify basics -> Ch 1, Ch 2, Ch 3, Ch 6.1-6.3, Ch 8 (Periodic Table), Ch 9 (Metals), Ch 12.1-12.4!
        if ch_num == 11: return 0
        if ch_num == 4: return 1
        if ch_num == 6: return 1 if s.startswith("6.4") else 9
        if ch_num == 7: return 2 if s.startswith(("7.1", "7.2")) else 3
        if ch_num == 12:
            if s.startswith("12.5"): return 3
            return 12
        if ch_num == 5: return 3  # Chemical Energetics active this week!
        if ch_num == 1: return 7  # Next week: solidify basics
        if ch_num == 2: return 8  # Next week: solidify basics
        if ch_num == 3: return 9  # Next week
        if ch_num == 8: return 10 # Next week: Periodic Table
        if ch_num == 9: return 11 # Next week: Metals
        return 13
    if subj_code == "0610":
        # THIS WEEK: Bio Ch 1-6 (Fri Ch 1-2, Sat Ch 3-6) + ongoing Ch 16 reviews; Ch 7-15, 17-18 next week!
        if ch_num == 16: return 0
        if ch_num in (1, 2): return 3
        if ch_num in (3, 4, 5, 6): return 4
        if ch_num in (7, 8, 17): return 6
        if ch_num in (9, 10): return 8
        if ch_num in (11, 12, 13): return 10
        if ch_num in (14, 15): return 12
        if ch_num == 18: return 13
        return 14
    if subj_code == "0625":
        # THIS WEEK: ALL of Phys Ch 1-4 active (get every concept down now, then review over time)!
        if ch_num == 4: return 0
        if ch_num == 1: return 3
        if ch_num == 2: return 3
        if ch_num == 3: return 4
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
    if subj_code == "APWH":  # AP World Unit 1 (1200-1450): gentle 4/day during Finals (Dec 4-14, Days 3-13), then full rollout Dec 15-27 (Days 14-26) for total long-term lock-in by Dec 31!
        if idx_in_group < 44:
            return 3 + (idx_in_group // 4)
        rem_idx = idx_in_group - 44
        rem_tot = max(1, total_in_group - 44)
        return 14 + min(12, int(rem_idx * 13 / rem_tot))
    return 0

# Exact curated card-ID whitelist: ONLY attach a verified textbook/exam diagram when the visual
# genuinely teaches a labeled structure, ray diagram, graph, or apparatus (ZERO substring accidents or fluff!).
MEDIA_BY_ID = {
    # Bio 0610
    "0610_16_13": "flower",
    "0610_16_14": "flower",
    "0610_16_15": "flower",
    "0610_16_34": "placenta",
    "0610_17_14": "meiosis",
    "0610_17_15": "meiosis",
    "bio_0610_6.2_leaf_layers_order": "leaf_section",
    "bio_0610_6.2_leaf_palisade_mesophyll": "leaf_section",
    "bio_0610_6.2_leaf_spongy_mesophyll": "leaf_section",
    "bio_0610_6.2_leaf_guard_cells_stomata": "leaf_section",
    # Chem 0620
    "chem_0620_5.1_endo_diagram_levels": "energy_profile",
    "chem_0620_5.1_endo_diagram_arrows": "energy_profile",
    "chem_0620_5.1_trap_catalyst_pathway_diagram": "energy_profile",
    "chem_0620_11.3_fractional_distillation_principle": "distillation",
    "chem_0620_11.3_fractional_distillation_trends": "distillation",
    "chem_0620_12.3_chromatography_pencil_baseline": "chromatography",
    "chem_0620_12.3_chromatography_rf_formula": "chromatography",
    # Phys 0625
    "phys_0625_3.1_wavelength_amplitude": "wave_graph",
    "phys_0625_3.1_trap_graph_lambda_vs_T": "wave_graph",
    "phys_0625_3.2_refraction_direction": "refraction",
    "phys_0625_3.2_snells_law": "refraction",
    "phys_0625_3.2_converging_lens_cases": "lens_ray",
    "phys_0625_4.5_dc_motor_turning": "motor",
    "phys_0625_4.5_dc_motor_commutator": "motor",
    "phys_0625_4.5_flemings_lhr": "fleming",
    "phys_0625_4.5_transformer_construction": "transformer",
    "phys_0625_4.5_transformer_operation": "transformer",
}

def infer_media(cid):
    """Attach ONLY our 14 verified textbook raster diagrams to the exact visual cards that genuinely need them."""
    return MEDIA_BY_ID.get(cid)

# Only raster photo/diagram files (.jpg/.png) — ZERO coded SVG/HTML diagrams!
ASSET_FILES = {}
for fn in sorted(os.listdir(ASSETS_DIR)):
    if fn.endswith((".jpg", ".png")):
        ASSET_FILES[os.path.splitext(fn)[0]] = fn

unified = []
seen_ids = set()
eng_global_idx = 0
apwh_global_idx = 0

# Pre-count total APWH Unit 1 unique concepts so Dec 4-14 (4/day) + Dec 15-27 (full sweep) distributes cleanly!
apwh_total_concepts = 0
apwh_dir = os.path.join(CB_DIR, "APWH_Unit1")
if os.path.isdir(apwh_dir):
    for fn in sorted(os.listdir(apwh_dir)):
        if not fn.endswith(".json"): continue
        with open(os.path.join(apwh_dir, fn), encoding="utf-8") as f:
            raw = json.load(f)
        arr = raw["cards"] if isinstance(raw, dict) and "cards" in raw else raw
        apwh_total_concepts += len({str(c.get("id", "")).strip() for c in arr if str(c.get("id", "")).strip()})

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
            elif subj_code == "APWH":
                g["day"] = assign_day(subj_code, ch_num, g["sub"], apwh_global_idx, max(1, apwh_total_concepts))
                apwh_global_idx += 1
            else:
                g["day"] = assign_day(subj_code, ch_num, g["sub"], sub_idx, sub_totals[g["sub"]])
            med = infer_media(g["id"])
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
