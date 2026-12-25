import json
JUP = {"kind": "jupiter", "seed": 7}
def sh(a, b, els, cam=None, **kw):
    d = {"start": a, "end": b, "els": els}
    cam and d.update(cam=cam)
    d.update(kw)
    return d
def rel(a, t): return round(t - a, 2)
shots = []

# 1 HOOK 0 -> 12.4  "Picture this... How bad can it be?"
a, b = 0, 12.4
shots.append(sh(a, b, [
  {"type": "sun", "x": 60, "y": 1000, "r": 30},
  {"type": "planet", **JUP, "x": 1300, "y": 560, "r": 420, "light": 2.6, "spin": .05},
  {"type": "astronaut", "x": 520, "y": 640, "s": 48, "vx": 12, "rot": .35},
  {"type": "you", "x": 545, "y": 600, "lx": 330, "ly": 390, "t0": .34},
  {"type": "title", "text": "JUPITER", "sub": "5TH PLANET FROM THE SUN · GAS GIANT", "t0": 1.5, "dur": 3.8},
  {"type": "caption", "text": "it has *no surface*", "t0": rel(a, 7.16), "dur": 3.4},
  {"type": "caption", "text": "nothing down there to *hit* you", "t0": rel(a, 8.98), "dur": 3.0}],
  {"zoomFrom": 1, "zoomTo": 1.12, "fx": .62}))

# 2 THE BREAK 12.82 -> 17.24  dosimeter ticks
a, b = 12.82, 17.24
shots.append(sh(a, b, [
  {"type": "planet", **JUP, "x": 960, "y": 700, "r": 700, "light": 2.4, "spin": .04},
  {"type": "astronaut", "x": 800, "y": 420, "s": 80, "vy": 40, "spin": .5},
  {"type": "flash", "dur": .18, "a": .45, "t0": .05},
  {"type": "scan", "text": "SOMETHING IS TICKING", "t0": .4, "dur": 3.4},
  {"type": "caption", "text": "your dosimeter starts *ticking*", "t0": rel(a, 13.38), "dur": 2.3},
  {"type": "pill", "text": "IT NEVER TICKS AT HOME", "tone": "red", "x": .5, "y": .18, "t0": rel(a, 15.44)}],
  {"zoomFrom": 1.0, "zoomTo": 1.08}))

# 3 THE QUESTION 17.34 -> 19.24
a, b = 17.34, 19.24
shots.append(sh(a, b, [
  {"type": "planet", **JUP, "x": 960, "y": 1500, "r": 1100, "light": 2.2, "spin": .03},
  {"type": "astronaut", "x": 960, "y": 400, "s": 100, "spin": .9, "vy": 30},
  {"type": "big", "text": "WHAT KILLS YOU FIRST?", "size": 110, "y": .16, "tone": "yellow", "t0": .2}],
  {"zoomFrom": 1.0, "zoomTo": 1.1, "fy": .4}))

# 4 KILLER #1 RADIATION 19.28 -> 34.3
a, b = 19.28, 34.3
shots.append(sh(a, b, [
  {"type": "planet", **JUP, "x": 400, "y": 560, "r": 500, "light": 2.6, "spin": .04},
  {"type": "astronaut", "x": 1180, "y": 380, "s": 70, "spin": .4},
  {"type": "chapter", "n": "KILLER #1", "text": "THE RADIATION", "dur": .9},
  {"type": "caption", "text": "an *invisible fence*", "t0": rel(a, 23.52), "dur": 2.6},
  {"type": "radar", "label": "JUPITER'S BELTS", "x": .66, "y": .48, "r": 210,
   "blips": [{"x": -.35, "y": -.25, "label": "IO ORBIT", "red": True},
             {"x": .4, "y": .35, "red": True},
             {"x": -.1, "y": .55, "label": "YOU", "red": True}], "t0": rel(a, 22.3)},
  {"type": "counter", "label": "LETHAL DOSES PER DAY", "from": 0, "to": 10, "unit": "×",
   "x": .05, "y": .08, "t0": rel(a, 26.7), "t1": 1.5},
  {"type": "tag", "text": "ONE WIDELY CITED ESTIMATE", "x": .05, "y": .17, "t0": rel(a, 27.6)},
  {"type": "doc", "org": "NASA · JUNO PROGRAM", "title": "SHIELDING APPLICATION",
   "fields": [["VAULT", "TITANIUM"], ["APPLICANT", "YOU"], ["MATERIAL", "FABRIC"]],
   "stamp": "DENIED", "stampAt": 13.2, "stampTone": "red",
   "x": .5, "y": .52, "w": 560, "h": 430, "rot": -.03, "t0": rel(a, 29.6)},
  {"type": "caption", "text": "you wore a *fabric* suit", "y": .86, "t0": rel(a, 32.6), "dur": 2.2}],
  {"zoomFrom": 1.0, "zoomTo": 1.06}))

