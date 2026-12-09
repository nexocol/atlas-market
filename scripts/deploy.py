"""Publica el catálogo y la aplicación en el Worker atlas-market."""
import base64
import hashlib
import json
import mimetypes
import os
from pathlib import Path
import subprocess
import sys
import urllib.error
import urllib.request
import uuid

def multipart(parts):
    boundary = uuid.uuid4().hex
    body = bytearray()
    for name, filename, mime, content in parts:
        body.extend(('--' + boundary + '\r\nContent-Disposition: form-data; name="' + name + '"').encode())
        if filename:
            body.extend(('; filename="' + filename + '"').encode())
        body.extend(('\r\nContent-Type: ' + mime + '\r\n\r\n').encode())
        body.extend(content)
        body.extend(b'\r\n')
    body.extend(('--' + boundary + '--\r\n').encode())
    return body, 'multipart/form-data; boundary=' + boundary

def call(method, path, token, payload, content_type='application/json'):
    data = json.dumps(payload).encode() if content_type == 'application/json' else bytes(payload)
    request = urllib.request.Request(base_url + path, method=method, data=data, headers={
        'Authorization': 'Bearer ' + token, 'Content-Type': content_type})
    try:
        with urllib.request.urlopen(request, timeout=90) as response:
            return json.load(response)['result']
    except urllib.error.HTTPError as error:
        raise SystemExit(f'Cloudflare {error.code} · {error.read().decode()[:800]}') from error

def deploy():
    subprocess.run(['node','scripts/build.mjs'], check=True)
    root = Path('public')
    manifest, files = {}, {}
    for file in sorted(root.rglob('*')):
        if not file.is_file() or file.name in {'_headers','_redirects'}:
            continue
        content = file.read_bytes()
        fingerprint = hashlib.sha256(content + file.suffix.encode()).hexdigest()[:32]
        manifest['/' + file.relative_to(root).as_posix()] = {'hash':fingerprint, 'size':len(content)}
        files[fingerprint] = file
    target = '/workers/scripts/atlas-market'
    session = call('POST', target + '/assets-upload-session', token, {'manifest':manifest})
    completed = session['jwt'] if not session['buckets'] else None
    for bucket in session['buckets']:
        parts = [(key, key, mimetypes.guess_type(files[key].name)[0] or 'application/octet-stream',
                  base64.b64encode(files[key].read_bytes())) for key in bucket]
        payload, content_type = multipart(parts)
        uploaded = call('POST','/workers/assets/upload?base64=true',session['jwt'],payload,content_type)
        if uploaded and uploaded.get('jwt'):
            completed = uploaded['jwt']
    if not completed:
        raise SystemExit('Cloudflare no confirmó la carga de todos los archivos.')
    bindings = [{'type':'assets','name':'ASSETS'},
                {'type':'durable_object_namespace','name':'ATLAS_STORE','class_name':'AtlasStore'}]
    metadata = {'main_module':'worker.js','compatibility_date':'2025-06-01',
                'assets':{'jwt':completed,'config':{'html_handling':'auto-trailing-slash',
                         'not_found_handling':'none','_headers':(root/'_headers').read_text()}},
                'bindings':bindings, 'keep_bindings':['secret_text']}
    if '--first-install' in sys.argv:
        activation = os.environ['ATLAS_ACTIVATION']
        if len(activation) < 32:
            raise SystemExit('Usa un código aleatorio de al menos 32 caracteres.')
        bindings.append({'type':'secret_text','name':'SETUP_HASH','text':hashlib.sha256(activation.encode()).hexdigest()})
        metadata['migrations'] = {'new_tag':'v1','new_sqlite_classes':['AtlasStore']}
    body, mime = multipart([('metadata',None,'application/json',json.dumps(metadata).encode()),
                            ('worker.js','worker.js','application/javascript+module',Path('dist/server/index.js').read_bytes())])
    call('PUT',target,token,body,mime)
    call('POST',target+'/subdomain',token,{'enabled':True,'previews_enabled':False})
    print('Publicación completada.')

if __name__ == '__main__':
    base_url = 'https://api.cloudflare.com/client/v4/accounts/' + os.environ['CLOUDFLARE_ACCOUNT_ID']
    token = os.environ['CLOUDFLARE_API_TOKEN']
    deploy()
