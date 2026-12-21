"""Install pinned browser dependencies without a Node runtime."""
from pathlib import Path
import tarfile
from urllib.request import urlopen
from shutil import copyfileobj

root = Path(__file__).resolve().parent / "static/vendor"
packages = {
    "three": ("0.160.1", ("build/three.module.min.js", "examples/jsm/controls/OrbitControls.js",
                        "examples/jsm/environments/RoomEnvironment.js", "examples/jsm/utils/BufferGeometryUtils.js")),
    "plotly.js-dist-min": ("2.35.2", ("plotly.min.js",)),
    "mathjax": ("3.2.2", ("es5/tex-svg.js",)),
    "lucide": ("0.468.0", ("dist/umd/lucide.min.js",)),
}
for name, (version, files) in packages.items():
    if all((root / name / Path(path).name).is_file() for path in files):
        continue
    url = f"https://registry.npmjs.org/{name}/-/{name}-{version}.tgz"
    print(url, flush=True)
    with urlopen(url, timeout=90) as response, tarfile.open(fileobj=response, mode="r|gz") as archive:
        for member in archive:
            path = member.name.removeprefix("package/")
            if member.isfile() and (path in files or path in ("LICENSE", "LICENSE.md", "LICENSE.txt")):
                target = root / name / Path(path).name
                target.parent.mkdir(parents=True, exist_ok=True)
                with archive.extractfile(member) as source, target.open("wb") as output:
                    copyfileobj(source, output)
    for path in files:
        if not (root / name / Path(path).name).is_file():
            raise FileNotFoundError(path)
