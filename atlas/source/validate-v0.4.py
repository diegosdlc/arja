"""Validate the exported Azgaar json-full for the Arja v0.4 atlas."""
import json, sys, collections
d = json.load(open(sys.argv[1], encoding="utf-8"))
p = d["pack"]
cells = p["cells"]
features = {f["i"]: f for f in p["features"] if f}
rivers = {r["i"]: r for r in p["rivers"]}
assert d["mapCoordinates"]["lonT"] == 360
assert d["mapCoordinates"]["latT"] == 180
for c, (_, y) in zip(d["grid"]["cells"], d["grid"]["points"]):
    if y < 1024 * .03 or y > 1024 * .97:
        assert c["h"] >= 20
for i, r in rivers.items():
    assert all(b in cells[a]["c"] for a, b in zip(r["cells"], r["cells"][1:])), i
    seen = set()
    cur = i
    while rivers[cur]["parent"] != cur:
        assert cur not in seen, i
        seen.add(cur)
        cur = rivers[cur]["parent"]
    assert features[cells[rivers[cur]["cells"][-1]]["f"]]["type"] == "ocean", i
for f in features.values():
    if f["type"] == "lake":
        r = rivers[f["outlet"]]
        assert f["height"] >= cells[r["cells"][1]]["h"], f["i"]
for i in [1, 2]:
    r = rivers[i]
    assert r["lock"] and r["parent"] == i
    assert all(cells[a]["h"] >= cells[b]["h"] for a, b in zip(r["cells"], r["cells"][1:]))
assert set(rivers[1]["cells"]).isdisjoint(rivers[2]["cells"])
assert cells[rivers[1]["cells"][-1]]["p"][0] > 1024
assert cells[rivers[2]["cells"][-1]]["p"][0] < 1024
assert len([m for m in p["markers"] if m["type"] == "islas-flotantes" and "isla-flotante" in m["tags"]]) == 8
print(collections.Counter(f["type"] for f in features.values()))
print(len(rivers), "river segments; all checks passed")
