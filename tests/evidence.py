#!/usr/bin/env python3
"""Independent offline audit. Do not execute code from a downloaded kit."""
import hashlib
import io
import json
from pathlib import Path
import re
import sys
import zipfile

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_media_metadata import check as verify_raster

EXPECTED = {'air', 'meringue', 'vela', 'vyra-cherry', 'vyra-peach', 'vyra-sleeve', 'pli', 'pli-clasp', 'orelle'}
TYPES = ['LoadImage', 'LoadImage', 'LoadImageMask', 'ImageCompositeMasked',
         'SaveImage', 'ImageScale', 'SaveImage', 'MaskToImage', 'ImageScale',
         'ImageScale', 'ImageScale', 'ImageStitch', 'ImageStitch', 'SaveImage']
REVISION = '6e6edc6617abd25c22ee730eee65404aa7dd7236'
BLOCKED = ['/workspace/', '/tmp/', 'C:\\Users\\', 'file://', 'AWS_SECRET_ACCESS_KEY', 'PRIVATE KEY-----']


def sha(data):
    return hashlib.sha256(data).hexdigest()


def image(data):
    verify_raster(data)
    with Image.open(io.BytesIO(data)) as img:
        assert img.format == 'PNG' and img.width <= 2400 and img.height <= 2400
        return np.asarray(img.convert('RGB')).copy()


def audit(folder):
    key = folder.name
    assert re.fullmatch(r'[a-z0-9-]{2,36}', key)
    archive = folder / ('replay-' + key + '.zip')
    public = {'base.png', 'matte.png', 'master.png', 'preview.png', 'review.png',
              'graph-api.json', 'verified.json', 'README.md', archive.name}
    assert {p.name for p in folder.iterdir()} == public, folder
    assert not any(p.is_symlink() for p in folder.iterdir())
    metadata = json.loads((folder / 'verified.json').read_text(encoding='utf-8'))
    raw_graph = (folder / 'graph-api.json').read_bytes()
    graph = json.loads(raw_graph)
    assert metadata['case'] == key and metadata['graph_sha256'] == sha(raw_graph)
    assert metadata['replays'] >= 3 and metadata['has_cache_hits'] is False
    assert metadata['repeatable_rgb'] and metadata['node_count'] == len(graph) == len(TYPES)
    assert metadata['node_types'] == sorted(set(TYPES))
    assert metadata['comfyui_commit'] == REVISION and metadata['purpose'] == 'mask_composite_and_review'
    assert metadata['torch'].endswith('+cpu')
    assert [graph[str(i + 1)]['class_type'] for i in range(len(TYPES))] == TYPES
    assert graph['3']['inputs']['channel'] == 'red'
    assert graph['4']['inputs'] == {'destination': ['1', 0], 'source': ['2', 0],
                                     'mask': ['3', 0], 'x': 0, 'y': 0, 'resize_source': False}
    for node, tag in [('5', 'master'), ('7', 'preview'), ('14', 'review')]:
        assert graph[node]['inputs']['filename_prefix'] == 'northstar-' + key + '-' + tag
    prefix = 'northstar-' + key + '/'
    inputs = ['inputs/northstar-' + key + '-' + role + '.png' for role in ['base', 'revision', 'mask']]
    files = ['README.md', 'graph-api.json', 'verified.json', 'inputs.sha256', 'environment.txt', 'replay.py'] + inputs
    with zipfile.ZipFile(archive) as z:
        assert sorted(z.namelist()) == sorted(prefix + f for f in files)
        assert not z.comment
        assert all(i.file_size <= 12_000_000 and i.external_attr >> 16 == 0o100644 for i in z.infolist())
        assert z.testzip() is None
        payload = {name: z.read(prefix + name) for name in files}
    for name in ['README.md', 'graph-api.json', 'verified.json']:
        assert payload[name] == (folder / name).read_bytes()
    for name in files:
        if not name.endswith('.png'):
            assert not any(b in payload[name].decode('utf-8') for b in BLOCKED), name
    hashes = sorted(sha(payload[path]) + '  ' + path for path in inputs)
    assert sorted(payload['inputs.sha256'].decode('utf-8').splitlines()) == hashes
    assert [graph[str(i)]['inputs']['image'] for i in (1, 2, 3)] == [Path(f).name for f in inputs]
    assert payload[inputs[0]] == (folder / 'base.png').read_bytes()
    assert payload[inputs[2]] == (folder / 'matte.png').read_bytes()
    base, layer, mask = [image(payload[f]) for f in inputs]
    assert base.shape == layer.shape == mask.shape
    h, w, _ = base.shape
    assert (w, h) == (metadata['width'], metadata['height']) and metadata['pixels'] == w * h
    assert np.array_equal(mask[:, :, 0], mask[:, :, 1]) and np.array_equal(mask[:, :, 0], mask[:, :, 2])
    outputs = {}
    for keyname in ('master', 'review', 'preview'):
        data = image((folder / (keyname + '.png')).read_bytes())
        outputs[keyname] = data
        assert metadata['outputs'][keyname] == {'dimensions': [data.shape[1], data.shape[0]],
                                                 'rgb_sha256': sha(data.tobytes())}
    master = outputs['master']
    assert master.shape == base.shape
    assert outputs['review'].shape == (round(h * 400 / w), 1216, 3)
    assert outputs['preview'].shape == (round(h * 480 / w), 480, 3)
    assert (outputs['review'][:, 400:408] == 255).all() and (outputs['review'][:, 808:816] == 255).all()
    levels = mask[:, :, 0]
    held = levels == 0
    replaced = levels == 255
    assert int(held.sum()) == metadata['fully_protected'] > 0
    assert int(replaced.sum()) == metadata['fully_replaced'] > 0
    assert int((~held & ~replaced).sum()) == metadata['feathered']
    assert metadata['protected_changed'] == metadata['replacement_errors'] == 0
    assert np.array_equal(base[held], master[held])
    assert np.array_equal(layer[replaced], master[replaced])
    assert np.any(master != base, axis=2).sum() == metadata['pixels_different_to_base'] > 0
    # Compare in integer code values. One level of rounding only on soft edges.
    for y in range(0, h, 128):
        m, a, b, out = [x[y:y+128].astype(np.int32) for x in (mask, base, layer, master)]
        assert np.max(np.abs(a * (255 - m) + b * m - out * 255)) <= 255
    print(f'{key}: {w}×{h}, {int(held.sum()):,} protected, no drift, ZIP and all RGB hashes match.')
    return sha(payload['replay.py'])


