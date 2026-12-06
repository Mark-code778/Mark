"""Staging of «Письмо из будущего» (Russian edition): writes <clip>/plan.json from script.txt.

    python projects/pismo/make_plan.py bounce/clips/pismo

Letters are shown two ways: held up (the classic Roblox tool hold) and as full-screen inserts (a letter prop standing
in the set, framed with "prop:<name>" + face_y/fov so the handwriting reads). The bus at the stop is a plan prop
(kind city_bus) that drives in, opens and closes its doors and drives off; on the bridge it is part of the set.
"""
import json
import random
import sys

clip = sys.argv[1]
toks = open(clip + "/script.txt", encoding="utf8").read().split()


def sh(at, on, size="medium", az=0, **kw):
    return dict(at=at, on=on, size=size, az=az, **kw)


def wide0(at, on, size="wide"):
    return sh(at, on, size, 0, world_az=True)


def letter(name, prop, pos, **kw):
    """A letter standing upright in the set (base at pos z), for an insert shot."""
    return dict(prop=prop, name=name, pos=pos, yaw=kw.pop("yaw", 0), **kw)


def insert(at, name, z, size=0.8, face_y=0.26, az=0):
    """Full-screen shot of a standing letter (2.3 studs tall, base at z): the sheet fills the frame, text readable."""
    return sh(at, "prop:" + name, size, az, height=round(z + 1.15, 2), face_y=face_y, fov=30.0, move="hold")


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
ONE_CAT = [{"id": "c0", "style": "cat:ginger", "at": [3.4, 3.2, -20], "scale": 0.5}]

NIGHT = "night"
# the envelope flies in from the sky, spinning, into Zoe's hands (hook): [t, x, y, yaw, z, pitch]
ENV_PATH = [[0.0, -5.0, 0.6, 0, 7.6, 30], [0.35, -3.8, 0.5, 120, 6.8, -20], [0.7, -2.4, 0.5, 240, 5.6, 25],
            [1.05, -0.8, 0.8, 330, 4.3, -10], [1.3, 0.6, 1.2, 360, 3.1, 0]]
# magic: a burst of light under the ceiling where the envelope appears, then a trail of sparkles behind it
ENV_SPARKS = [[0.0, -5.0, 0.6, 7.6, 7, 1.2, 1.1], [0.25, -4.3, 0.55, 7.2, 2, 0.4, 0.7], [0.5, -3.3, 0.5, 6.4, 2, 0.4, 0.7],
              [0.75, -2.2, 0.5, 5.5, 2, 0.4, 0.7], [1.0, -1.0, 0.75, 4.5, 2, 0.4, 0.7], [1.3, 0.6, 1.2, 3.4, 5, 0.9, 0.8]]
FLIP = [[0.0, 0.0, -1.0, 0, 2.5], [0.55, 0.0, -1.0, 180, 2.5], [1.1, 0.0, -1.0, 360, 2.5]]
BUS_IN = [[0.0, -70.0, -9.6, 0], [1.3, 0.0, -9.6, 0]]                 # drives in from the left, stops at the stop
BUS_OUT = [[0.0, 0.0, -9.6, 0], [0.5, 0.0, -9.6, 0], [1.7, 60.0, -9.6, 0]]

