"""Resumable segment render for long final renders on machines that can restart mid-job.

  python bounce/tools/story_resume.py <clip> --res 720x1280 --samples 12 --jobs 4 --segs 18,19,25

Each segment renders into <clip>/segs/<i>/raw_<res>/ with Blender's overwrite off, so frames already on disk
survive a restart and are not drawn again. When a segment has all its frames they are copied to
<clip>/segs/<i>/frames, captions are burned in, and "segment <i> <name> ok" is printed (same log line as
story_render.py). Join afterwards with: story_render.py <clip> --only-post.
"""
import argparse, glob, importlib.util, json, os, shutil, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

B = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, B); sys.path.insert(0, os.path.join(B, "tools"))
ap = argparse.ArgumentParser()
ap.add_argument("clip"); ap.add_argument("--res", default="720x1280"); ap.add_argument("--samples", type=int, default=12)
ap.add_argument("--jobs", type=int, default=4); ap.add_argument("--segs", required=True)
args = ap.parse_args()
clip = os.path.abspath(args.clip)
spec = importlib.util.spec_from_file_location("story", os.path.join(clip, "story.py"))
story = importlib.util.module_from_spec(spec); spec.loader.exec_module(story)
import run as R  # noqa: E402
import post  # noqa: E402
W = int(args.res.split("x")[0])


def render_seg(i):
    out = os.path.join(clip, "segs", str(i))
    raw = os.path.join(out, "raw_" + args.res)
    env = dict(os.environ, SEG=str(i), NO_OVERWRITE="1")
    subprocess.run([sys.executable, os.path.join(B, "run.py"), os.path.join(clip, "story.py"), "--fps", str(story.FPS),
                    "--out", out, "--curves"], env=env, capture_output=True, text=True)       # bake only
    data = json.load(open(os.path.join(out, "bake.json")))
    n = len(data["frames"])
    for f in glob.glob(os.path.join(raw, "*.png")):                     # drop empty / cut-off files from a crash
        if os.path.getsize(f) < 1000:
            os.remove(f)
    cmd = [R.blender_exe(), "-b", "--python", os.path.join(B, "render", "blender_render.py"), "--",
           os.path.join(out, "bake.json"), raw, "--res", args.res, "--samples", str(args.samples), "--blur", "0.0", "--dof", "0"]
    r = subprocess.run(cmd, env=env, capture_output=True, text=True)
    have = sorted(glob.glob(os.path.join(raw, "*.png")))
    ok = "RENDERED" in r.stdout and len(have) == n
    if ok:
        fdir = os.path.join(out, "frames")
        shutil.rmtree(fdir, ignore_errors=True); os.makedirs(fdir)
        for f in have:
            shutil.copyfile(f, os.path.join(fdir, os.path.basename(f)))
        post.captions(fdir, data)
        post.sheet(fdir, out, data["fps"])
    print("segment %d %s %s" % (i, story.SEGMENTS[i][0], "ok" if ok else "FAILED (%d/%d frames)" % (len(have), n)), flush=True)
    if not ok:
        print(r.stdout[-1500:], r.stderr[-1500:], flush=True)
    return ok


segs = [int(s) for s in args.segs.split(",")]
with ThreadPoolExecutor(max(1, args.jobs)) as ex:
    res = list(ex.map(render_seg, segs))
sys.exit(0 if all(res) else 1)
