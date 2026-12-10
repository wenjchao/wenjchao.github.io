#!/bin/sh
# Remakes every form of the handout, places the names, and builds 講義.html.   usage: sh src/make_all.sh
cd "$(dirname "$0")/.." || exit 1
PY=~/Courses/.ecloud-venv/bin/python
for g in src/make_*.py; do python3 "$g" || exit 1; done
$PY ../草稿_v0.8.0/src/place_names.py forms/0.2.json forms/0.3.json forms/0.4.json forms/1_cut.json forms/1_route.json forms/2.1_thioester.json $(ls forms/2.4_tpp.json forms/2.4_lipoamide.json forms/2.6_fad.json forms/3_citrate_synthase.json 2>/dev/null) | grep placed
python3 src/make_2_6_fad.py names            # FAD's words are placed by hand
python3 src/make_3_citrate_synthase.py names    # one name in ② is placed by hand
python3 src/build_handout.py
