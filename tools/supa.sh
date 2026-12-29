#!/bin/sh
# Supabase cez Management API (token pridáva sieťové tajomstvo prostredia pre api.supabase.com – nikdy ho sem nepíš)
#   tools/supa.sh sql supabase/subor.sql      spustí SQL v projekte
#   tools/supa.sh q "select 1"                 krátky dotaz
#   tools/supa.sh deploy ai                    nasadí supabase/functions/ai/index.ts (overovanie JWT zapnuté)
#   tools/supa.sh functions | secrets          zoznam funkcií / názvov tajomstiev (hodnoty sa nezobrazia)
set -e
cd "$(dirname "$0")/.."
REF=nxxltcpjdvoxomogzwaj
API=https://api.supabase.com/v1/projects/$REF
case "$1" in
  sql) python3 -c "import json,sys;print(json.dumps({'query':open(sys.argv[1]).read()}))" "$2" | curl -s -m 60 -X POST "$API/database/query" -H 'content-type: application/json' --data-binary @-; echo ;;
  q) python3 -c "import json,sys;print(json.dumps({'query':sys.argv[1]}))" "$2" | curl -s -m 60 -X POST "$API/database/query" -H 'content-type: application/json' --data-binary @-; echo ;;
  deploy) JWT=true; [ "$2" = stripe-webhook ] && JWT=false
    curl -s -m 120 -X POST "$API/functions/deploy?slug=$2" -F "metadata={\"entrypoint_path\":\"index.ts\",\"name\":\"$2\",\"verify_jwt\":$JWT}" -F "file=@supabase/functions/$2/index.ts;filename=index.ts"; echo ;;
  functions) curl -s -m 30 "$API/functions" | python3 -c "import json,sys;[print(f['slug'],f['status'],'jwt' if f.get('verify_jwt') else 'bez-jwt','v'+str(f.get('version'))) for f in json.load(sys.stdin)]" ;;
  secrets) curl -s -m 30 "$API/secrets" | python3 -c "import json,sys;print('\n'.join(s['name'] for s in json.load(sys.stdin)))" ;;
  *) sed -n 2,7p "$0"; exit 1 ;;
esac