# 5 KILLER #2 THE CLOUDS 34.68 -> 48.5
a, b = 34.68, 48.5
shots.append(sh(a, b, [
  {"type": "descent", "sky": ["#e6cfa3", "#9c6a2e"], "cols": ["#f0ddb4", "#cf9f5e", "#9c6a2e"],
   "speed": 620, "rain": "#f5f0e0"},
  {"type": "astronaut", "x": 1420, "y": 640, "s": 110, "spin": .6, "rot": -.3},
  {"type": "chapter", "n": "KILLER #2", "text": "THE CLOUDS", "dur": .9},
  {"type": "thermo", "from": 20, "to": -145, "min": -150, "max": 40, "label": "CLOUD-TOP TEMPERATURE",
   "x": .12, "y": .8, "t0": rel(a, 36.84), "t1": 2.2},
  {"type": "counter", "label": "WIND AT THE CLOUD TOPS", "from": 0, "to": 400, "unit": "km/h",
   "x": .05, "y": .08, "t0": rel(a, 40.5), "t1": 1.7},
  {"type": "evidence", "src": "media/PIA21772.jpg", "credit": "NASA/JPL · Juno",
   "tag": "REAL JUPITER CLOUDS · JUNO, 2017", "x": .5, "y": .45, "w": 780, "h": 540,
   "t0": rel(a, 43.58), "dur": 4.6, "zoom": .1, "rot": .015},
  {"type": "caption", "text": "colder than the *South Pole*", "y": .88, "t0": rel(a, 43.98), "dur": 2.8},
  {"type": "stamp", "text": "NOT A BEACH", "tone": "yellow", "x": .3, "y": .2, "rot": .1,
   "t0": rel(a, 46.08)}],
  {"zoomFrom": 1.0, "zoomTo": 1.08, "shake": 2}))

# 6 THE TRAP 48.68 -> 65.8
a, b = 48.68, 65.8
shots.append(sh(a, b, [
  {"type": "descent", "sky": ["#6b3d18", "#1c0c04"], "cols": ["#8a5524", "#5c3212", "#2a1206"],
   "speed": 900},
  {"type": "astronaut", "x": 480, "y": 520, "s": 100, "spin": 1.8, "vy": 160, "rot": .5},
  {"type": "big", "text": "NOT SOFT", "sub": "THE RULE WAS THE TRAP", "size": 140, "y": .26,
   "tone": "yellow", "t0": rel(a, 51.02)},
  {"type": "gauge", "label": "AIR PRESSURE (EARTH = 1×)", "from": 0, "to": 100, "max": 120,
   "unit": "×", "x": .5, "y": .58, "r": 170, "t0": rel(a, 54.96), "t1": 2.2},
  {"type": "pill", "text": "HOTTER THAN LAVA", "tone": "red", "x": .5, "y": .12,
   "t0": rel(a, 58.78)},
  {"type": "stamp", "text": "SWALLOWED", "x": .5, "y": .38, "size": 110, "t0": rel(a, 63.92)},
  {"type": "caption", "text": "like a *meteor*", "y": .84, "t0": rel(a, 64.86), "dur": 1.6}],
  {"zoomFrom": 1.06, "zoomTo": 1.0, "shake": 3}))

# 7 GALILEO 65.94 -> 73.4
a, b = 65.94, 73.4
shots.append(sh(a, b, [
  {"type": "descent", "sky": ["#4a2a10", "#160a03"], "cols": ["#6b3d18", "#42200c", "#1c0c04"],
   "speed": 300, "alpha": .92},
  {"type": "probe", "x": 640, "y": 860, "s": 220, "drop": 2.2, "t0": rel(a, 66.54),
   "dead": 6.5, "cook": 5},
  {"type": "tag", "text": "GALILEO PROBE · DEC 7 1995 · JUPITER", "x": .05, "y": .06,
   "t0": rel(a, 66.08)},
  {"type": "evidence", "src": "media/PIA01259.jpg", "credit": "NASA/JPL · Hubble",
   "tag": "HUBBLE WATCHED THE ENTRY SITE", "x": .66, "y": .44, "w": 600, "h": 470,
   "t0": rel(a, 68.5), "dur": 4.2, "rot": -.02},
  {"type": "timer", "label": "SURVIVED", "to": 3480, "x": .06, "y": .56, "t0": rel(a, 71.42),
   "t1": 2.0, "dead": 6.5},
  {"type": "caption", "text": "fifty-eight *minutes*", "y": .18, "t0": rel(a, 71.96), "dur": 2.6},
  {"type": "stamp", "text": "CRUSHED", "x": .38, "y": .68, "rot": -.12, "t0": rel(a, 73.0)}],
  {"zoomFrom": 1.0, "zoomTo": 1.1, "fx": .4, "fy": .6}))

# 8 CLOSE (mirror of shot 1) 73.58 -> 82.5
a, b = 73.58, 82.5
shots.append(sh(a, b, [
  {"type": "sun", "x": 60, "y": 1000, "r": 30},
  {"type": "planet", **JUP, "x": 1250, "y": 560, "r": 400, "light": 2.6, "spin": .03},
  {"type": "astronaut", "x": 540, "y": 520, "s": 48, "rot": .3, "vx": -6},
  {"type": "caption", "text": "no *landing*", "t0": rel(a, 73.58), "dur": 1.7},
  {"type": "caption", "text": "no *surviving*", "t0": rel(a, 74.92), "dur": 1.9},
  {"type": "caption", "text": "keeping what it *catches*", "t0": rel(a, 78.44), "dur": 3.0},
  {"type": "endcard", "text": "WHICH WORLD NEXT?", "ask": "Comment a world. I read every comment.",
   "t0": rel(a, 80.22)}],
  {"zoomFrom": 1.12, "zoomTo": 1.0, "fx": .62}, trans="fade"))

json.dump({"width": 1920, "height": 1080, "fps": 30, "shots": shots}, open("scene.json", "w"), indent=1)
print(len(shots), "shots, ends", shots[-1]["end"])
