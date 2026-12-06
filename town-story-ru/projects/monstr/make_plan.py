"""Staging of «Монстр под кроватью» (Russian edition, 2026-12-06): writes <clip>/plan.json from script.txt.

    python projects/monstr/make_plan.py bounce/clips/monstr

Monsters are creatures (render/creatures.py "monster:<coat>[:pose][:red]") in a beat's "turkeys": they rise out of
the floor and dive back with z_keys. Alarm clocks are "budilnik" props; ringing = a fast yaw wobble on their path +
the alarm_clock sound. The world under the bed is the set pod_krovatyu (Mia sits on seat "mountain_top").
"""
import json
import math
import sys

clip = sys.argv[1]
toks = open(clip + "/script.txt", encoding="utf8").read().split()


def sh(at, on, size="medium", az=0, **kw):
    return dict(at=at, on=on, size=size, az=az, **kw)


def ring(x, y, z=0.0, t0=0.0, t1=2.0, yaw=0.0, amp=14.0):
    """A ringing alarm clock: path [t, x, y, yaw, z, pitch] wobbling fast between t0 and t1 (seconds in the beat)."""
    keys = [[0.0, x, y, yaw, z, 0]]
    t, k = t0, 0
    while t < t1:
        keys.append([round(t, 3), x, y, yaw + (amp if k % 2 else -amp), z + (0.08 if k % 2 else 0.0), 0])
        t += 0.06
        k += 1
    keys.append([round(t1 + 0.06, 3), x, y, yaw, z, 0])
    return keys


def clock(name, x, y, z=0.0, yaw=0.0, ringing=None):
    d = dict(prop="budilnik", name=name, pos=[x, y, z], yaw=yaw)
    if ringing:
        d["_ring"] = ringing                       # resolved to seconds once the beat's word times are known
    return d


def monster(mid, style, x, y, yaw, rise=None, dive=None, scale=1.0, **kw):
    d = dict(id=mid, style=style, at=[x, y, yaw], scale=scale, **kw)
    zk = []
    if rise is not None:
        zk += [[rise[0], -8.5], [rise[1], 0.0]]
    if dive is not None:
        zk += [[dive[0], 0.0], [dive[1], -9.0]]
    if zk:
        d["z_keys"] = zk
    return d


