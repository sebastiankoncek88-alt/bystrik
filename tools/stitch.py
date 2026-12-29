#!/usr/bin/env python3
"""Google Stitch (návrhy obrazoviek) cez MCP: https://stitch.googleapis.com/mcp
Kľúč: najlepšie ako sieťové tajomstvo prostredia (host stitch.googleapis.com, hlavička X-Goog-Api-Key) – potom ho proxy pridá sama.
Inak premenná STITCH_API_KEY len pre jeden príkaz. Kľúč NIKDY nedávaj do repa ani do chatu.
  python3 tools/stitch.py new "Názov projektu"                      -> id projektu
  python3 tools/stitch.py screen <projekt> "popis obrazovky" [<designSystem>] [out.png]
  python3 tools/stitch.py tools                                      -> zoznam nástrojov Stitch
"""
import base64, json, os, re, subprocess, sys

def call(name, args, timeout=900):
    body = json.dumps({"jsonrpc": "2.0", "id": 1, "method": "tools/call" if name != 'tools' else 'tools/list', "params": {"name": name, "arguments": args} if name != 'tools' else {}})
    h = ['-H', 'Content-Type: application/json', '-H', 'Accept: application/json, text/event-stream']
    if os.environ.get('STITCH_API_KEY'): h += ['-H', 'X-Goog-Api-Key: ' + os.environ['STITCH_API_KEY']]
    r = subprocess.run(['curl', '-s', '-m', str(timeout), 'https://stitch.googleapis.com/mcp', *h, '--data-binary', '@-'], input=body.encode(), capture_output=True)
    out = r.stdout.decode()
    if 'data:' in out and not out.lstrip().startswith('{'): out = [l[5:] for l in out.splitlines() if l.startswith('data:')][-1]
    return json.loads(out)

def main():
    a = sys.argv[1:]
    if not a: print(__doc__); return
    if a[0] == 'tools': print('\n'.join(t['name'] for t in call('tools', {})['result']['tools'])); return
    if a[0] == 'new': print(call('create_project', {'title': a[1]})['result']['structuredContent']['name'].split('/')[-1]); return
    if a[0] == 'screen':
        args = {'projectId': a[1], 'deviceType': 'MOBILE', 'prompt': a[2]}
        if len(a) > 3 and a[3]: args['designSystem'] = a[3]
        r = json.dumps(call('generate_screen_from_text', args))
        files = re.findall(r'projects/\d+/files/[a-f0-9]+', r); ds = re.findall(r'assets/[a-f0-9]+', r)
        print('designSystem:', ds[0] if ds else '-')
        if files:
            d = call('download_file', {'name': files[0]})['result'].get('structuredContent', {})
            if d.get('image'):
                p = a[4] if len(a) > 4 else 'stitch.png'; open(p, 'wb').write(base64.b64decode(d['image'])); print('obrázok:', p)
        return
    print(__doc__)

main()
