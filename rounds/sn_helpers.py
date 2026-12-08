# Ayudantes del workbench de Composio (sesion «moon») para publicar SupportNear.
# Cargar en el workbench con exec(...). Usan run_composio_tool / proxy_execute, que solo existen alli.
import json, time, datetime
PROJECT = 'oykcsmextclpdnugixqz'
BUCKET = 'sn-deploy-530bed35a65b9f45'
WF = 391906208
REPO = '/repos/calory89/webs-estaticas'

def sq(q):
    r, e = run_composio_tool('SUPABASE_BETA_RUN_SQL_QUERY', {'ref': PROJECT, 'query': q})
    return e if e else (r.get('data', r) if isinstance(r, dict) else r)

def gh(method, path, body=None, qp=None):
    r, e = proxy_execute(method, 'https://api.github.com' + path, 'github', query_params=qp, body=body)
    return e if e else r

def open_bucket(prefix):
    return sq("""update storage.buckets set public = true where id = '%s';
drop policy if exists sn_tmp_ins on storage.objects; drop policy if exists sn_tmp_sel on storage.objects; drop policy if exists sn_tmp_del on storage.objects;
create policy sn_tmp_ins on storage.objects for insert to anon with check (bucket_id = '%s' and name like '%s/%%');
create policy sn_tmp_sel on storage.objects for select to anon using (bucket_id = '%s' and name like '%s/%%');
create policy sn_tmp_del on storage.objects for delete to anon using (bucket_id = '%s' and name like '%s/%%');
select public from storage.buckets where id = '%s';""" % (BUCKET, BUCKET, prefix, BUCKET, prefix, BUCKET, prefix, BUCKET))

def close_bucket():
    return sq("""drop policy if exists sn_tmp_ins on storage.objects; drop policy if exists sn_tmp_sel on storage.objects; drop policy if exists sn_tmp_del on storage.objects;
update storage.buckets set public = false where id = '%s';
select (select count(*) from storage.objects where bucket_id = '%s') as objs,
       (select count(*) from pg_policies where policyname like 'sn_tmp_%%') as pols,
       (select public from storage.buckets where id = '%s') as pub;""" % (BUCKET, BUCKET, BUCKET))

def dispatch(branch, script, message, dry):
    t0 = datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    gh('POST', REPO + '/actions/workflows/%d/dispatches' % WF,
       body={'ref': 'main', 'inputs': {'branch': branch, 'script': script, 'message': message, 'dry_run': 'true' if dry else 'false'}})
    return t0

def runs_since(t0):
    x = gh('GET', REPO + '/actions/workflows/%d/runs' % WF, qp={'per_page': 5})
    return [(r['id'], r['status'], r['conclusion']) for r in x.get('data', x).get('workflow_runs', []) if r['created_at'] >= t0]

def run_log(run_id, pat=r'aplicada|files changed|files in branch|Error|Traceback|AssertionError'):
    import re
    j = gh('GET', REPO + '/actions/runs/%d/jobs' % run_id); jd = j.get('data', j)['jobs'][0]
    lg = gh('GET', REPO + '/actions/jobs/%d/logs' % jd['id']); t = lg.get('data', lg) if isinstance(lg, dict) else lg
    t = t if isinstance(t, str) else json.dumps(t)
    return [l[-200:] for l in t.replace('\\n', '\n').splitlines() if re.search(pat, l)][-12:]

def branch_head(b):
    br = gh('GET', REPO + '/branches/' + b.replace('/', '%2F')); bd = br.get('data', br)
    return bd.get('commit', {}).get('sha'), bd.get('commit', {}).get('commit', {}).get('message', '')[:120]

def go(branch, script, msg, dry, tries=7):
    t0 = dispatch(branch, script, msg, dry); rs = []
    for _ in range(tries):
        time.sleep(10); rs = runs_since(t0)
        if rs and rs[0][1] == 'completed': break
    return rs, (run_log(rs[0][0]) if rs and rs[0][1] == 'completed' else None)