beats = [
 # 0 HOOK: Zoe's birthday, a glowing envelope swoops out of the sky into her hands; the kids cheer
 dict(n=15, set="dining_room", place={"zoe": [0.0, -0.2, 0], "nora": [-3.8, -1.8, 25], "kai": [3.8, -1.8, -25]},
      props=[{"prop": "cake", "name": "торт", "on": "dining_table", "x": 0.0},
             {"prop": "pismo", "name": "письмо", "pos": [-5.0, 0.6, 7.6], "path": ENV_PATH, "hide": 1.32}],
      sparkles=ENV_SPARKS,
      do=[{"who": "zoe", "do": "face", "face": "shock", "at": 0}, {"who": "zoe", "do": "hold", "item": "pismo", "at": 1.32},
          {"who": "zoe", "do": "face", "face": "joy", "at": 1.4}, {"who": "zoe", "do": "hop", "at": 1.5},
          {"who": "nora", "do": "wave", "at": 0.2, "face": "joy"}, {"who": "kai", "do": "wave", "at": 0.5, "face": "happy"},
          {"who": "nora", "do": "shock", "at": "w8"}],
      sfx=[["sparkle", 0.0, 0.7], ["whoosh", 0.15, 0.6], ["sparkle", 1.3, 0.8]],
      shots=[sh(0, ["nora", "zoe", "kai"], "wide", 0, world_az=True), sh("w6", "zoe", "close", 15), sh("w11", ["nora", "zoe", "kai"], "wide", 0, world_az=True)],
      life=[0, 0]),
 # 1 just one sentence: insert of Zoe's letter
 dict(n=3, set="dining_room", place={"zoe": [-6.0, 1.5, 0]},
      props=[letter("письмо", "pismo_zoe", [6.0, 2.0, 2.0])],
      do=[{"who": "zoe", "do": "face", "face": "happy", "at": 0}],
      shots=[insert(0, "письмо", 2.0)], life=[0, 0]),
 # 2 our mayor once got: "Don't marry her."
 dict(n=8, set="town_hall", place={"mer": [0, -2.0, 0]},
      props=[letter("письмо мэра", "pismo_mer", [9.0, 4.0, 2.0])],
      do=[{"who": "mer", "do": "hold", "item": "pismo_mer", "at": 0}, {"who": "mer", "do": "face", "face": "shock", "at": "w4"}],
      shots=[sh(0, "mer", "medium", 0), insert("w4", "письмо мэра", 2.0)], life=[2, 1]),
 # 3 he didn't listen; every evening he rereads it and sighs (his wife next to him, hands on hips)
 dict(n=12, set="town_hall", look="dusk", place={"mer": [-2.2, -2.0, 15], "zhena": [2.8, -1.4, -35]},
      do=[{"who": "zhena", "do": "pose", "pose": "hips", "face": "angry", "at": 0, "keep": True},
          {"who": "mer", "do": "hold", "item": "pismo_mer", "at": 0}, {"who": "mer", "do": "face", "face": "sad", "at": 0},
          {"who": "mer", "do": "look", "nod": -15, "at": "w5"}, {"who": "zhena", "do": "point", "xy": [-2.2, -2.0], "at": "w2"},
          {"who": "mer", "do": "look", "nod": -25, "at": "w10"}],
      shots=[sh(0, ["mer", "zhena"], "medium", 0, world_az=True), sh("w5", "mer", "close", 10), sh("w10", "mer", "medium", -15)],
      life=[0, 0]),
 # 4 grandma from the 5th floor got "Get a cat." (one cat at her feet)
 dict(n=7, set="driveway", place={"babushka": [0, 1.2, 0]}, turkeys=ONE_CAT,
      props=[letter("письмо бабушки", "pismo_babushka", [-9.0, 6.0, 2.0])],
      do=[{"who": "babushka", "do": "hold", "item": "pismo_babushka", "at": 0}, {"who": "babushka", "do": "face", "face": "happy", "at": 0}],
      shots=[sh(0, "babushka", "medium", 0), insert("w4", "письмо бабушки", 2.0)], life=[0, 0]),
 # 5 now she has forty cats
 dict(n=5, set="driveway", place={"babushka": [0, 1.2, 0]}, turkeys=CATS,
      do=[{"who": "babushka", "do": "face", "face": "joy", "at": 0}, {"who": "babushka", "do": "wave", "at": "w2"}],
      shots=[sh(0, "babushka", "wide", 0)], life=[0, 0]),
 # 6 letters are never wrong: three kids each with their letter, nodding
 dict(n=4, set="school_front", place={"nora": [-3.6, 0.5, 15], "kai": [0.0, 0.0, 0], "rosa": [3.6, 0.5, -15]},
      do=[{"who": "nora", "do": "hold", "item": "pismo", "at": 0}, {"who": "kai", "do": "hold", "item": "pismo", "at": 0},
          {"who": "rosa", "do": "hold", "item": "pismo", "at": 0}, {"who": "kai", "do": "nod", "at": "w1"},
          {"who": "nora", "do": "nod", "at": "w2"}, {"who": "rosa", "do": "face", "face": "smug", "at": 0}],
      shots=[wide0(0, ["nora", "kai", "rosa"], "medium")], life=[2, 1]),
 # 7 and they say: an empty letter means you have no future (kids whisper, then gasp)
 dict(n=12, set="school_hall", place={"nora": [-1.6, 0.5, -60], "kai": [1.6, 0.5, 60]},
      props=[letter("пустое письмо", "pismo_pustoe", [12.0, 2.0, 2.0])],
      do=[{"who": "nora", "do": "face", "face": "sus", "at": 0}, {"who": "kai", "do": "face", "face": "worried", "at": 0},
          {"who": "nora", "do": "look", "turn": 20, "at": "w2"}, {"who": "kai", "do": "shock", "at": "w9"},
          {"who": "kai", "do": "face", "face": "terror", "at": "w9"}],
      shots=[sh(0, ["nora", "kai"], "medium", 0, world_az=True), insert("w4", "пустое письмо", 2.0), sh("w8", "kai", "close", 0, world_az=True)],
      life=[0, 1]),
 # 8 my name is Leo
 dict(n=3, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "face", "face": "happy", "at": 0}, {"who": "leo", "do": "wave", "at": 0.1}],
      shots=[sh(0, "leo", "medium", 0)], life=[0, 0]),
 # 9 today is my birthday: cake, mom claps
 dict(n=4, set="dining_room", place={"leo": [0, 1.0, 0], "mama": [4.0, 1.8, -30]},
      props=[{"prop": "cake", "name": "торт", "on": "dining_table", "x": 0.0}],
      do=[{"who": "leo", "do": "face", "face": "joy", "at": 0}, {"who": "mama", "do": "wave", "at": 0.1, "face": "happy"}],
      shots=[sh(0, ["leo", "mama"], "medium", 0, world_az=True)], life=[0, 0]),
 # 10 I opened the envelope
 dict(n=3, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "hold", "item": "pismo", "at": 0}, {"who": "leo", "do": "face", "face": "happy", "at": 0}],
      sfx=[["cloth", "w1", 0.6]],
      shots=[sh(0, "leo", "medium", 0)], life=[0, 0]),
 # 11 a white sheet. Empty.
 dict(n=3, set="bedroom", place={"leo": [0, 0, 0]},
      props=[letter("лист", "pismo_pustoe", [-8.0, 6.0, 2.0])],
      do=[{"who": "leo", "do": "hold", "item": "pismo_pustoe", "at": 0}, {"who": "leo", "do": "face", "face": "shock", "at": "w2"}],
      shots=[insert(0, "лист", 2.0), sh("w2", "leo", "close", 0)], life=[0, 0]),
 # 12 I turned it over (the sheet spins: nothing on the back either)
 dict(n=3, set="bedroom", place={"leo": [-6.0, 4.0, 0]},
      props=[letter("лист", "pismo_pustoe", [0.0, -1.0, 2.5], path=FLIP)],
      do=[{"who": "leo", "do": "face", "face": "worried", "at": 0}],
      shots=[insert(0, "лист", 2.5, size=0.7)], life=[0, 0]),
 # 13 looked at it against the light (by the window, sheet held up)
 dict(n=3, set="bedroom", place={"leo": [4.0, -5.0, 0]},
      do=[{"who": "leo", "do": "hold", "item": "pismo_pustoe", "at": 0}, {"who": "leo", "do": "look", "nod": 20, "at": 0.1},
          {"who": "leo", "do": "face", "face": "worried", "at": 0}],
      shots=[sh(0, "leo", "medium", 0, height="ground")], life=[0, 0]),
 # 14 nothing
 dict(n=1, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "face", "face": "blank", "at": 0}],
      shots=[sh(0, "leo", "close", 0)], life=[0, 0]),
 # 15 I told no one
 dict(n=4, set="school_hall", place={"leo": [0, 0.5, 0]},
      do=[{"who": "leo", "do": "face", "face": "worried", "at": 0}],
      shots=[sh(0, "leo", "medium", 0)], life=[2, 0]),
 # 16 not even mom (she chats, he fakes a smile)
 dict(n=2, set="dining_room", place={"mama": [2.2, 2.0, -50], "leo": [-2.2, 2.0, 50]},
      do=[{"who": "mama", "do": "face", "face": "talk", "at": 0}, {"who": "leo", "do": "face", "face": "grin", "at": 0}],
      shots=[sh(0, ["mama", "leo"], "medium", 0, world_az=True)], life=[0, 0]),
 # 17 I started doing everything I'd been putting off (runs out of the house)
 dict(n=6, set="driveway", place={"leo": [0, -14.0, 0]},
      do=[{"who": "leo", "do": "run", "to": [0, 8.0], "at": 0}, {"who": "leo", "do": "face", "face": "joy", "at": 0}],
      shots=[sh(0, "leo", "medium", 0, follow=True)], life=[0, 0]),
 # 18 made up with Jax
 dict(n=3, set="school_hall", place={"leo": [-1.4, 0.5, -60], "jeks": [1.4, 0.5, 60]},
      do=[{"who": "leo", "do": "hug", "to": "jeks", "at": 0.1, "until": "w2+0.5"}, {"who": "jeks", "do": "face", "face": "happy", "at": 0},
          {"who": "leo", "do": "face", "face": "happy", "at": 0}],
      shots=[sh(0, ["leo", "jeks"], "medium", -15, world_az=True)], life=[0, 1]),
 # 19 ate three ice creams in a row
 dict(n=4, set="park", place={"leo": [0, 1.5, 0]},
      props=[{"prop": "morozhenoe3", "name": "мороженых", "pos": [2.2, 2.6, 0.0]}],
      do=[{"who": "leo", "do": "hold", "item": "morozhenoe", "at": 0}, {"who": "leo", "do": "eat", "item": "morozhenoe", "until": "w3+0.4", "at": 0.1},
          {"who": "leo", "do": "face", "face": "joy", "at": "w3"}],
      shots=[sh(0, ["leo", "prop:мороженых"], "medium", 0, world_az=True)], life=[2, 1]),
 # 20 hugged grandma
 dict(n=2, set="driveway", place={"leo": [-1.4, 1.2, -60], "babushka": [1.4, 1.2, 60]},
      do=[{"who": "leo", "do": "hug", "to": "babushka", "at": 0.05, "until": 0.95}, {"who": "babushka", "do": "face", "face": "joy", "at": 0}],
      shots=[sh(0, ["leo", "babushka"], "medium", 0, world_az=True)], life=[0, 0]),
 # 21 and every night I lay awake thinking: what will happen to me?
 dict(n=10, set="bedroom", look=NIGHT, place={"leo": [-8.6, -3.6, 0]},
      do=[{"who": "leo", "do": "lie", "on": "bed", "at": 0}, {"who": "leo", "do": "face", "face": "worried", "at": 0},
          {"who": "leo", "do": "face", "face": "terror", "at": "w6"}],
      shots=[sh(0, "leo", "medium", 0, world_az=True, height="top"), sh("w6", "leo", "close", -60, world_az=True, height="top")], life=[0, 0]),
 # 22 a week later: my little brother Max's birthday
 dict(n=10, set="dining_room", place={"maks": [0, 0.2, 0], "mama": [2.8, -1.7, -20], "leo": [-2.8, -1.7, 20]},
      props=[{"prop": "cake", "name": "торт", "on": "dining_table", "x": 0.0}],
      do=[{"who": "maks", "do": "face", "face": "joy", "at": 0}, {"who": "mama", "do": "wave", "at": 0.3, "face": "happy"},
          {"who": "maks", "do": "hop", "at": "w8"}],
      shots=[wide0(0, ["leo", "maks", "mama"], "wide"), sh("w8", "maks", "medium", 0)], life=[0, 0]),
 # 23 he burst into my room with his letter and shouted: "Leo, look!"
 dict(n=10, set="bedroom", place={"leo": [-5.9, -3.0, -90], "maks": [4.0, -7.0, 40]},
      do=[{"who": "leo", "do": "sit", "on": "bed", "at": 0, "seated": True}, {"who": "leo", "do": "face", "face": "sad", "at": 0},
          {"who": "maks", "do": "run", "to": [-2.0, 0.5], "at": 0}, {"who": "maks", "do": "hold", "item": "pismo_maksa", "at": "w3"},
          {"who": "maks", "do": "turn", "yaw": 40, "at": "w5"}, {"who": "maks", "do": "face", "face": "joy", "at": "w6"},
          {"who": "leo", "do": "look", "turn": 30, "at": "w4"}],
      shots=[sh(0, "maks", "medium", 0, world_az=True, follow=True), sh("w6", "maks", "medium", 10, world_az=True)], life=[0, 0]),
 # 24 I've got two sentences!
 dict(n=4, set="bedroom", place={"maks": [-2.0, 0.5, -40]},
      do=[{"who": "maks", "do": "hold", "item": "pismo_maksa", "at": 0}, {"who": "maks", "do": "face", "face": "joy", "at": 0},
          {"who": "maks", "do": "hop", "at": "w1"}],
      shots=[sh(0, "maks", "close", 40)], life=[0, 0]),
 # 25 that's impossible!
 dict(n=4, set="bedroom", place={"maks": [-2.0, 0.5, -40]},
      do=[{"who": "maks", "do": "hold", "item": "pismo_maksa", "at": 0}, {"who": "maks", "do": "face", "face": "shock", "at": 0},
          {"who": "maks", "do": "pose", "pose": "both_arms_up", "at": "w2"}],
      shots=[sh(0, "maks", "medium", 40)], life=[0, 0]),
 # 26 the first one was his: "Learn English, it'll come in handy."
 dict(n=6, set="bedroom", place={"maks": [-6.0, 4.0, 0]},
      props=[letter("письмо Макса", "pismo_maksa", [3.0, -1.0, 2.0])],
      do=[{"who": "maks", "do": "face", "face": "happy", "at": 0}],
      shots=[insert(0, "письмо Макса", 2.0, size=0.85, face_y=0.12)], life=[0, 0]),
 # 27 but the second was written in my handwriting (Leo, shocked)
 dict(n=6, set="bedroom", place={"leo": [-5.9, -3.0, -90]},
      do=[{"who": "leo", "do": "sit", "on": "bed", "at": 0, "seated": True}, {"who": "leo", "do": "face", "face": "shock", "at": 0},
          {"who": "leo", "do": "shock", "at": "w4"}],
      shots=[sh(0, "leo", "medium", 20), sh("w4", "leo", "close", 10)], life=[0, 0]),
 # 28 with my crooked star at the end: "Max, on Friday don't get on the blue bus."
 dict(n=14, set="bedroom", place={"maks": [-6.0, 4.0, 0]},
      props=[letter("письмо Макса", "pismo_maksa", [3.0, -1.0, 2.0])],
      do=[{"who": "maks", "do": "face", "face": "happy", "at": 0}],
      sfx=[["ding", "w2", 0.4]],
      shots=[insert(0, "письмо Макса", 2.0, size=0.85, face_y=0.12), insert("w7", "письмо Макса", 2.0, size=0.95, face_y=0.08)], life=[0, 0]),
 # 29 and then I understood
 dict(n=4, set="bedroom", place={"leo": [-5.9, -3.0, -90]},
      do=[{"who": "leo", "do": "sit", "on": "bed", "at": 0, "seated": True}, {"who": "leo", "do": "face", "face": "shock", "at": 0}],
      shots=[sh(0, "leo", "close", 0)], life=[0, 0]),
 # 30 my letter wasn't empty
 dict(n=5, set="bedroom", place={"leo": [-5.9, -3.0, -90]},
      props=[letter("лист", "pismo_pustoe", [8.0, -6.0, 2.0])],
      do=[{"who": "leo", "do": "sit", "on": "bed", "at": 0, "seated": True}, {"who": "leo", "do": "face", "face": "teary", "at": 0}],
      shots=[insert(0, "лист", 2.0)], life=[0, 0]),
 # 31 the future me gave my only sentence to my brother (Leo looks at happy Max)
 dict(n=8, set="bedroom", place={"leo": [-5.9, -3.0, -90], "maks": [-2.0, 0.5, -40]},
      do=[{"who": "leo", "do": "sit", "on": "bed", "at": 0, "seated": True}, {"who": "leo", "do": "face", "face": "teary", "at": 0},
          {"who": "maks", "do": "hold", "item": "pismo_maksa", "at": 0}, {"who": "maks", "do": "face", "face": "joy", "at": 0},
          {"who": "leo", "do": "look", "turn": 30, "at": "w3"}],
      shots=[sh(0, "leo", "medium", 10), sh("w5", "maks", "medium", 40)], life=[0, 0]),
 # 32 so there, in the future, I already knew what would happen to that bus (the blue bus at the stop, ominous)
 dict(n=12, set="ostanovka", look="dusk", place={"leo": [-6.0, 1.0, 20]},
      props=[{"kind": "city_bus", "name": "автобусом", "pos": [0.0, -9.6], "yaw": 0}],
      do=[{"who": "leo", "do": "face", "face": "worried", "at": 0}, {"who": "leo", "do": "look", "turn": -40, "at": "w4"}],
      shots=[sh(0, "prop:автобусом", "medium", 20), sh("w6", "leo", "medium", -20)], life=[1, 0]),
 # 33 and I didn't mind being left without a hint (soft smile at Max)
 dict(n=8, set="bedroom", place={"leo": [-5.9, -3.0, -90], "maks": [-2.0, 0.5, -40]},
      do=[{"who": "leo", "do": "sit", "on": "bed", "at": 0, "seated": True}, {"who": "leo", "do": "face", "face": "happy", "at": 0},
          {"who": "maks", "do": "hold", "item": "pismo_maksa", "at": 0}, {"who": "maks", "do": "face", "face": "happy", "at": 0}],
      shots=[sh(0, "leo", "close", 20)], life=[0, 0]),
 # 34 FRIDAY: Max stood at the stop and laughed: "It's just someone's joke!"
 dict(n=13, set="ostanovka", place={"maks": [1.2, -1.0, 0], "leo": [-2.0, 0.0, 20]},
      do=[{"who": "maks", "do": "face", "face": "joy", "at": 0}, {"who": "maks", "do": "hold", "item": "pismo_maksa", "at": 0, "until": "w8"},
          {"who": "leo", "do": "face", "face": "worried", "at": 0}, {"who": "maks", "do": "pose", "pose": "hips", "at": "w8", "face": "grin"}],
      shots=[wide0(0, ["leo", "maks"], "medium"), sh("w7", "maks", "medium", 15), sh("w10", "leo", "close", 0)], life=[2, 1]),
 # 35 the blue bus opened its doors
 dict(n=4, set="ostanovka", place={"maks": [5.0, -2.0, 0], "leo": [8.0, 0.4, -20]},
      props=[{"kind": "city_bus", "name": "автобус", "pos": [-70.0, -9.6], "yaw": 0, "path": BUS_IN, "doors": [[1.4, None]]}],
      do=[{"who": "maks", "do": "face", "face": "happy", "at": 0}, {"who": "leo", "do": "face", "face": "terror", "at": 1.4}],
      sfx=[["bus_pass", 0.0, 0.7], ["whoosh", 1.4, 0.4]],
      shots=[sh(0, ["leo", "maks"], "wide", 25, world_az=True)], life=[1, 0]),
 # 36 Max stepped forward (to the open door)
 dict(n=3, set="ostanovka", place={"maks": [5.0, -2.0, 110], "leo": [8.0, 0.4, -20]},
      props=[{"kind": "city_bus", "name": "автобус", "pos": [0.0, -9.6], "yaw": 0, "doors": [[-1.0, None]]}],
      do=[{"who": "maks", "do": "walk", "to": [1.4, -3.3], "at": 0.1}, {"who": "maks", "do": "face", "face": "happy", "at": 0}],
      shots=[sh(0, "maks", "medium", 90, world_az=True, follow=True)], life=[0, 0]),
 # 37 I grabbed him by the hood and held on until the doors closed
 dict(n=11, set="ostanovka", place={"maks": [1.4, -3.3, 105], "leo": [8.0, 0.4, -20]},
      props=[{"kind": "city_bus", "name": "двери", "pos": [0.0, -9.6], "yaw": 0, "doors": [[-1.0, "w9"]]}],
      do=[{"who": "leo", "do": "run", "to": [5.0, -0.6], "at": 0}, {"who": "leo", "do": "point", "xy": [2.4, -3.3], "at": "w1", "face": "angry"},
          {"who": "maks", "do": "backwards", "dist": 1.0, "dur": 0.5, "at": "w2"}, {"who": "maks", "do": "face", "face": "shock", "at": "w2"},
          {"who": "leo", "do": "face", "face": "terror", "at": "w6"}],
      sfx=[["cloth", "w2", 0.6], ["door_close", "w9+0.2", 0.6]],
      shots=[sh(0, ["maks", "leo"], "medium", 90, world_az=True), sh("w6", "leo", "close", 90, world_az=True)], life=[0, 0]),
 # 38 he was mad at me all day (arms crossed, the bus drives off)
 dict(n=7, set="ostanovka", place={"maks": [1.0, -1.0, -20], "leo": [-2.2, -0.2, 30]},
      props=[{"kind": "city_bus", "name": "автобус", "pos": [0.0, -9.6], "yaw": 0, "path": BUS_OUT}],
      do=[{"who": "maks", "do": "pose", "pose": "arms_crossed", "face": "angry", "at": 0, "keep": True},
          {"who": "leo", "do": "face", "face": "sad", "at": 0}],
      sfx=[["bus_pass", 0.3, 0.5]],
      shots=[sh(0, "maks", "medium", 0)], life=[1, 0]),
 # 39 and in the evening the news said the old bridge collapsed
 dict(n=9, set="most", place={"reporter": [4.0, 1.0, 0]},
      frames=[{"name": "мост", "pos": [-26.0, -38.0, 0.0], "size": [12.0, 44.0, 12.0]}],
      do=[{"who": "reporter", "do": "hold", "item": "mikrofon", "at": 0}, {"who": "reporter", "do": "face", "face": "talk", "at": 0}],
      shots=[sh(0, "reporter", "medium", -20), sh("w5", "prop:мост", "wide", -60, world_az=True)], life=[0, 0]),
 # 40 right under the blue bus
 dict(n=4, set="most", place={"reporter": [4.0, 1.0, 0]},
      frames=[{"name": "автобус", "pos": [-26.0, -30.0, 2.0], "size": [10.0, 16.0, 10.0]}],
      do=[{"who": "reporter", "do": "hold", "item": "mikrofon", "at": 0}],
      sfx=[["metal_heavy", 0.2, 0.6]],
      shots=[sh(0, "prop:автобус", "medium", -70, world_az=True)], life=[0, 0]),
 # 41 Max silently came to my room and sat next to me
 dict(n=10, set="bedroom", look=NIGHT, place={"leo": [-5.9, -3.0, -90], "maks": [4.0, -7.0, 45]},
      do=[{"who": "leo", "do": "sit", "on": "bed", "at": 0, "seated": True}, {"who": "leo", "do": "face", "face": "sad", "at": 0},
          {"who": "maks", "do": "walk", "to": [-4.2, 1.6], "at": 0}, {"who": "maks", "do": "sit", "on": "bed2", "at": "w8"},
          {"who": "maks", "do": "face", "face": "teary", "at": 0}],
      shots=[sh(0, "maks", "medium", 0, world_az=True, follow=True), sh("w8", ["leo", "maks"], "medium", -96, world_az=True)], life=[0, 0]),
 # 42 we didn't sleep until morning
 dict(n=5, set="bedroom", look=NIGHT, place={"leo": [-5.9, -3.0, -90], "maks": [-5.9, 1.6, -90]},
      do=[{"who": "leo", "do": "sit", "on": "bed", "at": 0, "seated": True}, {"who": "maks", "do": "sit", "on": "bed2", "at": 0, "seated": True},
          {"who": "leo", "do": "face", "face": "sad", "at": 0}, {"who": "maks", "do": "face", "face": "teary", "at": 0},
          {"who": "maks", "do": "look", "turn": -25, "at": 0.8}],
      shots=[sh(0, ["leo", "maks"], "medium", -96, world_az=True)], life=[0, 0]),
 # 43 a year later. I opened the envelope again
 dict(n=6, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "hold", "item": "pismo", "at": 0}, {"who": "leo", "do": "face", "face": "worried", "at": 0}],
      sfx=[["cloth", "w3", 0.6]],
      shots=[sh(0, "leo", "medium", 0)], life=[0, 0]),
 # 44 this time there was one sentence
 dict(n=7, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "hold", "item": "pismo_pravilno", "at": 0}, {"who": "leo", "do": "face", "face": "shock", "at": 0},
          {"who": "leo", "do": "face", "face": "teary", "at": "w4"}],
      shots=[sh(0, "leo", "medium", 15), sh("w4", "leo", "close", 0)], life=[0, 0]),
 # 45 in my handwriting: "You did everything right."
 dict(n=6, set="bedroom", place={"leo": [-6.0, 4.0, 0]},
      props=[letter("письмо", "pismo_pravilno", [3.0, -1.0, 2.0])],
      do=[{"who": "leo", "do": "face", "face": "teary", "at": 0}],
      sfx=[["sparkle", "w2", 0.5]],
      shots=[insert(0, "письмо", 2.0)], life=[0, 0]),
 # 46 in this town letters from the future are never wrong (Leo and Max together, happy)
 dict(n=9, set="school_front", place={"leo": [-1.9, 0.5, 10], "maks": [1.9, 0.5, -10]},
      do=[{"who": "leo", "do": "face", "face": "happy", "at": 0}, {"who": "maks", "do": "face", "face": "joy", "at": 0},
          {"who": "maks", "do": "wave", "at": "w5"}],
      shots=[wide0(0, ["leo", "maks"], "medium"), sh("w5", "maks", "medium", 0)], life=[2, 1]),
 # 47 what would you write to yourself in one sentence? Write in the comments.
 dict(n=11, set="school_front", place={"leo": [0, 0.5, 0]},
      do=[{"who": "leo", "do": "face", "face": "happy", "at": 0}, {"who": "leo", "do": "point", "xy": [0, 12], "at": "w3", "face": "grin"}],
      shots=[sh(0, "leo", "medium", 0), sh("w5", "leo", "close", 0)], life=[1, 0]),
]

plan = {"cast": {"leo": "remy", "maks": "red_mladshiy", "mama": "mom", "mer": "mayor_ru", "zhena": "tess",
                 "babushka": "grandma", "zoe": "zoe", "nora": "nora", "kai": "kai", "rosa": "rosa",
                 "jeks": "klass_boy", "reporter": "skye"}, "belly": False, "beats": []}
k = 0
for b in beats:
    n = b.pop("n")
    plan["beats"].append(dict(text=" ".join(toks[k:k + n]), **b))
    k += n
assert k == len(toks), (k, len(toks))
json.dump(plan, open(clip + "/plan.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("beats", len(plan["beats"]), "words", k)
