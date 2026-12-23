"""Parallel CI capture of actual vehicle models. No reference image is synthesized."""
import argparse, base64, json, os, pathlib, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright

def main():
    ap=argparse.ArgumentParser()
    ap.add_argument("--shard",type=int,default=0)
    ap.add_argument("--shards",type=int,default=1)
    ap.add_argument("--out",default="qa-output")
    ap.add_argument("--refs",default="assets/vehicle-references/silhouettes.json")
    args=ap.parse_args()
    if not 0 <= args.shard < args.shards: raise ValueError("invalid shard")
    out=pathlib.Path(args.out);out.mkdir(parents=True,exist_ok=True)
    refs=pathlib.Path(args.refs)
    records=json.loads(refs.read_text()) if refs.exists() else {}
    root=pathlib.Path.cwd()
    three=pathlib.Path(os.environ.get("THREE_PATH","/tmp/vehicle-qa-deps/node_modules/three")).resolve()
    server=subprocess.Popen([sys.executable,"-m","http.server","8765","--bind","127.0.0.1"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    rows=[]
    try:
        for _ in range(50):
            try:
                urllib.request.urlopen("http://127.0.0.1:8765/vehicle-silhouette-qa.html",timeout=1).close();break
            except OSError: time.sleep(.2)
        with sync_playwright() as p:
            browser=p.chromium.launch(headless=True,args=["--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"])
            def route_three(route):
                url=route.request.url.split("?")[0]
                rel=url.split("/three@0.165.0/",1)[-1]
                target=(three/rel).resolve()
                if three not in target.parents or not target.is_file(): return route.abort()
                route.fulfill(path=str(target),content_type="application/javascript")
            def new_page(mobile=False):
                page=browser.new_page(viewport={"width":390,"height":844} if mobile else {"width":1280,"height":900},device_scale_factor=1)
                if three.is_dir(): page.route("https://cdn.jsdelivr.net/npm/three@0.165.0/**",route_three)
                page.goto("http://127.0.0.1:8765/vehicle-silhouette-qa.html?batch=1",wait_until="domcontentloaded",timeout=60000)
                page.wait_for_function("window.__silhouetteQA?.version === 2",timeout=60000)
                return page
            page=new_page();ids=page.evaluate("window.__silhouetteQA.ids")[args.shard::args.shards]
            for car in ids:
                row={"id":car}
                try:
                    errors=[];listener=errors.append;page.on("pageerror",listener)
                    for mode,options in [("full",{"views":["side","front","rear","cockpit"],"reference":records.get(car)}),("mobile",{"low":True,"finish":"original","views":["side"]})]:
                        if mode=="mobile":
                            page.set_viewport_size({"width":390,"height":844})
                        else: page.set_viewport_size({"width":1280,"height":900})
                        data=page.evaluate("async ([id,opts]) => await window.__silhouetteQA.capture(id,opts)",[car,options])
                        for view,url in data.pop("images").items():
                            if url: (out/f"{car}-{mode}-{view}.jpg").write_bytes(base64.b64decode(url.split(",",1)[1]))
                        row[mode]=data
                    page.remove_listener("pageerror",listener)
                    row["pageErrors"]=[str(e) for e in errors]
                    print(car,"captured",flush=True)
                except Exception as e:
                    row["error"]=str(e);print(car,"FAILED",str(e),flush=True)
                    page.close();page=new_page()
                rows.append(row)
                (out/"results.json").write_text(json.dumps({"git":os.environ.get("GITHUB_SHA","local"),"rows":rows},indent=2))
            browser.close()
    finally: server.terminate()
    if any("error" in r or r.get("pageErrors") for r in rows): sys.exit(1)

if __name__=="__main__": main()
