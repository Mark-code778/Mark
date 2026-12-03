"""Download Roblox's avatar body files (no Roblox install needed; for Linux / cloud).

    python tools/get_roblox_content.py

Gets the official content-avatar and content-textures2 packages of the current Roblox version from Roblox's own
setup server and unpacks them to ~/.cache/roblox-content/content (body meshes, compositing meshes, default face).
new_character.py then finds them automatically.
"""
import io
import json
import os
import urllib.request
import zipfile

DST = os.path.join(os.path.expanduser("~"), ".cache", "roblox-content", "content")
PKGS = {"content-avatar.zip": "avatar", "content-textures2.zip": "textures"}


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "town-story-engine"}),
                                  timeout=120).read()


def main():
    ver = json.loads(get("https://clientsettings.roblox.com/v2/client-version/WindowsPlayer"))["clientVersionUpload"]
    for pkg, sub in PKGS.items():
        data = get("https://setup.rbxcdn.com/%s-%s" % (ver, pkg))
        out = os.path.join(DST, sub)
        os.makedirs(out, exist_ok=True)
        z = zipfile.ZipFile(io.BytesIO(data))
        for info in z.infolist():                 # Roblox zips use Windows "\\" paths
            rel = info.filename.replace("\\", "/").strip("/")
            if not rel or info.filename.endswith(("/", "\\")):
                continue
            path = os.path.join(out, rel)
            os.makedirs(os.path.dirname(path), exist_ok=True)
            open(path, "wb").write(z.read(info))
        print("got %s (%d KB) -> %s" % (pkg, len(data) // 1024, out))
    print("Roblox body files ready (version %s)" % ver)


if __name__ == "__main__":
    main()
