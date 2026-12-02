import json, sys
clip = sys.argv[1]
toks = open(clip + "/script.txt", encoding="utf8").read().split()
BOW = {"head.nod": 42, "torso.pitch": 28}
BOW2 = {"head.nod": 55, "torso.pitch": 34}
HELD_UP = {"arms.swing": [128, 128], "arms.raise": [-8, -8], "head.nod": -10}
LOOK_HANDS = {"arms.swing": [72, 72], "arms.twist": [24, 24], "head.nod": 14}
SEATED = {"nora": "seat6", "klass_boy": "seat7", "klass_girl": "seat10", "rosa": "seat11"}
CL_KIDS = {"nora": [10.25, -4.5, 0], "klass_boy": [-10.25, -9.5, 0], "klass_girl": [1.25, -9.5, 0], "rosa": [7.75, -9.5, 0]}


def kids_sit():
    return [{"who": k, "do": "sit", "on": s, "at": 0} for k, s in SEATED.items()]


beats = [
 # 0 hook: a kid lies, the nose shoots out and knocks a girl over
 dict(n=10, set="school_front", place={"vrun": [-4, 0.5, -75], "zoe": [1.4, 1.9, 75]}, nose={"vrun": 0.6},
      do=[{"who": "vrun", "do": "face", "face": "smug", "at": 0},
          {"who": "vrun", "do": "nose", "to": 5.2, "at": 0.12, "dur": 0.22},
          {"who": "zoe", "do": "fall_back", "at": 0.3},
          {"who": "vrun", "do": "shock", "at": "w4"}], life=[3, 2]),
 # 1 bathroom: "I brushed my teeth" -> nose through the bathroom door, mom falls
 dict(n=11, set="bathroom_hall", place={"malchik": [-4.5, 0.0, -75], "mama": [5.0, 2.5, 75]},
      do=[{"who": "malchik", "do": "hold", "item": "toothbrush", "at": 0, "until": "w9"},
          {"who": "mama", "do": "face", "face": "sus", "at": 0},
          {"who": "malchik", "do": "face", "face": "smug", "at": "w1"},
          {"who": "malchik", "do": "nose", "to": 9.0, "at": "w7", "dur": 0.25},
          {"who": "mama", "do": "face", "face": "shock", "at": "w8"},
          {"who": "mama", "do": "fall_back", "at": "w9"}],
      sfx=[["thud", "w8", 0.8]],
      shots=[{"at": 0, "on": "malchik", "size": "medium", "az": -35},
             {"at": "w4", "on": "mama", "size": "medium", "az": 30},
             {"at": "w7", "on": ["malchik", "mama"], "size": "wide", "az": 90, "height": "chest"}]),
 # 2 the mayor's nose carried by three helpers
 dict(n=11, set="town_hall", place={"mer": [-7.5, -4.2, -75], "pom1": [-4.0, -4.5, 0], "pom2": [0.3, -3.4, 0],
                                     "pom3": [4.4, -2.3, 0]}, nose={"mer": 12.5},
      do=[{"who": "mer", "do": "face", "face": "smug", "at": 0}]
         + [{"who": p, "do": "pose", "pose": HELD_UP, "keep": True, "at": 0} for p in ("pom1", "pom2", "pom3")]
         + [{"who": "mer", "do": "wave", "at": "w3"}, {"who": "pom2", "do": "face", "face": "pain", "at": "w7"}],
      life=[4, 2]),
 # 3 nose touches the ground -> wooden forever
 dict(n=9, set="park", place={"kai": [-1.0, 0.5, -75], "nora": [6.5, 2.0, 75]}, nose={"kai": 4.6},
      do=[{"who": "kai", "do": "face", "face": "worried", "at": 0},
          {"who": "kai", "do": "pose", "pose": BOW2, "keep": True, "at": "w2"},
          {"who": "kai", "do": "face", "face": "terror", "at": "w3"},
          {"who": "kai", "do": "wood", "at": "w7"},
          {"who": "nora", "do": "shock", "at": "w7+0.2"}], life=[3, 2]),
 # 4-6 Leo, the honest kid with the smallest nose
 dict(n=8, set="school_hall", place={"leo": [0, 0.5, 0]},
      do=[{"who": "leo", "do": "wave", "at": "w1"}, {"who": "leo", "do": "face", "face": "happy", "at": 0}],
      life=[4, 2]),
 dict(n=4, set="school_hall", place={"leo": [0, 0.5, 0]},
      do=[{"who": "leo", "do": "pose", "pose": "hips", "face": "smug", "at": 0},
          {"who": "leo", "do": "look", "turn": 25, "at": "w1"}, {"who": "leo", "do": "look", "turn": -25, "at": "w2"}],
      life=[3, 1]),
 dict(n=7, set="school_hall", place={"leo": [0, 0.5, 0], "nora": [-4.5, 2.0, 40], "rosa": [4.5, 2.0, -40],
                                      "klass_girl": [-8.0, 1.0, 55]},
      nose={"nora": 2.2, "rosa": 2.8, "klass_girl": 1.6},
      do=[{"who": "leo", "do": "face", "face": "sad", "at": "w1"},
          {"who": "nora", "do": "point", "xy": [0, 0.5], "face": "joy", "at": "w2"},
          {"who": "rosa", "do": "point", "xy": [0, 0.5], "face": "grin", "at": "w2+0.2"},
          {"who": "klass_girl", "do": "face", "face": "joy", "at": "w3"}], life=[3, 0]),
 # 7 Max lies every five minutes
 dict(n=8, set="school_hall", place={"max": [2.6, 0.5, 50], "leo": [-2.6, 0.5, -50]}, nose={"max": 1.4},
      do=[{"who": "max", "do": "face", "face": "smug", "at": 0},
          {"who": "max", "do": "nose", "to": 2.4, "at": "w4"},
          {"who": "max", "do": "nose", "to": 3.4, "at": "w6"},
          {"who": "leo", "do": "pose", "pose": "facepalm", "face": "worried", "at": "w6"}], life=[3, 1]),
 # 8 Monday: the nose lies on the desk
 dict(n=7, set="classroom", place=dict({"max": [-1.25, -4.5, 0], "leo": [-7.75, -4.5, 0], "uchitel": [13.0, 1.5, 30]},
                                       **{k: v for k, v in CL_KIDS.items()}),
      nose={"max": 2.0},
      do=kids_sit() + [{"who": "max", "do": "sit", "on": "seat3", "at": 0}, {"who": "leo", "do": "sit", "on": "seat2", "at": 0},
          {"who": "max", "do": "nose", "to": 3.4, "at": "w3"},
          {"who": "max", "do": "pose", "pose": {"head.nod": 34}, "keep": True, "at": "w4"},
          {"who": "max", "do": "face", "face": "blank", "at": "w4"}],
      shots=[{"at": 0, "on": "max", "size": "wide", "az": 0}, {"at": "w3", "on": "max", "size": "close", "az": 15},
             {"at": "w5", "on": "max", "size": "medium", "az": -35}],
      signs=[{"text": "ПОНЕДЕЛЬНИК", "pos": [0, -2.5, 7.4], "show": 0, "size": 1.0}], life=[0, 0]),
 # 9 Tuesday: knocked the lamp over
 dict(n=6, set="classroom", place={"max": [8.0, 5.6, 0], "uchitel": [3.0, 1.0, -40]}, nose={"max": 6.0},
      do=[{"who": "max", "do": "turn", "yaw": -90, "at": "w2"},
          {"who": "max", "do": "face", "face": "shock", "at": "w4"},
          {"who": "uchitel", "do": "shock", "at": "w4"}],
      props=[{"prop": "lamp", "name": "lamp", "pos": [14.4, 5.6, 2.88], "hide": "w2+0.3"},
             {"prop": "lamp_broken", "name": "lamp_broken", "pos": [14.0, 5.4, 2.88], "show": "w2+0.3"}],
      sfx=[["thud", "w2+0.3", 0.7]],
      signs=[{"text": "ВТОРНИК", "pos": [6, 4, 8.0], "show": 0, "size": 1.0}], life=[0, 0]),
 # 10 Wednesday: three centimetres to the floor
 dict(n=9, set="classroom", place={"max": [1.8, 3.0, 40], "leo": [-3.4, 3.0, -40]}, nose={"max": 4.6},
      do=[{"who": "max", "do": "pose", "pose": BOW, "keep": True, "at": 0},
          {"who": "max", "do": "face", "face": "terror", "at": "w2"},
          {"who": "leo", "do": "shock", "at": "w5"}],
      signs=[{"text": "СРЕДА", "pos": [0, 3, 8.2], "show": 0, "size": 1.0}], life=[0, 0]),
 # 11 the only way out: tell your scariest truth (teacher at the board)
 dict(n=11, set="classroom", place={"uchitel": [-4.5, -11.2, 0], "max": [1.8, 3.0, 40], "leo": [-3.4, 3.0, -40]},
      nose={"max": 4.6},
      do=[{"who": "max", "do": "pose", "pose": BOW, "keep": True, "at": 0},
          {"who": "uchitel", "do": "face", "face": "talk", "at": 0},
          {"who": "uchitel", "do": "point", "xy": [-4.5, -16], "at": "w2"},
          {"who": "uchitel", "do": "wave", "at": "w6"},
          {"who": "leo", "do": "face", "face": "worried", "at": "w5"}],
      shots=[{"at": 0, "on": "uchitel", "size": "medium", "az": 0}, {"at": "w4", "on": "uchitel", "size": "close", "az": 20},
             {"at": "w6", "on": "leo", "size": "medium", "az": 0}, {"at": "w8", "on": "max", "size": "medium", "az": 10}],
      life=[0, 0]),
 # 12 then the nose gets small at once (Rosa tells the truth)
 dict(n=5, set="classroom", place={"rosa": [6.5, 2.5, 30], "leo": [-3.4, 3.0, -40], "max": [1.8, 3.0, 40]},
      nose={"rosa": 3.0, "max": 4.6},
      do=[{"who": "max", "do": "pose", "pose": BOW, "keep": True, "at": 0},
          {"who": "rosa", "do": "face", "face": "talk", "at": 0},
          {"who": "rosa", "do": "nose", "to": 0.0, "at": "w2"},
          {"who": "rosa", "do": "face", "face": "joy", "at": "w2+0.1"}],
      shots=[{"at": 0, "on": "rosa", "size": "medium", "az": 0}, {"at": "w2", "on": "rosa", "size": "close", "az": 15}],
      life=[0, 0]),
 # 13-14 Leo grabs Max: "Tell me! Your scariest truth!"
 dict(n=6, set="classroom", place={"max": [1.8, 3.0, 40], "leo": [-3.4, 3.0, -40]}, nose={"max": 4.6},
      do=[{"who": "max", "do": "pose", "pose": BOW, "keep": True, "at": 0},
          {"who": "leo", "do": "walk", "to": [-2.2, 3.0], "at": 0},
          {"who": "leo", "do": "pose", "pose": "hold_forward", "face": "angry", "at": "w2", "keep": True},
          {"who": "leo", "do": "face", "face": "scream", "at": "w5"}], life=[0, 0]),
 dict(n=3, set="classroom", place={"max": [1.8, 3.0, 40], "leo": [-2.2, 3.0, -40]}, nose={"max": 4.6},
      do=[{"who": "max", "do": "pose", "pose": BOW, "keep": True, "at": 0},
          {"who": "leo", "do": "pose", "pose": "hold_forward", "face": "furious", "at": 0, "keep": True},
          {"who": "leo", "do": "face", "face": "scream", "at": "w1"}], life=[0, 0]),
 # 15 Max cried and turned away
 dict(n=4, set="classroom", place={"max": [1.8, 3.0, 40], "leo": [-2.2, 3.0, -40]}, nose={"max": 4.6},
      do=[{"who": "max", "do": "pose", "pose": BOW, "keep": True, "at": 0},
          {"who": "max", "do": "face", "face": "cry", "at": "w1"},
          {"who": "max", "do": "turn", "yaw": -40, "at": "w3"},
          {"who": "leo", "do": "face", "face": "worried", "at": "w2"}], life=[0, 0]),
 # 16 the nose went lower
 dict(n=4, set="classroom", place={"max": [1.8, 3.0, -40], "leo": [-2.2, 3.0, -40]}, nose={"max": 4.6},
      do=[{"who": "max", "do": "pose", "pose": BOW, "keep": True, "at": 0},
          {"who": "max", "do": "face", "face": "sob", "at": 0},
          {"who": "max", "do": "pose", "pose": BOW2, "keep": True, "at": "w1"},
          {"who": "max", "do": "nose", "to": 4.9, "at": "w2"}], life=[0, 0]),
 # 17-18 two centimetres... one
 dict(n=3, set="classroom", place={"max": [1.8, 3.0, -40], "leo": [-2.2, 3.0, -40]}, nose={"max": 4.9},
      do=[{"who": "max", "do": "pose", "pose": BOW2, "keep": True, "at": 0},
          {"who": "max", "do": "face", "face": "terror", "at": 0},
          {"who": "max", "do": "nose", "to": 5.15, "at": "w2"}],
      shots=[{"at": 0, "on": "max", "size": "close", "az": 60}, {"at": "w2", "on": "max", "size": "medium", "az": 25}],
      life=[0, 0]),
 # 19-21 "Fine!" Max shouted. "Leo, I've lied to you all this time!"
 dict(n=9, set="classroom", place={"max": [1.8, 3.0, -40], "leo": [-2.2, 3.0, -40]}, nose={"max": 5.15},
      do=[{"who": "max", "do": "pose", "pose": BOW2, "keep": True, "at": 0},
          {"who": "max", "do": "pose", "pose": "neutral", "face": "scream", "at": 0.05},
          {"who": "max", "do": "turn", "yaw": 40, "at": "w3"},
          {"who": "max", "do": "face", "face": "cry", "at": "w4"},
          {"who": "leo", "do": "shock", "at": "w6"}], life=[0, 0]),
 # 22 "You're not an ordinary boy."
 dict(n=4, set="classroom", place={"max": [1.8, 3.0, 40], "leo": [-2.2, 3.0, -40]}, nose={"max": 5.15},
      do=[{"who": "max", "do": "face", "face": "sad", "at": 0}, {"who": "leo", "do": "face", "face": "worried", "at": "w2"}],
      life=[0, 0]),
 # 23-24 "Dad made you. Out of wood." (flashback in the driveway)
 dict(n=5, set="driveway", place={"papa": [-1.6, 0.5, -40], "leo": [1.6, 0.5, 40]}, wood=["leo"],
      do=[{"who": "papa", "do": "face", "face": "happy", "at": 0},
          {"who": "papa", "do": "hug", "to": "leo", "at": "w1"},
          {"who": "leo", "do": "face", "face": "blank", "at": 0}],
      shots=[{"at": 0, "on": "papa", "size": "medium", "az": 0}, {"at": "w1", "on": ["papa", "leo"], "size": "wide", "az": 0, "world_az": True},
             {"at": "w3", "on": "leo", "size": "close", "az": 0}], life=[2, 0]),
 # 25 his nose snapped small
 dict(n=7, set="classroom", place={"max": [1.8, 3.0, 40], "leo": [-2.2, 3.0, -40]}, nose={"max": 5.15},
      do=[{"who": "max", "do": "nose", "to": 0.0, "at": "w3", "dur": 0.12},
          {"who": "max", "do": "face", "face": "joy", "at": "w5"},
          {"who": "leo", "do": "face", "face": "shock", "at": "w6"}], life=[0, 0]),
 # 26 I looked at my hands
 dict(n=5, set="classroom", place={"leo": [-2.0, 3.0, 0], "max": [3.0, 3.0, 50]},
      do=[{"who": "leo", "do": "pose", "pose": LOOK_HANDS, "face": "worried", "keep": True, "at": "w1"}], life=[0, 0]),
 # 27-28 knocked on them: knock-knock (he IS wood)
 dict(n=4, set="classroom", place={"leo": [-2.0, 3.0, 0], "max": [3.0, 3.0, 50]},
      do=[{"who": "leo", "do": "pose", "pose": LOOK_HANDS, "keep": True, "at": 0},
          {"who": "leo", "do": "wood", "at": "w0"},
          {"who": "leo", "do": "face", "face": "shock", "at": "w3"}],
      sfx=[["thud", "w3", 0.7], ["thud", "w3+0.2", 0.7]],
      shots=[{"at": 0, "on": "leo", "size": "close", "az": 15}, {"at": "w3", "on": "leo", "size": "xclose", "az": -10}],
      life=[0, 0]),
 # 29 that's why my nose never grew
 dict(n=7, set="classroom", place={"leo": [-2.0, 3.0, 0], "max": [3.0, 3.0, 50]}, wood=["leo"],
      do=[{"who": "leo", "do": "face", "face": "terror", "at": 0}, {"who": "max", "do": "shock", "at": "w2"}],
      life=[0, 0]),
 # 30-31 I'm not the most honest in town. I'm just already wooden.
 dict(n=10, set="classroom", place=dict({"leo": [-2.0, 3.0, 0], "max": [3.0, 3.0, 50], "uchitel": [-8.0, 5.0, -40]},
                                        **{k: v for k, v in CL_KIDS.items()}), wood=["leo"],
      do=kids_sit() + [{"who": "leo", "do": "face", "face": "sad", "at": 0},
          {"who": "uchitel", "do": "shock", "at": "w2"}] + [{"who": k, "do": "face", "face": "shock", "at": "w3"} for k in CL_KIDS],
      shots=[{"at": 0, "on": ["leo", "max"], "size": "wide", "az": 0}, {"at": "w6", "on": "leo", "size": "close", "az": 0}],
      life=[0, 0]),
]
def sh(at, on, size="medium", az=0, **kw):
    return dict(at=at, on=on, size=size, az=az, **kw)