NIGHT = "night"
UNDER = {"base": "under_bed"}
UNDER_CLEAR = {"base": "under_bed", "eyes": 0}
CIRCLE = [(round(3.2 * math.cos(math.radians(a)), 2), round(-6.0 + 3.2 * math.sin(math.radians(a)), 2)) for a in range(90, 450, 360 // 7)][:7]

beats = [
 # 0 HOOK: night, Leo asleep; a monster rises out of the floor beside his bed, red eyes, growl
 dict(n=8, set="bedroom", look=NIGHT, place={"leo": [-8.6, -3.6, 0]},
      turkeys=[monster("m", "monster:black:red", -2.6, -2.6, 70, rise=[0.0, 0.9])],
      do=[{"who": "leo", "do": "sleep", "on": "bed", "at": 0}],
      sfx=[["growl", 0.1, 0.9]],
      shots=[sh(0, {"x": -2.6, "y": -2.6, "yaw": 70}, "medium", 30, height="ground"), sh("w4", "leo", "medium", 0, world_az=True, height="top")],
      life=[0, 0]),
 # 1 oversleep the dawn and it takes your place: a sleepy kid by the bed sinks under it, the monster rises in his spot
 dict(n=13, set="bedroom", place={"kai": [-2.0, -1.0, 20]},
      turkeys=[monster("m", "monster:green", 1.6, -1.8, 0, rise=["w7", "w9"])],
      do=[{"who": "kai", "do": "face", "face": "dizzy", "at": 0}, {"who": "kai", "do": "face", "face": "terror", "at": "w4"},
          {"who": "kai", "do": "sink", "by": 6.0, "at": "w5", "slam": True}],
      sfx=[["growl", "w7", 0.7]],
      shots=[sh(0, "kai", "medium", 0), sh("w7", {"x": 1.6, "y": -1.8, "yaw": 0}, "medium", 0)], life=[0, 0]),
 # 2 our PE teacher overslept once (evil grin on the playground)
 dict(n=5, set="playground", look="day", place={"fizruk": [0, 0.5, 0]},
      do=[{"who": "fizruk", "do": "face", "face": "evil", "at": 0}],
      shots=[sh(0, "fizruk", "medium", 0)], life=[0, 1]),
 # 3 now he chews balls in class
 dict(n=6, set="playground", look="day", place={"fizruk": [0, 0.5, 0], "nora": [-4.6, 2.4, 30], "rosa": [4.6, 2.4, -30]},
      do=[{"who": "fizruk", "do": "hold", "item": "myach", "at": 0}, {"who": "fizruk", "do": "eat", "item": "myach", "until": "w5+0.4", "at": "w2"},
          {"who": "nora", "do": "shock", "at": "w3"}, {"who": "rosa", "do": "face", "face": "terror", "at": "w3"}],
      sfx=[["punch_light", "w3", 0.4]],
      shots=[sh(0, ["nora", "fizruk", "rosa"], "medium", 0, world_az=True), sh("w3", "fizruk", "close", 10)], life=[0, 0]),
 # 4 the postman overslept last year
 dict(n=5, set="driveway", place={"pocht": [0, 1.2, 0]},
      do=[{"who": "pocht", "do": "hold", "item": "mailbag", "at": 0}, {"who": "pocht", "do": "face", "face": "evil", "at": 0}],
      shots=[sh(0, "pocht", "medium", 0)], life=[0, 0]),
 # 5 since then all letters come chewed
 dict(n=7, set="driveway", place={"pocht": [1.6, 1.2, -40], "nora": [-1.8, 1.6, 40]},
      do=[{"who": "pocht", "do": "hold", "item": "pismo_pozhevannoe", "at": 0}, {"who": "pocht", "do": "face", "face": "grin", "at": 0},
          {"who": "nora", "do": "face", "face": "sus", "at": "w3"}, {"who": "nora", "do": "shock", "at": "w5"}],
      shots=[sh(0, ["nora", "pocht"], "medium", 0, world_az=True), sh("w4", "pocht", "close", 0)], life=[0, 0]),
 # 6 my classmate Jax overslept on Monday (sitting at his desk, evil grin)
 dict(n=7, set="classroom", place={"jeks": [-1.25, -4.5, 0], "nora": [-7.75, -4.5, 0]},
      do=[{"who": "jeks", "do": "sit", "on": "seat3", "at": 0, "seated": True}, {"who": "nora", "do": "sit", "on": "seat2", "at": 0, "seated": True},
          {"who": "jeks", "do": "face", "face": "evil", "at": 0}, {"who": "nora", "do": "face", "face": "happy", "at": 0}],
      shots=[sh(0, ["nora", "jeks"], "medium", 0, world_az=True), sh("w4", "jeks", "close", 0, world_az=True)], life=[0, 0]),
 # 7 nobody has noticed the difference yet (Jax eats a marker; Nora writes, unbothered)
 dict(n=5, set="classroom", place={"jeks": [-1.25, -4.5, 0], "nora": [-7.75, -4.5, 0]},
      do=[{"who": "jeks", "do": "sit", "on": "seat3", "at": 0, "seated": True}, {"who": "nora", "do": "sit", "on": "seat2", "at": 0, "seated": True},
          {"who": "jeks", "do": "look", "turn": -25, "at": 0.3},
          {"who": "jeks", "do": "face", "face": "evil", "at": 0}, {"who": "nora", "do": "face", "face": "neutral", "at": 0}],
      shots=[sh(0, ["nora", "jeks"], "medium", 0, world_az=True)], life=[0, 0]),
 # 8 but monsters are terrified of one sound: the alarm clock (it rings, the monster dives back into the floor)
 dict(n=9, set="bedroom", look=NIGHT, place={},
      props=[clock("будильник", -1.0, 1.0, 0.0, 0, ringing=["w7", "w9+0.6"])],
      turkeys=[monster("m", "monster:purple", 2.2, -0.5, -30, dive=["w7+0.2", "w8+0.4"])],
      frames=[{"name": "сцена", "pos": [0.6, 0.2, 0], "size": [6.0, 3.0, 7.5]}],
      sfx=[["growl", 0.2, 0.5], ["alarm_clock", "w7", 1.0], ["screech", "w7+0.2", 0.6]],
      shots=[sh(0, {"x": 2.2, "y": -0.5, "yaw": -30}, "medium", 0), sh("w6", "prop:будильник", "medium", 20, world_az=True)],
      life=[0, 0]),
 # 9 so everyone in town has three alarm clocks (three kids, a clock each)
 dict(n=8, set="school_front", place={"nora": [-3.6, 0.5, 15], "kai": [0.0, 0.0, 0], "rosa": [3.6, 0.5, -15]},
      do=[{"who": "nora", "do": "hold", "item": "budilnik", "at": 0}, {"who": "kai", "do": "hold", "item": "budilnik", "at": 0},
          {"who": "rosa", "do": "hold", "item": "budilnik", "at": 0}, {"who": "kai", "do": "nod", "at": "w3"},
          {"who": "nora", "do": "face", "face": "happy", "at": 0}, {"who": "rosa", "do": "face", "face": "smug", "at": 0}],
      shots=[sh(0, ["nora", "kai", "rosa"], "medium", 0, world_az=True)], life=[0, 1]),
 # 10 my name is Leo
 dict(n=3, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "face", "face": "happy", "at": 0}, {"who": "leo", "do": "wave", "at": 0.1}],
      shots=[sh(0, "leo", "medium", 0)], life=[0, 0]),
 # 11 I have seven (six on the floor around him, one in his hand)
 dict(n=4, set="bedroom", place={"leo": [0, 0, 0]},
      props=[clock("будильник%d" % i, x, y, 0.0, yw) for i, (x, y, yw) in enumerate(((-3.0, 1.4, 20), (-1.8, 2.6, 10), (-0.4, 3.2, 0), (1.0, 3.2, 0), (2.4, 2.6, -10), (3.4, 1.4, -20)))],
      frames=[{"name": "будильники", "pos": [0.2, 2.2, 0], "size": [8.0, 3.0, 1.6]}],
      do=[{"who": "leo", "do": "hold", "item": "budilnik", "at": 0}, {"who": "leo", "do": "face", "face": "grin", "at": 0}],
      shots=[sh(0, ["leo", "prop:будильники"], "medium", 0, world_az=True)], life=[0, 0]),
 # 12 and I can't hear a single one (asleep, all clocks ringing around the bed)
 dict(n=6, set="bedroom", place={"leo": [-8.6, -3.6, 0]},
      props=[clock("будильник%d" % i, -4.4, y, 0.0, 90, ringing=[0.0, 3.0]) for i, y in enumerate((-6.0, -4.0, -2.0, 0.0))],
      do=[{"who": "leo", "do": "sleep", "on": "bed", "at": 0}],
      sfx=[["alarm_clock", 0.0, 0.7], ["alarm_clock", 0.9, 0.6], ["alarm_clock", 1.8, 0.6]],
      frames=[{"name": "кровать", "pos": [-6.4, -3.0, 0], "size": [5.5, 9.0, 3.5]}],
      shots=[sh(0, "prop:кровать", "medium", -60, world_az=True, height="high")], life=[0, 0]),
 # 13 every morning mom wakes me with a saucepan
 dict(n=6, set="bedroom", place={"leo": [-8.6, -3.6, 0], "mama": [-2.6, 1.6, 25]},
      do=[{"who": "leo", "do": "sleep", "on": "bed", "at": 0}, {"who": "mama", "do": "hold", "item": "kastrulya", "at": 0},
          {"who": "mama", "do": "face", "face": "angry", "at": 0}, {"who": "mama", "do": "loop", "at": "w3", "until": "w5+0.5"}],
      sfx=[["metal", "w3", 0.6], ["metal", "w3+0.35", 0.6], ["metal", "w4", 0.7], ["metal", "w5", 0.7]],
      shots=[sh(0, "mama", "medium", 0), sh("w4", "leo", "medium", -60, world_az=True, height="high")], life=[0, 0]),
 # 14 and my little sister Mia gets up before the roosters (sunrise, Mia stretching, joyful)
 dict(n=8, set="bedroom", place={"mia": [0, 0, 0]},
      do=[{"who": "mia", "do": "face", "face": "joy", "at": 0}, {"who": "mia", "do": "pose", "pose": "both_arms_up", "at": "w5", "face": "joy"},
          {"who": "mia", "do": "hop", "at": "w6"}],
      shots=[sh(0, "mia", "medium", 0), sh("w5", "mia", "medium", 20)], life=[0, 0]),
 # 15 one morning Mia poured cereal into her shoe
 dict(n=8, set="dining_room", place={"mia": [0, -0.6, 0]},
      props=[{"prop": "botinok", "name": "ботинок", "on": "dining_table", "x": 1.4}],
      do=[{"who": "mia", "do": "hold", "item": "korobka_hlopya", "at": 0}, {"who": "mia", "do": "face", "face": "grin", "at": 0}],
      sfx=[["cloth", "w5", 0.5]],
      shots=[sh(0, "mia", "medium", 0), sh("w5", ["mia", "prop:ботинок"], "medium", 20)], life=[0, 0]),
 # 16 ate the spoon
 dict(n=2, set="dining_room", place={"mia": [0, -0.6, 0]},
      do=[{"who": "mia", "do": "hold", "item": "lozhka", "at": 0}, {"who": "mia", "do": "eat", "item": "lozhka", "until": 1.0, "at": 0.1},
          {"who": "mia", "do": "face", "face": "grin", "at": 0}],
      shots=[sh(0, "mia", "close", 0)], life=[0, 0]),
 # 17 and laughed in someone else's voice
 dict(n=4, set="dining_room", place={"mia": [0, -0.6, 0]},
      do=[{"who": "mia", "do": "face", "face": "evil", "at": 0}],
      sfx=[["growl", 0.1, 0.6]],
      shots=[sh(0, "mia", "close", 0)], life=[0, 0]),
 # 18 mom didn't notice
 dict(n=4, set="dining_room", place={"mama": [0, -0.6, 0]},
      do=[{"who": "mama", "do": "hold", "item": "mug", "at": 0}, {"who": "mama", "do": "face", "face": "neutral", "at": 0}],
      shots=[sh(0, "mama", "medium", 0)], life=[0, 0]),
 # 19 mom hadn't slept enough herself (sleepy, head drooping)
 dict(n=4, set="dining_room", place={"mama": [0, -0.6, 0]},
      do=[{"who": "mama", "do": "hold", "item": "mug", "at": 0}, {"who": "mama", "do": "face", "face": "dizzy", "at": 0},
          {"who": "mama", "do": "look", "nod": -22, "at": 0.3}],
      shots=[sh(0, "mama", "close", 0)], life=[0, 0]),
 # 20 and I looked under Mia's bed
 dict(n=6, set="bedroom", place={"leo": [-3.4, -1.0, -40]},
      do=[{"who": "leo", "do": "face", "face": "worried", "at": 0}, {"who": "leo", "do": "look", "turn": 35, "nod": -30, "at": "w2"}],
      shots=[sh(0, "leo", "medium", 0)], life=[0, 0]),
 # 21 there was endless darkness (the world under the bed, unlit, no eyes)
 dict(n=5, set="pod_krovatyu", look={"base": "under_bed", "eyes": 0, "exposure": -0.6}, place={},
      shots=[sh(0, {"x": 0.0, "y": -10.0, "yaw": 0}, "wide", 0, height="ground")], life=[0, 0]),
 # 22 and from somewhere deep, Mia quietly called (tiny on the mountain far away, waving)
 dict(n=7, set="pod_krovatyu", look=UNDER_CLEAR, place={"mia": [0.0, -24.0, 0]},
      do=[{"who": "mia", "do": "sit", "on": "mountain_top", "at": 0, "seated": True}, {"who": "mia", "do": "face", "face": "teary", "at": 0},
          {"who": "mia", "do": "wave", "at": "w3"}],
      shots=[sh(0, "mia", "wide", 0), sh("w4", "mia", "medium", 0)], life=[0, 0]),
 # 23 so for the first time in her life she overslept (Leo with Mia's silent clock: batteries out)
 dict(n=8, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "hold", "item": "budilnik", "at": 0}, {"who": "leo", "do": "face", "face": "shock", "at": 0},
          {"who": "leo", "do": "face", "face": "worried", "at": "w5"}],
      shots=[sh(0, "leo", "medium", 0), sh("w5", "leo", "close", 0)], life=[0, 0]),
 # 24 if I don't bring her back before the next dawn, she stays there forever (Leo by the window; the fake Mia grins)
 dict(n=12, set="bedroom", place={"leo": [4.0, -5.0, 0], "mia": [-4.0, 2.0, 20]},
      do=[{"who": "leo", "do": "face", "face": "worried", "at": 0}, {"who": "mia", "do": "face", "face": "evil", "at": 0},
          {"who": "leo", "do": "face", "face": "terror", "at": "w9"}],
      shots=[sh(0, "leo", "medium", 0, height="ground"), sh("w7", "mia", "close", 0)], life=[0, 0]),
 # 25 I told mom
 dict(n=3, set="dining_room", place={"leo": [-1.9, -0.6, 30], "mama": [1.9, -0.6, -30]},
      do=[{"who": "leo", "do": "face", "face": "talk", "at": 0}, {"who": "leo", "do": "point", "xy": [-6, -14], "at": 0.2},
          {"who": "mama", "do": "hold", "item": "mug", "at": 0}],
      shots=[sh(0, ["leo", "mama"], "medium", 0, world_az=True)], life=[0, 0]),
 # 26 mom said: don't make things up
 dict(n=4, set="dining_room", place={"leo": [-2.8, -0.6, 30], "mama": [2.4, -0.6, -30]},
      do=[{"who": "mama", "do": "hold", "item": "mug", "at": 0}, {"who": "mama", "do": "face", "face": "angry", "at": 0},
          {"who": "mama", "do": "wave", "side": "l", "at": 0.3}, {"who": "leo", "do": "face", "face": "sad", "at": 0.6}],
      shots=[sh(0, "mama", "medium", 0)], life=[0, 0]),
 # 27 the monster behind her back licked a fork
 dict(n=6, set="dining_room", place={"mama": [1.2, 1.0, -10], "mia": [-2.6, -1.6, 20]},
      do=[{"who": "mama", "do": "hold", "item": "mug", "at": 0}, {"who": "mama", "do": "face", "face": "neutral", "at": 0},
          {"who": "mia", "do": "hold", "item": "vilka", "at": 0}, {"who": "mia", "do": "eat", "item": "vilka", "until": "w5+0.4", "at": "w4"},
          {"who": "mia", "do": "face", "face": "evil", "at": 0}],
      shots=[sh(0, ["mia", "mama"], "medium", 0, world_az=True), sh("w4", "mia", "close", 0)], life=[0, 0]),
 # 28 at night I collected all my alarm clocks
 dict(n=6, set="bedroom", look=NIGHT, place={"leo": [0, 0, 0]},
      props=[clock("будильник%d" % i, x, y, 0.0, yw) for i, (x, y, yw) in enumerate(((-3.0, 1.4, 20), (-1.8, 2.6, 10), (-0.4, 3.2, 0), (1.0, 3.2, 0), (2.4, 2.6, -10), (3.4, 1.4, -20)))],
      do=[{"who": "leo", "do": "hold", "item": "budilnik", "at": 0}, {"who": "leo", "do": "face", "face": "worried", "at": 0}],
      shots=[sh(0, "leo", "medium", 0, height="high")], life=[0, 0]),
 # 29 all seven
 dict(n=2, set="bedroom", look=NIGHT, place={"leo": [-6.0, 5.0, 0]},
      props=[clock("будильник%d" % i, -2.4 + i * 0.8, 1.0 + (i % 2) * 0.5, 0.0, 0) for i in range(7)],
      frames=[{"name": "семь", "pos": [0.0, 1.2, 0], "size": [6.4, 2.0, 1.6]}],
      shots=[sh(0, "prop:семь", "medium", 0, height="ground")], life=[0, 0]),
 # 30 for the first time in my life I was glad there were so many
 dict(n=9, set="bedroom", look=NIGHT, place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "hold", "item": "budilnik", "at": 0}, {"who": "leo", "do": "face", "face": "joy", "at": "w3"},
          {"who": "leo", "do": "hop", "at": "w4"}],
      shots=[sh(0, "leo", "medium", 0), sh("w5", "leo", "close", 15)], life=[0, 0]),
 # 31 and crawled under the bed (into the dark gap beside it)
 dict(n=4, set="bedroom", look=NIGHT, place={"leo": [-3.0, -2.0, 30]},
      do=[{"who": "leo", "do": "face", "face": "worried", "at": 0}, {"who": "leo", "do": "sink", "by": 6.0, "at": "w2", "slam": False}],
      sfx=[["whoosh", "w2", 0.5]],
      frames=[{"name": "у кровати", "pos": [-3.0, -2.0, 0], "size": [4.0, 3.0, 5.5]}],
      shots=[sh(0, "prop:у кровати", "medium", -30, world_az=True)], life=[0, 0]),
 # 32 there was a whole world (Leo arrives, awe)
 dict(n=4, set="pod_krovatyu", look=UNDER, place={"leo": [0.0, 4.0, 0]},
      do=[{"who": "leo", "do": "sink", "to": 6.0, "dur": 0.01, "at": 0}, {"who": "leo", "do": "pop", "at": 0.25},
          {"who": "leo", "do": "face", "face": "shock", "at": 0.8}],
      shots=[sh(0, "leo", "wide", 0, height="ground")], life=[0, 0]),
 # 33 mountains of lost socks
 dict(n=3, set="pod_krovatyu", look=UNDER, place={"leo": [0.0, 4.0, 180]},
      frames=[{"name": "горы", "pos": [0.0, -28.0, 0], "size": [40.0, 20.0, 11.0]}],
      shots=[sh(0, "prop:горы", "wide", 0, world_az=True, height="ground")], life=[0, 0]),
 # 34 rivers of dust (Leo walks along one)
 dict(n=2, set="pod_krovatyu", look=UNDER, place={"leo": [-6.0, 6.0, -60]},
      do=[{"who": "leo", "do": "walk", "to": [-1.0, 4.0], "at": 0}],
      shots=[sh(0, "leo", "wide", -40, height="high")], life=[0, 0]),
 # 35 and hundreds of eyes in the dark
 dict(n=5, set="pod_krovatyu", look=UNDER, place={"leo": [0.0, 4.0, 0]},
      turkeys=[{"id": "e%d" % i, "style": "eyes:" + ("yellow", "green", "red")[i % 3], "at": [x, y, 0], "z": z}
               for i, (x, y, z) in enumerate(((-8, -6, 3.0), (-5, -9, 4.4), (6, -7, 2.6), (9, -10, 4.0), (-11, -12, 2.2), (2, -12, 5.0), (12, -5, 3.2)))],
      do=[{"who": "leo", "do": "face", "face": "terror", "at": "w2"}],
      shots=[sh(0, {"x": 0.0, "y": -9.0, "yaw": 0}, "wide", 0), sh("w2", "leo", "close", 0)], life=[0, 0]),
 # 36 Mia sat on the highest mountain of socks
 dict(n=7, set="pod_krovatyu", look=UNDER, place={"mia": [0.0, -24.0, 0], "leo": [0.0, 4.0, 180]},
      do=[{"who": "mia", "do": "sit", "on": "mountain_top", "at": 0, "seated": True}, {"who": "mia", "do": "face", "face": "teary", "at": 0}],
      shots=[sh(0, "mia", "medium", 0), sh("w4", "mia", "wide", 20)], life=[0, 0]),
 # 37 I set the alarm clocks in a circle (monsters creep closer)
 dict(n=5, set="pod_krovatyu", look=UNDER, place={"leo": [0.0, -6.0, 0]},
      props=[clock("будильник%d" % i, x, y, 0.0, 0) for i, (x, y) in enumerate(CIRCLE)],
      turkeys=[monster("m1", "monster:purple:reach", -8.0, -11.0, 40, walk=[["w1", -4.0, -10.6]], speed=2.0),
               monster("m2", "monster:green:reach", 8.0, -11.0, -40, walk=[["w1", 4.0, -10.6]], speed=2.0)],
      do=[{"who": "leo", "do": "face", "face": "worried", "at": 0}],
      sfx=[["growl", "w2", 0.6]],
      frames=[{"name": "круг", "pos": [0.0, -7.5, 0], "size": [10.0, 8.0, 7.5]}],
      shots=[sh(0, "prop:круг", "medium", 0, height="high")], life=[0, 0]),
 # 38 and they all rang at once
 dict(n=4, set="pod_krovatyu", look=UNDER, place={"leo": [0.0, -6.0, 0]},
      props=[clock("будильник%d" % i, x, y, 0.0, 0, ringing=[0.1, 2.0]) for i, (x, y) in enumerate(CIRCLE)],
      turkeys=[monster("m1", "monster:purple:up", -4.0, -10.6, 40), monster("m2", "monster:green:up", 4.0, -10.6, -40)],
      do=[{"who": "leo", "do": "face", "face": "grin", "at": 0.3}],
      sfx=[["alarm_clock", 0.1, 1.0], ["alarm_clock", 0.6, 0.9], ["alarm_clock", 1.1, 0.9], ["screech", 0.4, 0.6]],
      frames=[{"name": "круг", "pos": [0.0, -7.5, 0], "size": [10.0, 8.0, 7.5]}],
      shots=[sh(0, "prop:круг", "medium", 0, height="high")], life=[0, 0]),
 # 39 the monsters scattered
 dict(n=3, set="pod_krovatyu", look=UNDER_CLEAR, place={"leo": [0.0, -6.0, 0]},
      turkeys=[monster("m1", "monster:purple", -4.0, -10.6, 40, walk=[[0.6, -30.0, -6.0]], speed=9.0),
               monster("m2", "monster:green", 4.0, -10.6, -40, walk=[[0.6, 30.0, -8.0]], speed=9.0)],
      do=[{"who": "leo", "do": "face", "face": "joy", "at": 0.4}],
      sfx=[["screech", 0.1, 0.5], ["whoosh", 0.2, 0.5]],
      frames=[{"name": "круг", "pos": [0.0, -7.5, 0], "size": [10.0, 8.0, 7.5]}],
      shots=[sh(0, "prop:круг", "medium", 0)], life=[0, 0]),
 # 40 I grabbed Mia's hand and we climbed up (from the mountain top up into the light)
 dict(n=9, set="pod_krovatyu", look=UNDER_CLEAR, place={"mia": [0.0, -24.0, 0], "leo": [2.4, -22.4, 0]},
      do=[{"who": "mia", "do": "sit", "on": "mountain_top", "at": 0, "seated": True}, {"who": "leo", "do": "sit", "on": "mountain_top2", "at": 0, "seated": True},
          {"who": "mia", "do": "face", "face": "joy", "at": "w2"}, {"who": "leo", "do": "face", "face": "happy", "at": 0},
          {"who": "leo", "do": "fly", "h": 17, "at": "w6"}, {"who": "mia", "do": "fly", "h": 17, "at": "w6+0.1"}],
      sfx=[["whoosh", "w6", 0.6], ["sparkle", "w7", 0.5]],
      frames=[{"name": "вверх", "pos": [1.2, -23.0, 9.0], "size": [6.0, 4.0, 14.0]}],
      shots=[sh(0, ["mia", "leo"], "medium", 0, world_az=True), sh("w6", "prop:вверх", "medium", -20, world_az=True)], life=[0, 0]),
 # 41 and the monster in her pyjamas squealed and dived back (into the floor by the bed)
 dict(n=9, set="bedroom", place={"mia": [-3.0, -1.0, 20]},
      do=[{"who": "mia", "do": "face", "face": "evil", "at": 0}, {"who": "mia", "do": "face", "face": "scream", "at": "w5"},
          {"who": "mia", "do": "sink", "by": 7.0, "at": "w6", "slam": True}],
      sfx=[["screech", "w5", 0.8]],
      frames=[{"name": "у кровати", "pos": [-3.0, -1.0, 0], "size": [4.0, 3.0, 5.5]}],
      shots=[sh(0, "mia", "medium", 0), sh("w5", "prop:у кровати", "medium", 0)], life=[0, 0]),
 # 42 we got out a minute before dawn (popping up by the bed, sunrise)
 dict(n=6, set="bedroom", place={"leo": [-2.4, -0.6, 15], "mia": [2.0, -0.6, -15]},
      do=[{"who": "leo", "do": "sink", "to": 6.0, "dur": 0.01, "at": 0}, {"who": "mia", "do": "sink", "to": 6.0, "dur": 0.01, "at": 0},
          {"who": "leo", "do": "pop", "at": 0.25}, {"who": "mia", "do": "pop", "at": 0.5},
          {"who": "leo", "do": "face", "face": "joy", "at": 0.6}, {"who": "mia", "do": "face", "face": "joy", "at": 0.8},
          {"who": "mia", "do": "hug", "to": "leo", "at": "w4", "until": 2.6}],
      shots=[sh(0, ["leo", "mia"], "medium", 0, world_az=True)], life=[0, 0]),
 # 43 mom never understood a thing
 dict(n=6, set="dining_room", place={"mama": [0, -1.8, 0], "mia": [2.6, 0.4, -20], "leo": [-2.6, 0.4, 20]},
      do=[{"who": "mama", "do": "hold", "item": "mug", "at": 0}, {"who": "mama", "do": "face", "face": "dizzy", "at": 0},
          {"who": "leo", "do": "face", "face": "smug", "at": 0}, {"who": "mia", "do": "face", "face": "happy", "at": 0}],
      shots=[sh(0, ["leo", "mama", "mia"], "wide", 0, world_az=True)], life=[0, 0]),
 # 44 only after that night I was so tired I overslept (bright morning, asleep)
 dict(n=10, set="bedroom", place={"leo": [-8.6, -3.6, 0]},
      do=[{"who": "leo", "do": "sleep", "on": "bed", "at": 0}],
      shots=[sh(0, "leo", "medium", 0, world_az=True, height="top"), sh("w6", "leo", "close", -60, world_az=True, height="top")], life=[0, 0]),
 # 45 all seven alarm clocks (ringing around him)
 dict(n=3, set="bedroom", place={"leo": [-8.6, -3.6, 0]},
      props=[clock("будильник%d" % i, -4.4, y, 0.0, 90, ringing=[0.0, 1.6]) for i, y in enumerate((-7.0, -5.6, -4.2, -2.8, -1.4, 0.0, 1.4))],
      do=[{"who": "leo", "do": "sleep", "on": "bed", "at": 0}],
      sfx=[["alarm_clock", 0.0, 0.8], ["alarm_clock", 0.5, 0.7]],
      frames=[{"name": "кровать", "pos": [-6.4, -2.8, 0], "size": [5.5, 10.0, 3.5]}],
      shots=[sh(0, "prop:кровать", "medium", -60, world_az=True, height="high")], life=[0, 0]),
 # 46 so it's not quite me telling you this story (Leo stands up: evil grin, growl)
 dict(n=9, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "face", "face": "neutral", "at": 0}, {"who": "leo", "do": "face", "face": "evil", "at": "w5"}],
      sfx=[["growl", "w5", 0.8]],
      shots=[sh(0, "leo", "medium", 0), sh("w5", "leo", "close", 0)], life=[0, 0]),
 # 47 how many alarm clocks do you have?
 dict(n=4, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "hold", "item": "budilnik", "at": 0}, {"who": "leo", "do": "face", "face": "evil", "at": 0}],
      shots=[sh(0, "leo", "medium", 0)], life=[0, 0]),
 # 48 write in the comments
 dict(n=3, set="bedroom", place={"leo": [0, 0, 0]},
      do=[{"who": "leo", "do": "face", "face": "evil", "at": 0}, {"who": "leo", "do": "point", "xy": [0, 12], "at": 0.1, "face": "grin"}],
      shots=[sh(0, "leo", "close", 0)], life=[0, 0]),
]

