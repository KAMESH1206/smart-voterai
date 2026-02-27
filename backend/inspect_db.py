import sqlite3
import os
DB='database.db'
print('DB PATH:', os.path.abspath(DB))
if not os.path.exists(DB):
    print('MISSING')
    raise SystemExit(0)

con = sqlite3.connect(DB)
cur = con.cursor()
try:
    cur.execute('PRAGMA integrity_check;')
    print('integrity_check:', cur.fetchone())
    cur.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = [r[0] for r in cur.fetchall()]
    print('tables:', tables)
    for t in ['users','votes','voters']:
        try:
            cur.execute(f'SELECT count(*) FROM {t};')
            print(f'{t} count:', cur.fetchone()[0])
            cur.execute(f'SELECT * FROM {t} LIMIT 5;')
            rows = cur.fetchall()
            print(f'{t} rows:', rows)
        except Exception as e:
            print(f'Error selecting from {t}:', e)
finally:
    con.close()
