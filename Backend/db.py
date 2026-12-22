import psycopg
from psycopg.rows import dict_row
from config import Config

DSN = (
    f"postgresql://{Config.DB_USER}:{Config.DB_PASSWORD}"
    f"@{Config.DB_HOST}:{Config.DB_PORT}/{Config.DB_NAME}"
)

def get_conn():
    return psycopg.connect(DSN, row_factory=dict_row, autocommit=False)

def execute_query(query, params=None, fetch=True):
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(query, params)
            if fetch:
                return cur.fetchall()
            conn.commit()
            return None
    finally:
        conn.close()

def execute_one(query, params=None):
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(query, params)
            return cur.fetchone()
    finally:
        conn.close()

def execute_insert_returning(query, params):
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(query, params)
            row = cur.fetchone()
            conn.commit()
            return row
    finally:
        conn.close()

def execute_update_returning(query, params):
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(query, params)
            row = cur.fetchone()
            conn.commit()
            return row
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()

def execute_script(sql_script):
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(sql_script)
            conn.commit()
    finally:
        conn.close()

def execute_update(query, params):
    conn = get_conn()
    try:
        with conn.cursor() as cur:
            cur.execute(query, params)
            conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()