SHOTS = {
    0: [sh(0, ["vrun", "zoe"], "wide", 0, world_az=True), sh("w3", "vrun", "close", -50), sh("w7", "zoe", "medium", -40, world_az=True)],
    1: [sh(0, "malchik", "medium", -35), sh("w4", "mama", "medium", -25), sh("w7", "malchik", "medium", -45), sh("w8+0.1", "mama", "wide", -20)],
    2: [sh(0, ["mer", "pom1", "pom2", "pom3"], "wide", 0, world_az=True), sh("w4", "mer", "close", -50),
        sh("w8", "pom2", "medium", 0)],
    3: [sh(0, ["kai", "nora"], "wide", 0, world_az=True), sh("w3", "kai", "medium", -68), sh("w7", ["kai", "nora"], "wide", 0, world_az=True)],
    4: [sh(0, "leo", "medium", 0), sh("w4", "leo", "close", 15)],
    5: [sh(0, "leo", "medium", -15)],
    6: [sh(0, "leo", "medium", 0), sh("w2", "nora", "medium", -45), sh("w3+0.3", "rosa", "medium", 45), sh("w5", "leo", "close", 0)],
    7: [sh(0, "max", "medium", -45), sh("w4", "max", "close", -45), sh("w6", "leo", "medium", 0)],
    8: [sh(0, "max", "wide", 0), sh("w3", "max", "close", 45), sh("w5", "max", "medium", -45)],
    9: [sh(0, "max", "wide", 0), sh("w2+0.2", "max", "medium", -60), sh("w4", "uchitel", "medium", 0)],
    10: [sh(0, "max", "medium", -45), sh("w3", "max", "close", -50), sh("w6", "leo", "medium", 0)],
    11: [sh(0, "uchitel", "medium", 0), sh("w4", "uchitel", "close", 20), sh("w6", "leo", "medium", 0), sh("w8", "max", "medium", -45)],
    12: [sh(0, "rosa", "medium", -45), sh("w2", "rosa", "close", -45)],
    13: [sh(0, "leo", "medium", 0), sh("w2", "max", "medium", -45), sh("w5", "leo", "close", 0)],
    14: [sh(0, "leo", "close", 0), sh("w1", "max", "medium", -45)],
    15: [sh(0, "max", "medium", -45), sh("w3+0.45", "max", "close", 45)],
    16: [sh(0, "max", "medium", 45), sh("w2", "max", "close", 45)],
    17: [sh(0, "max", "close", 45), sh("w2", "max", "close", -45)],
    18: [sh(0, "max", "medium", 45), sh("w3+0.45", "max", "close", -45), sh("w6", "leo", "medium", 0)],
    19: [sh(0, "max", "close", -45)],
    21: [sh(0, "max", "medium", -45), sh("w3", "max", "close", -45), sh("w6", "leo", "medium", 0)],
    22: [sh(0, "leo", "medium", 0), sh("w2", "leo", "close", 10)],
}
for i, b in enumerate(beats):
    if i in SHOTS:
        b["shots"] = SHOTS[i]
    if b.get("set") == "school_hall" and "life" in b:
        b["life"] = [1, 1] if i != 7 else [0, 2]
    if b.get("set") in ("town_hall", "park", "school_front"):
        b["life"] = [2, 1]
plan = {"cast": {"leo": "remy", "max": "jax", "vrun": "klass_boy", "malchik": "red", "mama": "mom", "mer": "mayor_ru",
                 "pom1": "pomoshnik1", "pom2": "pomoshnik2", "pom3": "pomoshnik3", "uchitel": "teacher", "zoe": "zoe",
                 "nora": "nora", "kai": "kai", "rosa": "rosa", "klass_boy": "klass_boy", "klass_girl": "klass_girl",
                 "papa": "papa_ru"}, "belly": False, "beats": []}
k = 0
for b in beats:
    n = b.pop("n")
    b = dict(text=" ".join(toks[k:k + n]), **b)
    k += n
    plan["beats"].append(b)
assert k == len(toks), (k, len(toks))
json.dump(plan, open(clip + "/plan.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
print("beats", len(plan["beats"]), "words", k)