if __name__ == '__main__':
    folders = sorted((ROOT / 'evidence').iterdir())
    assert {d.name for d in folders} == EXPECTED, 'Unexpected or missing evidence folders.'
    assert all(d.is_dir() and not d.is_symlink() for d in folders)
    assert len({audit(d) for d in folders}) == 1, 'All packages must carry the same reviewed runner.'
    html = (ROOT / 'workflow.html').read_text(encoding='utf-8')
    staging = sys.argv[1:] == ['--staging']
    assert staging or not sys.argv[1:]
    selected = EXPECTED if not staging else {k for k in EXPECTED if f'id="proof-{k}"' in html}
    assert {'air','meringue'}.issubset(selected)
    for key in selected:
        assert f'id="proof-{key}"' in html and f'evidence/{key}/replay-{key}.zip' in html
        assert f'evidence/{key}/verified.json' in html and f'evidence/{key}/master.png' in html
        points = re.findall(r'data-spot="'+key+r'" data-x="([0-9]+)" data-y="([0-9]+)" data-zone="(held|edit)"',html)
        assert len(points) == 2 and [p[2] for p in points] == ['held', 'edit']
        source, matte, target = [image((ROOT / 'evidence' / key / (name+'.png')).read_bytes())
                                 for name in ('base','matte','master')]
        for xpos, ypos, zone in points:
            x,y = int(xpos), int(ypos)
            assert x >= 0 and y >= 0 and x < source.shape[1] and y < source.shape[0]
            assert matte[y,x,0] == (0 if zone == 'held' else 255), key
            assert np.array_equal(source[y,x], target[y,x]) == (zone == 'held'), key
    assert html.count(' data-replay ') == len(selected)
    state = 'STAGING ONLY' if staging else 'PASS'
    print(f'{state}: {len(folders)} public API examples audited without executing any archived code; {len(selected)} in HTML.')
