"""Staging of «Число над головой» (Russian edition): writes <clip>/plan.json from script.txt.

    python projects/chislo/make_plan.py bounce/clips/chislo

User rules applied: every key action lasts >= 0.5-0.8 s and is followed by a beat of reaction; numbers sit in small
pink pills right above the head; characters with something on their head are filmed from the front.
"""
import json
import random
import sys

clip = sys.argv[1]
toks = open(clip + "/script.txt", encoding="utf8").read().split()

H = {"leo": 1.0, "maks": 0.82, "mama": 1.16, "mer": 1.25, "babushka": 1.1, "storozh": 1.2, "zoe": 1.0, "nora": 1.0,
     "kai": 1.0, "rosa": 1.16, "novaya": 1.0, "jeks": 1.0, "sosed": 1.2, "uchitel": 1.2}


def num(who, text, show=0, **kw):
    """A number pill right above someone's head (z from their height)."""
    z = kw.pop("z", round(5.0 * H.get(who, 1.0) + 1.25, 2))
    return dict(text=text, over=who, z=z, show=show, quiet=kw.pop("quiet", True), **kw)


def sh(at, on, size="medium", az=0, **kw):
    return dict(at=at, on=on, size=size, az=az, **kw)


def wide0(at, on, size="wide"):
    return sh(at, on, size, 0, world_az=True)


rnd = random.Random(40)
coats = ["ginger", "grey", "black", "white", "calico"]
CATS = []
for k in range(22):
    for _ in range(40):
        x, y = rnd.uniform(-9.5, 9.5), rnd.uniform(-2.0, 5.5)
        if (abs(x) > 2.2 or y > 2.8) and all((x - c["at"][0]) ** 2 + (y - c["at"][1]) ** 2 > 2.2 for c in CATS):
            break
    CATS.append({"id": "c%d" % k, "style": "cat:" + coats[k % 5], "at": [round(x, 1), round(y, 1), rnd.choice([-40, -15, 0, 20, 35])],
                 "scale": 0.5})



def _arc(t0, p0, t1, p1, apex, n=6):
    """Ball flight as a real parabola (user: the ball flew strangely): keys every (t1-t0)/n, bottom z."""
    out = []
    for i in range(1, n + 1):
        u = i / n
        x, y = p0[0] + (p1[0] - p0[0]) * u, p0[1] + (p1[1] - p0[1]) * u
        z = p0[2] + (p1[2] - p0[2]) * u + 4 * (apex - max(p0[2], p1[2]) * 0.5 - min(p0[2], p1[2]) * 0.5) * u * (1 - u)
        out.append([round(t0 + (t1 - t0) * u, 3), round(x, 2), round(y, 2), 0, round(z, 2), round(900 * (t0 + (t1 - t0) * u), 1)])
    return out


HEAD = (-0.15, 1.0, 4.45)          # top of Max's hat in the park (he stands at 0, 1)
BALL = [[0, 8.0, 3.0, 0, 0.0], [1.15, -4.6, 1.6, 0, 0.0], [1.35, -4.8, 1.2, 0, 0.0]]       # rolls past him to Kai
BALL += _arc(1.35, (-4.8, 1.2, 0.0), 2.0, HEAD, 6.0)                                      # Kai kicks: bonk 1
BALL += _arc(2.0, HEAD, 2.55, HEAD, 6.4, 4)                                               # straight up and down: 2
BALL += _arc(2.55, HEAD, 3.06, HEAD, 6.1, 4)                                              # 3
BALL += _arc(3.06, HEAD, 3.6, (4.5, 1.6, 0.0), 5.6) + [[4.2, 6.5, 2.2, 0, 0.0]]          # off his head to the grass

