import json,urllib.request,urllib.parse,concurrent.futures as cf,sys
def hent(ps,kilde):
    # ps: [(lon,lat)] max 50
    u="https://ws.geonorge.no/hoydedata/v1/"+(f"datakilder/{kilde}/" if kilde else "")+"punkt?"+urllib.parse.urlencode({"koordsys":4258,"geojson":"false","punkter":json.dumps([[round(a,6),round(b,6)] for a,b in ps])})
    for i in range(4):
        try:
            d=json.load(urllib.request.urlopen(u,timeout=40)); return [p.get("z") for p in d["punkter"]]
        except Exception as e: err=e
    print("feil",err,file=sys.stderr); return [None]*len(ps)
def alle(ps,kilde=None):
    b=[ps[i:i+50] for i in range(0,len(ps),50)]
    with cf.ThreadPoolExecutor(6) as ex: r=list(ex.map(lambda x:hent(x,kilde),b))
    return [z for x in r for z in x]