plan = {"cast": {"leo": "remy", "mia": "lily", "mama": "mom", "fizruk": "fizruk", "pocht": "pochtalyon", "jeks": "klass_boy",
                 "kai": "kai", "nora": "nora", "rosa": "rosa"}, "belly": False, "beats": []}
TM = json.load(open(clip + "/timings.json"))
WT = [t[0] for t in TM["times"]]


def secs(v, k0, first):
    """'wN[+x]' or seconds -> seconds from the beat start (beat 0 starts at 0, the others at their first word)."""
    if isinstance(v, (int, float)):
        return float(v)
    import re
    m = re.match(r"w(\d+)\s*([+-]\s*[\d.]+)?$", v)
    start = 0.0 if first else WT[k0]
    return WT[k0 + int(m.group(1))] - start + (float(m.group(2).replace(" ", "")) if m.group(2) else 0.0)


k = 0
for bi, b in enumerate(beats):
    for p_ in b.get("props", []):
        if "_ring" in p_:
            r0, r1 = p_.pop("_ring")
            p_["path"] = ring(p_["pos"][0], p_["pos"][1], p_["pos"][2], secs(r0, k, bi == 0), secs(r1, k, bi == 0), p_["yaw"])
    n = b.pop("n")
    plan["beats"].append(dict(text=" ".join(toks[k:k + n]), **b))
    k += n
assert k == len(toks), (k, len(toks))
json.dump(plan, open(clip + "/plan.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("beats", len(plan["beats"]), "words", k)
