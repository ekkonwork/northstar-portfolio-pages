"""Independent release gate for the actual files referenced by browsers."""
import hashlib
from fractions import Fraction
import re
import json
from pathlib import Path
import struct
import subprocess
import sys
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / 'scripts'))
from check_media_metadata import check as raster_check  # noqa: E402


def command(*args):
    return subprocess.check_output(args, text=True)


def inspect_movie(path, poster, music=False, timing=None):
    probe = json.loads(command(
        'ffprobe', '-v', 'error', '-show_entries',
        'stream=codec_name,codec_type,width,height,pix_fmt,nb_frames,duration,r_frame_rate,avg_frame_rate:stream_tags:format_tags',
        '-of', 'json', str(path)))
    expected = 2 if music else 1
    assert len(probe['streams']) == expected, f'{path.name}: expected {expected} stream(s)'
    videos = [s for s in probe['streams'] if s['codec_type'] == 'video']
    audio = [s for s in probe['streams'] if s['codec_type'] == 'audio']
    assert len(videos) == 1 and len(audio) == int(music), path
    stream = videos[0]
    if music:
        assert audio[0]['codec_name'] == 'aac', path
        assert abs(float(audio[0]['duration'])-float(stream['duration'])) < .05, path
        raw = subprocess.check_output(['ffmpeg', '-v', 'error', '-nostdin', '-xerror', '-threads', '1',
            '-i', str(path), '-map', '0:a:0', '-f', 's16le', '-ar', '16000', '-ac', '1', '-'])
        samples = [v for v, in struct.iter_unpack('<h', raw)]
        assert len(samples)>100000 and 300 < max(map(abs,samples)) < 32768, path
        assert sum(abs(v)>30 for v in samples) > len(samples)//10, 'Missing score: '+path.name
    assert stream['codec_type'] == 'video'
    assert stream['codec_name'] == 'h264' and stream['pix_fmt'] == 'yuv420p', path
    disallowed = {'title','author','artist','description','comment','location','copyright','album'}
    for meta in [probe['format'], *probe['streams']]:
        tags = meta.get('tags', {})
        assert not disallowed.intersection(k.lower() for k in tags), (path, tags)
        assert not any(token in str(tags) for token in ('/workspace/', '/tmp/', 'file://')), path
    rate = Fraction(stream['avg_frame_rate'])
    assert rate == Fraction(stream['r_frame_rate']) and rate in (24,30), path
    if timing:
        assert int(stream['nb_frames']) == timing[0] and rate == timing[1], (path, timing, stream)
    assert abs(float(stream['duration'])-int(stream['nb_frames'])/rate)<.005, path
    with Image.open(poster) as image:
        assert abs(image.width/image.height - stream['width']/stream['height']) < .008, f'Poster ratio {poster}'
    size = path.stat().st_size
    assert 20_000 < size < 60_000_000, path
    data = path.read_bytes()
    assert 0 < data.find(b'moov') < data.find(b'mdat'), f'{path.name}: MP4 needs fast-start'
    # Decoding hashes also catches truncated videos, single-frame placeholders and duplicates.
    hashes = command('ffmpeg', '-nostdin', '-v', 'error', '-xerror', '-threads', '1',
                     '-i', str(path), '-map', '0:v:0', '-f', 'framemd5', '-')
    frames = [line.rsplit(',', 1)[-1].strip() for line in hashes.splitlines() if not line.startswith('#')]
    assert len(frames) == int(stream['nb_frames']), f'Frame count mismatch {path.name}'
    assert len(set(frames)) >= len(frames)*(.6 if music else .8), f'Static clip: {path.name}'
    assert len(frames) >= 24 and float(stream['duration']) >= 1.0, path
    return (len(frames), len(set(frames)), float(stream['duration']), hashlib.sha256(''.join(frames).encode()).hexdigest())