NIGHT = "night"
DARK = {"base": "night", "lights": 0.05, "sun": {"energy": 0.3}, "ambient": {"color": "#3a4496", "strength": 0.12}}  # lamp off
beats = [
 # 0 hook: numbers pop over people; Zoe runs through the shot
 dict(n=9, set="school_front", place={"nora": [-3.6, 0.5, 15], "kai": [0.0, 0.0, 0], "rosa": [3.6, 0.5, -15], "zoe": [-12, -3.5, -90]},
      do=[{"who": "zoe", "do": "run", "to": [12, -3.5], "at": 0}, {"who": "kai", "do": "face", "face": "happy", "at": "w3"}],
      signs=[num("nora", "12", "w2", quiet=False), num("kai", "57", "w4", quiet=False), num("rosa", "8", "w6", quiet=False)],
      shots=[wide0(0, ["nora", "kai", "rosa"], "medium"), sh("w5", "kai", "medium", 0)], life=[2, 1]),
 # 1 it shows how many people love you: Kai hugs Rosa, her 8 becomes 9
 dict(n=6, set="school_front", place={"kai": [-2.2, 0.5, -20], "rosa": [2.2, 0.5, 20]},
      do=[{"who": "kai", "do": "face", "face": "happy", "at": 0}, {"who": "kai", "do": "wave", "at": "w1"},
          {"who": "rosa", "do": "face", "face": "joy", "at": "w3"}],
      signs=[num("rosa", "8", 0, hide="w4"), num("rosa", "9", "w4", quiet=False)],
      shots=[sh(0, ["kai", "rosa"], "medium", 0, world_az=True), sh("w4", "rosa", "medium", 0)], life=[2, 1]),
 # 2 the mayor: 3000 like a crown
 dict(n=11, set="town_hall", place={"mer": [0, -2.0, 0]},
      do=[{"who": "mer", "do": "face", "face": "smug", "at": 0}, {"who": "mer", "do": "wave", "at": "w3"},
          {"who": "mer", "do": "pose", "pose": "hips", "at": "w8"}],
      signs=[num("mer", "3000", 0, size=1.15)],
      shots=[sh(0, "mer", "wide", 0), sh("w5", "mer", "medium", 15), sh("w8", "mer", "close", -10)], life=[2, 1]),
 # 3 grandma from the fifth floor: 40, all cats
 dict(n=10, set="driveway", place={"babushka": [0, 1.2, 0]}, turkeys=CATS,
      do=[{"who": "babushka", "do": "face", "face": "happy", "at": 0}, {"who": "babushka", "do": "wave", "at": "w5+0.1"}],
      signs=[num("babushka", "40", 0)],
      shots=[sh(0, "babushka", "medium", 0), sh("w5", "babushka", "wide", 0), sh("w8", "babushka", "medium", 25)],
      life=[0, 0]),
 # 4 the watchman on the building site: zero, nobody sees him, see-through like glass
 dict(n=15, set="stroyka", place={"storozh": [6.0, -1.5, -10]},
      do=[{"who": "storozh", "do": "face", "face": "sad", "at": 0}, {"who": "storozh", "do": "wave", "at": "w6"},
          {"who": "storozh", "do": "ghost", "to": 0.62, "dur": 1.0, "at": "w12"}],
      signs=[num("storozh", "0", 0)],
      shots=[sh(0, "storozh", "medium", 0), sh("w6", "storozh", "medium", 30), sh("w11", "storozh", "medium", -15)], life=[3, 1]),
 # 5 if your number goes out, you vanish
 dict(n=6, set="stroyka", place={"storozh": [6.0, -1.5, -10]}, ghost={"storozh": 0.62},
      do=[{"who": "storozh", "do": "ghost", "to": 1.0, "dur": 0.9, "at": "w4"}],
      signs=[num("storozh", "0", 0, hide="w4+0.4", blink=["w1", "w4"], period=0.45)],
      shots=[sh(0, "storozh", "medium", 0)], life=[0, 0]),
 # 6 I'm Leo and I have 200
 dict(n=7, set="school_front", place={"leo": [0, 0.5, 0]},
      do=[{"who": "leo", "do": "face", "face": "happy", "at": 0}, {"who": "leo", "do": "wave", "at": "w1", "face": None}],
      signs=[num("leo", "200", "w5", quiet=False)],
      shots=[sh(0, "leo", "medium", 0), sh("w5", "leo", "close", 10)], life=[3, 1]),
 # 7 most popular at school, says hi to everyone
 dict(n=14, set="school_hall", place={"leo": [-9, 0.5, -90], "nora": [-3, -4.0, 20], "kai": [1.5, -4.5, -10], "rosa": [6, -4.0, -20],
                                       "zoe": [12.0, -5.5, -25]},
      do=[{"who": "leo", "do": "walk", "to": [6, 0.5], "at": 0}, 
          {"who": "nora", "do": "wave", "at": "w5"}, {"who": "kai", "do": "wave", "at": "w7"},
          {"who": "rosa", "do": "wave", "at": "w9"}, {"who": "zoe", "do": "wave", "at": "w11"}],
      shots=[sh(0, "leo", "medium", -60, follow=True), sh("w5", "nora", "medium", 0), sh("w8", "leo", "medium", -50, follow=True),
             sh("w11", "zoe", "medium", 0)], life=[0, 1]),
 # 8 my little brother Max: one. One.
 dict(n=11, set="school_hall", place={"maks": [0, 0.5, 0]},
      do=[{"who": "maks", "do": "face", "face": "sad", "at": 0}],
      signs=[num("maks", "1", "w7", quiet=False)],
      shots=[sh(0, "maks", "medium", 0), sh("w10", "maks", "close", 0)], life=[2, 1]),
 # 9 he eats lunch alone
 dict(n=3, set="cafeteria", place={"maks": [21.5, 8.3, 90]},
      do=[{"who": "maks", "do": "face", "face": "sad", "at": 0}],
      props=[{"prop": "tray", "name": "поднос", "on": "caf_table_r", "x": 21.5}],
      signs=[num("maks", "1", 0)], shots=[sh(0, "maks", "medium", 90, world_az=True)], life=[0, 1]),
 # 10 he sits alone at break
 dict(n=5, set="park", place={"maks": [-6.0, 1.0, 0]},
      do=[{"who": "maks", "do": "sit", "on": "floor", "at": 0}, {"who": "maks", "do": "face", "face": "sad", "at": 0}],
      signs=[num("maks", "1", 0, z=4.6)], shots=[sh(0, "maks", "medium", 0, world_az=True)], life=[3, 2]),
 # 11 every evening he silently looks at his one in the window
 dict(n=11, set="bedroom", look=NIGHT, place={"maks": [0, 0, 0]},
      do=[{"who": "maks", "do": "face", "face": "sad", "at": 0}, {"who": "maks", "do": "look", "nod": -18, "at": "w6"}],
      signs=[num("maks", "1", 0)],
      shots=[sh(0, "maks", "medium", 0), sh("w6", "maks", "close", 20)], life=[0, 0]),
 # 12 mom: help your brother, you're our star. And I decided to help.
 dict(n=13, set="dining_room", place={"mama": [2.2, 2.0, 50], "leo": [-2.2, 2.0, -50]},
      do=[{"who": "mama", "do": "face", "face": "talk", "at": 0}, {"who": "mama", "do": "point", "xy": [-2.2, 2.0], "at": "w1"},
          {"who": "leo", "do": "pose", "pose": "hips", "at": "w10"}],
      shots=[sh(0, ["mama", "leo"], "medium", 0, world_az=True), sh("w5", "mama", "close", 0), sh("w9", "leo", "medium", 0, world_az=True)], life=[0, 0]),
 # 13 I took him to Zoe's birthday
 dict(n=8, set="dining_room", place={"leo": [8.0, -3.0, 30], "maks": [10.6, -1.2, 30], "zoe": [0, 2.5, 0], "nora": [-3.8, 2.5, 20]},
      do=[{"who": "leo", "do": "walk", "to": [4.5, 3.0], "at": 0}, {"who": "maks", "do": "walk", "to": [7.6, 2.0], "at": 0.3},
          {"who": "zoe", "do": "wave", "at": "w3", "face": "joy"}, {"who": "nora", "do": "face", "face": "happy", "at": 0}],
      props=[{"prop": "cake", "name": "торт", "on": "dining_table", "x": -1.0}],
      shots=[sh(0, ["leo", "maks"], "medium", 0, follow=True, world_az=True), sh("w5", ["zoe", "nora"], "medium", 0, world_az=True)], life=[0, 0]),
 # 14 he sat the whole party under the table with the cake
 dict(n=8, set="dining_room", place={"maks": [0.0, -6.0, 0], "zoe": [-6.5, 0.5, 0], "nora": [6.0, 0.5, 0]},
      seated={"maks": "floor"},
      do=[
          {"who": "maks", "do": "face", "face": "blank", "at": 0},
          {"who": "zoe", "do": "face", "face": "joy", "at": 0}, {"who": "nora", "do": "face", "face": "happy", "at": 0}],
      props=[{"prop": "cake", "name": "торт", "pos": [1.6, -4.6, 0.0]}],
      shots=[sh(0, ["maks", "prop:торт"], "medium", 0, height="ground"), sh("w4", "maks", "medium", 20, height="ground")], life=[0, 0]),
 # 15 I signed him up for football
 dict(n=5, set="park", place={"leo": [-2.0, 1.5, -30], "maks": [1.5, 1.5, 20]},
      do=[{"who": "leo", "do": "point", "xy": [8, 6], "at": "w1"}, {"who": "maks", "do": "face", "face": "worried", "at": "w3"}],
      props=[{"prop": "soccer_ball", "name": "мяч", "pos": [0, 4.0, 0]}],
      shots=[wide0(0, ["leo", "maks"], "medium")], life=[2, 1]),
 # 16 the ball never touched him... but he touched it three times with his head
 dict(n=12, set="park", place={"maks": [0.0, 1.0, 0], "kai": [-6.2, 1.0, -60]},
      do=[{"who": "maks", "do": "face", "face": "worried", "at": 0}, {"who": "kai", "do": "face", "face": "happy", "at": 0},
          {"who": "kai", "do": "hop", "at": 1.2},
          {"who": "maks", "do": "look", "nod": 25, "at": 2.0}, {"who": "maks", "do": "look", "nod": 25, "at": 2.55},
          {"who": "maks", "do": "face", "face": "dizzy", "at": 2.6}, {"who": "maks", "do": "shock", "at": 3.08}],
      props=[{"prop": "soccer_ball", "name": "мяч", "pos": [8.0, 3.0, 0.0], "path": BALL}],
      sfx=[["thud", 1.35, 0.45], ["thud", 2.0, 0.7], ["thud", 2.55, 0.7], ["thud", 3.06, 0.8]],
      shots=[wide0(0, ["maks", "kai"]), sh("w7", "maks", "medium", -25), sh("w10", "maks", "medium", 30)], life=[2, 1]),
 # 17 I introduced him to the new girl; he hid behind me until evening
 dict(n=15, set="school_hall", place={"leo": [0, 0.5, 40], "maks": [5.0, 1.2, -43], "novaya": [-4.0, 1.5, -40]},
      do=[{"who": "novaya", "do": "wave", "at": "w2"}, {"who": "leo", "do": "point", "xy": [-4.0, 1.5], "at": "w3"},
          {"who": "maks", "do": "walk", "to": [3.4, -1.5], "at": "w6"}, {"who": "maks", "do": "turn", "yaw": -30, "at": "w6+1.0"}, {"who": "maks", "do": "face", "face": "worried", "at": "w6"},
          {"who": "leo", "do": "face", "face": "worried", "at": "w10"}, {"who": "novaya", "do": "face", "face": "sus", "at": "w11"}],
      shots=[wide0(0, ["leo", "novaya"], "medium"), sh("w6+1.3", ["leo", "maks"], "medium", 0, world_az=True), sh("w10", "leo", "medium", 0, world_az=True)], life=[0, 0]),
 # 18 Jax, with 150 over his head, laughed loudest: "Your brother has one. Soon it'll be zero."
 dict(n=18, set="school_hall", place={"jeks": [3.0, 1.0, 40], "leo": [-2.4, 0.5, -30], "maks": [-5.2, 0.5, -20]},
      do=[{"who": "jeks", "do": "face", "face": "evil", "at": 0}, {"who": "jeks", "do": "point", "xy": [-4.4, 0.5], "face": "joy", "at": "w9"},
          {"who": "maks", "do": "face", "face": "sad", "at": "w12"}, {"who": "leo", "do": "face", "face": "angry", "at": "w15"}],
      signs=[num("jeks", "150", "w3"), num("maks", "1", 0)],
      shots=[sh(0, "jeks", "medium", 0), sh("w6", "jeks", "close", 10), sh("w12", ["maks", "leo"], "medium", 0, world_az=True), sh("w15", "jeks", "medium", -15)],
      life=[0, 1]),
 # 19 And I got scared. Because that evening Max's one began to blink.
 dict(n=11, set="bedroom", look=NIGHT, place={"leo": [-2.6, 1.0, -30], "maks": [2.0, 0.0, 20]},
      do=[{"who": "leo", "do": "face", "face": "terror", "at": 0}, {"who": "maks", "do": "face", "face": "sad", "at": "w3"}],
      signs=[num("maks", "1", 0, blink=["w6"], period=0.6), num("leo", "200", 0)],
      shots=[sh(0, "leo", "medium", 0), sh("w4", "maks", "medium", 0)], life=[0, 0]),
 # 20 I dragged him even more: clubs, parties, crowds
 dict(n=9, set="school_front", place={"leo": [-8, 1.5, -90], "maks": [-10.5, -1.5, -90]},
      do=[{"who": "leo", "do": "walk", "to": [6, 1.5], "at": 0}, {"who": "maks", "do": "walk", "to": [3.5, -1.5], "at": 0.15},
          {"who": "maks", "do": "face", "face": "pain", "at": "w4"}],
      shots=[sh(0, ["leo", "maks"], "medium", -35, follow=True), sh("w6", ["leo", "maks"], "medium", -45, follow=True)], life=[0, 0]),
 # 21 I forgot to pick him up from school
 dict(n=10, set="school_front", place={"maks": [0, 0.5, 0]},
      do=[{"who": "maks", "do": "face", "face": "sad", "at": 0}, {"who": "maks", "do": "look", "turn": 30, "at": "w5"}],
      signs=[num("maks", "1", 0)], look="dusk", shots=[sh(0, "maks", "wide", 0), sh("w6", "maks", "medium", 0)], life=[0, 0]),
 # 22 forgot his birthday
 dict(n=4, set="dining_room", place={"maks": [0, 1.5, 0]},
      do=[{"who": "maks", "do": "face", "face": "teary", "at": 0}],
      props=[{"prop": "cake", "name": "торт", "on": "dining_table", "x": 0.0}],
      signs=[num("maks", "1", 0)], shots=[sh(0, "maks", "medium", 0)], life=[0, 0]),
 # 23 forgot that he's afraid of the dark
 dict(n=5, set="bedroom", look=DARK, place={"maks": [0, 0, 0]},
      do=[{"who": "maks", "do": "face", "face": "terror", "at": 0}, {"who": "maks", "do": "shock", "at": 0.3}],
      signs=[num("maks", "1", 0)], shots=[sh(0, "maks", "medium", 0)], life=[0, 0]),
 # 24 and his one blinked more and more often
 dict(n=6, set="bedroom", look=NIGHT, place={"maks": [0, 0, 0]},
      do=[{"who": "maks", "do": "face", "face": "sad", "at": 0}],
      signs=[num("maks", "1", 0, blink=[0], period=0.32)], shots=[sh(0, "maks", "close", 0)], life=[0, 0]),
 # 25 Friday: I found him in his room, in the dark, turning see-through; through his hand you could see the bed
 dict(n=22, set="bedroom", look=NIGHT, props=[{"prop": "chair", "name": "стул", "pos": [-3.5, -2.5, 0.0], "yaw": -45}], place={"leo": [5.0, 5.0, 120], "maks": [-3.5, -2.5, -45]}, ghost={"maks": 0.15},
      overlay=[{"text": "ПЯТНИЦА", "style": "title", "to": 2.4}],
      do=[{"who": "leo", "do": "walk", "to": [1.0, -0.2], "at": 0}, {"who": "maks", "do": "sit", "on": "стул", "at": 0},
          {"who": "maks", "do": "face", "face": "sad", "at": 0}, {"who": "maks", "do": "ghost", "to": 0.5, "dur": 2.0, "at": "w10"},
          {"who": "leo", "do": "turn", "yaw": 55, "at": "w12"}, {"who": "leo", "do": "face", "face": "shock", "at": "w14"}],
      signs=[num("maks", "1", 0, z=4.7, blink=[0], period=0.5)],
      shots=[sh(0, "leo", "medium", -40, follow=True), sh("w7", "maks", "medium", 40), sh("w13", "leo", "close", 0),
             sh("w16", "maks", "close", -25)], life=[0, 0]),
 # 26 "Max, aren't you sad you only have one?" He looked at me and said quietly: "It was enough. While you were near."
 dict(n=22, set="bedroom", look=NIGHT, props=[{"prop": "chair", "name": "стул", "pos": [-3.5, -2.5, 0.0], "yaw": -45}], place={"leo": [0.8, -0.3, 55], "maks": [-3.5, -2.5, -45]}, ghost={"maks": 0.5},
      do=[{"who": "maks", "do": "sit", "on": "стул", "at": 0}, {"who": "leo", "do": "face", "face": "worried", "at": 0},
          {"who": "maks", "do": "look", "turn": -35, "at": "w10"}, {"who": "maks", "do": "face", "face": "teary", "at": "w14"}],
      signs=[num("maks", "1", 0, z=4.7, blink=[0], period=0.5)],
      shots=[sh(0, "leo", "medium", 0), sh("w9", "maks", "medium", -50), sh("w14", "maks", "close", 0), sh("w18", "leo", "close", 0)],
      life=[0, 0]),
 # 27 And then I understood. It shows not how many love you, but how many YOU love. His one is me. It faded because I pushed him away.
 dict(n=27, set="bedroom", look=NIGHT, props=[{"prop": "chair", "name": "стул", "pos": [-3.5, -2.5, 0.0], "yaw": -45}], place={"leo": [0.8, -0.3, 55], "maks": [-3.5, -2.5, -45]}, ghost={"maks": 0.5},
      do=[{"who": "maks", "do": "sit", "on": "стул", "at": 0}, {"who": "leo", "do": "shock", "at": "w2"},
          {"who": "leo", "do": "pose", "pose": "hands_on_head", "face": "terror", "at": "w14"},
          {"who": "leo", "do": "face", "face": "cry", "at": "w20"}],
      signs=[num("maks", "1", "w10", z=4.7, blink=[0], period=0.5, hide="w14"), num("leo", "200", 0)],
      shots=[sh(0, "leo", "close", 0), sh("w4", "leo", "medium", 15), sh("w10", "maks", "medium", -50), sh("w14", "leo", "medium", 0),
             sh("w20", "leo", "close", -10)], life=[0, 0]),
 # 28 I counted my two hundred.
 dict(n=4, set="bedroom", look=NIGHT, props=[{"prop": "chair", "name": "стул", "pos": [-3.5, -2.5, 0.0], "yaw": -45}], place={"leo": [0.8, -0.3, 55], "maks": [-3.5, -2.5, -45]}, ghost={"maks": 0.5},
      do=[{"who": "maks", "do": "sit", "on": "стул", "at": 0}, {"who": "leo", "do": "face", "face": "worried", "at": 0},
          {"who": "leo", "do": "look", "nod": -15, "turn": 20, "at": 0.2}],
      signs=[num("leo", "200", 0)], shots=[sh(0, "leo", "medium", 0)], life=[0, 0]),
 # 29 friends
 dict(n=1, set="school_hall", place={"nora": [-2, 0.5, 20], "kai": [2, 0.5, -20]},
      do=[{"who": "nora", "do": "wave", "at": 0}, {"who": "kai", "do": "wave", "at": 0.05}],
      shots=[wide0(0, ["nora", "kai"], "medium")], life=[0, 0]),
 # 30 neighbours
 dict(n=1, set="driveway", place={"sosed": [0, 1.0, 0]},
      do=[{"who": "sosed", "do": "wave", "at": 0, "face": "happy"}], shots=[sh(0, "sosed", "medium", 0)], life=[0, 0]),
 # 31 teachers
 dict(n=1, set="classroom", place={"uchitel": [0, 3.0, 0]},
      do=[{"who": "uchitel", "do": "wave", "at": 0}], shots=[sh(0, "uchitel", "medium", 0)], life=[0, 0]),
 # 32 even the mayor
 dict(n=2, set="town_hall", place={"mer": [0, -2.0, 0]},
      do=[{"who": "mer", "do": "wave", "at": 0, "face": "smug"}], shots=[sh(0, "mer", "medium", 0)], life=[1, 1]),
 # 33 Max wasn't among them
 dict(n=5, set="bedroom", look=NIGHT, place={"maks": [-5.9, -3.0, -90]}, ghost={"maks": 0.55},
      do=[{"who": "maks", "do": "sit", "on": "bed", "at": 0}, {"who": "maks", "do": "face", "face": "sad", "at": 0}],
      signs=[num("maks", "1", 0, z=4.7, blink=[0], period=0.4)], shots=[sh(0, "maks", "medium", 0)], life=[0, 0]),
 # 34 I hugged him tighter than ever and said "I love you, brother"
 dict(n=19, set="bedroom", look=NIGHT, place={"leo": [-2.0, 0.5, -90], "maks": [-0.4, 0.5, 30]}, ghost={"maks": 0.55},
      do=[{"who": "leo", "do": "hug", "to": "maks", "at": "w1+0.15", "until": "w18"}, {"who": "leo", "do": "face", "face": "cry", "at": "w2"},
          {"who": "maks", "do": "face", "face": "teary", "at": "w3"}],
      signs=[num("maks", "1", 0, blink=[0], period=0.5)],
      shots=[sh(0, ["leo", "maks"], "medium", -18, world_az=True), sh("w6", "leo", "close", 0, world_az=True), sh("w12", "maks", "close", 0, world_az=True),
             wide0("w15", ["leo", "maks"], "medium")], life=[0, 0]),
 # 35 his one flared brighter than the sun
 dict(n=5, set="bedroom", look=NIGHT, place={"leo": [-2.6, 0.5, -60], "maks": [-0.4, 0.5, 60]}, ghost={"maks": 0.55},
      do=[{"who": "maks", "do": "ghost", "to": 0.0, "dur": 0.8, "at": "w2"}, {"who": "maks", "do": "face", "face": "joy", "at": "w2"}],
      signs=[num("maks", "1", 0, hide="w2"), num("maks", "1", "w2", size=1.6, fill="#ffcc33", quiet=False)],
      sfx=[["sparkle", "w2", 0.8]],
      shots=[sh(0, "maks", "medium", 0), sh("w3", "maks", "close", 10)], life=[0, 0]),
 # 36 and over my head it lit up: two hundred and one
 dict(n=7, set="bedroom", look=NIGHT, place={"leo": [-2.6, 0.5, -60], "maks": [-0.4, 0.5, 60]},
      do=[{"who": "leo", "do": "look", "nod": -20, "at": "w2"}, {"who": "leo", "do": "face", "face": "joy", "at": "w5"}],
      signs=[num("leo", "200", 0, hide="w5"), num("leo", "201", "w5", quiet=False)],
      sfx=[["sparkle", "w5", 0.7]],
      shots=[sh(0, "leo", "medium", 50), sh("w5", "leo", "close", 50)], life=[0, 0]),
 # 37 in this town everyone has a number; now I know what it means
 dict(n=15, set="school_front", place={"leo": [-1.9, 0.5, 10], "maks": [1.9, 0.5, -10], "nora": [-5.6, 1.5, 20], "rosa": [5.6, 1.5, -20]},
      do=[{"who": "maks", "do": "face", "face": "joy", "at": 0}, {"who": "leo", "do": "face", "face": "happy", "at": 0},
          {"who": "maks", "do": "wave", "at": "w10"}],
      signs=[num("leo", "201", 0), num("maks", "1", 0), num("nora", "12", 0), num("rosa", "9", 0)],
      shots=[wide0(0, ["leo", "maks", "nora", "rosa"], "medium"), sh("w5", "maks", "medium", 0), sh("w9", "leo", "medium", 0)], life=[1, 0]),
 # 38 and how many burn over you? Write in the comments.
 dict(n=8, set="school_front", place={"leo": [0, 0.5, 0]},
      do=[{"who": "leo", "do": "face", "face": "happy", "at": 0}, {"who": "leo", "do": "point", "xy": [0, 12], "at": "w1", "face": "grin"}],
      signs=[num("leo", "201", 0)], shots=[sh(0, "leo", "medium", 0), sh("w4", "leo", "close", 0)], life=[1, 0]),
]

plan = {"cast": {"leo": "remy", "maks": "red_mladshiy", "mama": "mom", "mer": "mayor_ru", "babushka": "grandma",
                 "storozh": "dad_rain", "zoe": "zoe", "nora": "nora", "kai": "kai", "rosa": "rosa", "novaya": "klass_girl",
                 "jeks": "klass_boy", "sosed": "papa_ru", "uchitel": "teacher"}, "belly": False, "beats": []}
k = 0
for b in beats:
    n = b.pop("n")
    plan["beats"].append(dict(text=" ".join(toks[k:k + n]), **b))
    k += n
assert k == len(toks), (k, len(toks))
json.dump(plan, open(clip + "/plan.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("beats", len(plan["beats"]), "words", k)