def inspect_glb(path):
    glb = path.read_bytes()
    assert glb[:4] == b'glTF' and struct.unpack_from('<I',glb,8)[0] == len(glb)
    n = struct.unpack_from('<I',glb,12)[0]
    meta = json.loads(glb[20:20+n])
    assert not any(key in glb for key in [b'/workspace/', b'/tmp/', b'file://', b'C:\\Users\\']), path
    assert all(not b.get('uri') for b in meta['buffers']), path
    for image in meta['images']:
        v = meta['bufferViews'][image['bufferView']]
        k = 28+n+v.get('byteOffset',0)
        raster_check(glb[k:k+v['byteLength']])
    assert len(meta['meshes']) == len(meta['buffers']) == len(meta['images']) == 1, path
    assert not meta.get('extensionsRequired')
    def fingerprint(index):
        a=meta['accessors'][index]
        view=meta['bufferViews'][a['bufferView']]
        k=28+n+view.get('byteOffset',0)
        assert k+view['byteLength'] <= len(glb)
        return (a['type'],a['componentType'],a['count'],hashlib.sha256(glb[k:k+view['byteLength']]).digest())
    groups=[]
    for p in meta['meshes'][0]['primitives']:
        attrs=p['attributes']
        assert p.get('mode',4)==4
        sig=[fingerprint(attrs[k]) for k in ('POSITION','NORMAL','TEXCOORD_0')]
        sig.append(fingerprint(p['indices']))
        assert [x[1] for x in sig]==[5126,5126,5126,5123], path
        assert sig[0][2]==sig[1][2]==sig[2][2] and sig[3][2]%3==0, path
        groups.append(sig)
    return sum(g[3][2]//3 for g in groups),groups


def inspect_pdf(path):
    info=command('pdfinfo','-box',str(path))
    rows=dict(line.split(':',1) for line in info.splitlines() if ':' in line)
    is_poster=path.parent.name=='rollout'
    assert int(rows['Pages'].strip()) == (1 if is_poster else 2), path
    assert rows['JavaScript'].strip()=='no' and rows['Encrypted'].strip()=='no', path
    assert not any(x in info for x in ('/workspace/', '/tmp/', 'C:\\Users\\'))
    trim=[float(i) for i in rows['TrimBox'].split()]
    bleed=[float(i) for i in rows['BleedBox'].split()]
    assert all(abs(abs(a-b)*25.4/72-3.)<.08 for a,b in zip(trim,bleed)), '3mm bleed missing: '+path.name
    size=tuple(round((trim[a+2]-trim[a])*25.4/72) for a in range(2))
    expected = (297,420) if is_poster else (210,148) if 'brochure' in path.name else (148,210)
    assert size==expected, (path, size, expected)


def main():
    staging=sys.argv[1:]==['--staging']
    assert staging or not sys.argv[1:]
    source=(ROOT/'js/curated.js').read_text(encoding='utf-8')
    data=json.loads(source.split('window.PORTFOLIO = ',1)[1].strip().rstrip(';'))
    if not staging:
        assert len(data['films']) in (28,29)
    marker=re.compile(r'data-shot="([^"]+)" data-frames="(\d+)" data-fps="(\d+)".*?<video\b[^>]*? src="([^"]+)"',re.DOTALL)
    html=(ROOT/'motion.html').read_text(encoding='utf-8')
    clips={src:(int(frames),int(fps)) for _,frames,fps,src in marker.findall(html)}
    assert len(clips)==len({f['project'] for f in data['films']}),clips
    unique, frames, seconds, editions, all_frames = set(), 0, 0, 0, 0
    for item in data['items']+data['references']:
        for key in ['src','altSrc']:
            if not item.get(key):
                continue
            p=ROOT/item[key]
            raster_check(p.read_bytes())
            with Image.open(p) as img:
                assert img.size == (item['width'], item['height']), p
    for f in data['films']:
        sources=[(f['src'],f['poster'])]
        if f.get('altSrc'):sources.append((f['altSrc'],f['altPoster']))
        music=bool(f.get('sound'))
        assert music==(f['project']=='rollout')
        for index,(file,cover) in enumerate(sources):
            n, distinct, length, fingerprint = inspect_movie(ROOT/file, ROOT/cover, music, clips.get(f['src']))
            assert fingerprint not in unique, f'Duplicate film {file}'
            unique.add(fingerprint)
            all_frames += n
            if index:
                editions+=1
                assert timing == (n,length), 'Translation changed timing: '+file
            else:
                timing=(n,length)
                frames += n
                seconds += length
            print(f'{file}: {length:.2f} s, {n} frames, {distinct} unique.')
    signatures={}
    for model in (ROOT/'media').rglob('*.glb'):
        triangles,sig=inspect_glb(model)
        signatures[model.name]=sig
        print(f'{model.name}: {triangles:,} triangles, checked embedded images.')
    if {'vyra.glb','vyra-peach.glb'}.issubset(signatures):
        assert signatures['vyra.glb']==signatures['vyra-peach.glb'], 'Soda switch must share positions, normals, UVs and index data.'
    pdfs=sorted((ROOT/'media').rglob('*.pdf'))
    for pdf in pdfs:inspect_pdf(pdf)
    state='STAGING ONLY' if staging else 'PASS'
    if not staging:
        assert editions==1 and len(pdfs)==6 and len(signatures)==6
        assert len(unique)==len(list((ROOT/'media').rglob('*.mp4')))
    print(f'{state}: {len(data["films"])} edits + {editions} alternate-language MP4, {frames} native edit frames, {all_frames} decoded total, {seconds:.2f} s; stills, {len(signatures)} GLBs and {len(pdfs)} PDFs checked.')


if __name__ == '__main__':
    main()
