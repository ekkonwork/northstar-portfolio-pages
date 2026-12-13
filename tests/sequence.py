#!/usr/bin/env python3
"""Offline, independent verification for the Pli / 02 motion handoff.

No network service or extracted runner is used here. NumPy re-evaluates the
simple RGB mask arithmetic, then verifies digital fingerprints from ComfyUI.
"""
from pathlib import Path
import io
import json
import struct
import zipfile
import zlib

import numpy as np
from PIL import Image, ImageSequence
from evidence import BLOCKED, ROOT, REVISION, image, sha

FOLDER=ROOT/'sequence/pli'
PREFIX='northstar-pli-sequence-'
KEYS=('base','amber','matte','depth')
GRIDS=('base','matte','result','depth')
TYPES=['LoadImage','LoadImage','LoadImage','ImageToMask','ImageCompositeMasked','SaveImage','LoadImage',
       'ImageGrid','SaveImage','ImageGrid','SaveImage','ImageGrid','SaveImage','ImageGrid','SaveImage']


def read_batch(b):
    pos=8;chunks=[]
    assert b[:8]==b'\x89PNG\r\n\x1a\n'
    while pos<len(b):
        size=int.from_bytes(b[pos:pos+4],'big')
        tag=b[pos+4:pos+8]
        end=pos+12+size
        assert end<=len(b)
        body=b[pos+8:end-4]
        assert zlib.crc32(tag+body)&0xffffffff==int.from_bytes(b[end-4:end],'big')
        if tag==b'fcTL':
            fields=struct.unpack('>IIIIIHHBB',body)
            assert fields[1:]==(432,768,0,0,5,24,0,0)
        elif tag==b'acTL':
            assert struct.unpack('>II',body)==(24,1)
        chunks.append(tag)
        pos=end
    expected=[b'IHDR',b'acTL',b'fcTL',b'IDAT']+[b'fcTL',b'fdAT']*23+[b'IEND']
    assert chunks==expected and pos==len(b)
    with Image.open(io.BytesIO(b)) as img:
        assert img.mode=='RGB' and img.size==(432,768) and img.n_frames==24
        frames=[np.asarray(frame).copy() for frame in ImageSequence.Iterator(img)]
    assert len({sha(f.tobytes()) for f in frames})==24
    return frames


def audit():
    archives=('replay-pli-motion-1.zip','replay-pli-motion-2.zip')
    public=['README.md','graph-api.json','clasp-points.json','verified.json']
    files={*public,*archives,*(k+'.png' for k in GRIDS)}
    assert {p.name for p in FOLDER.iterdir()}==files
    assert all(p.is_file() and not p.is_symlink() for p in FOLDER.iterdir())
    inputs=['inputs/'+PREFIX+k+'.png' for k in KEYS]
    manifest=[*public,'environment.txt','inputs.sha256','replay.py',*inputs]
    data={}
    for archive,entries in zip(archives,([p for p in manifest if p!=inputs[1]],[inputs[1]])):
        assert (FOLDER/archive).stat().st_size<=10_000_000
        with zipfile.ZipFile(FOLDER/archive) as z:
            prefix='northstar-pli-motion/'
            assert sorted(z.namelist())==sorted(prefix+p for p in entries)
            assert not z.comment
            assert all(i.file_size<=26_000_000 and i.external_attr>>16==0o100644 for i in z.infolist())
            assert z.testzip() is None
            assert data.keys().isdisjoint(entries)
            data.update({p:z.read(prefix+p) for p in entries})
    assert sorted(data)==sorted(manifest)
    assert all(archive.encode() in data['README.md'] for archive in archives)
    for p in public:
        assert data[p]==(FOLDER/p).read_bytes()
    for p,b in data.items():
        if p not in inputs:
            assert not any(token in b.decode('utf-8') for token in BLOCKED),p
    hashes=sorted(sha(data[p])+'  '+p for p in ['clasp-points.json',*inputs])
    assert sorted(data['inputs.sha256'].decode().splitlines())==hashes
    meta=json.loads(data['verified.json'])
    assert meta['case']=='pli-motion' and meta['comfyui_commit']==REVISION and meta['torch'].endswith('+cpu')
    assert meta['purpose']=='sampled_satin_composite_and_review'
    assert meta['samples']==meta['clasp_checks']==meta['native_fps']==24
    assert meta['native_frames']==120 and meta['sample_stride']==5 and meta['size']==[432,768]
    assert meta['cell']==[270,480] and meta['columns']==6
    assert meta['has_cache_hits'] is False and meta['repeatable_rgb'] and meta['replays']>=3
    assert meta['graph_sha256']==sha(data['graph-api.json'])
    graph=json.loads(data['graph-api.json'])
    assert len(graph)==meta['node_count']==15
    assert [graph[str(i+1)]['class_type'] for i in range(15)]==TYPES
    assert [graph[str(i)]['inputs']['image'] for i in (1,2,3,7)]==[Path(f).name for f in inputs]
    assert graph['4']['inputs']=={'image':['3',0],'channel':'red'}
    assert graph['5']['inputs']=={'destination':['1',0],'source':['2',0],'mask':['4',0],'x':0,'y':0,'resize_source':False}
    assert graph['6']['inputs']=={'images':['5',0],'filename_prefix':PREFIX+'master'}
    sheets={}
    for i,source,kind in zip((8,10,12,14),('1','3','5','7'),GRIDS):
        assert graph[str(i)]['inputs']=={'images':[source,0],'columns':6,'cell_width':270,'cell_height':480,'padding':0}
        assert graph[str(i+1)]['inputs']=={'images':[str(i),0],'filename_prefix':PREFIX+kind}
        sheets[kind]=image((FOLDER/(kind+'.png')).read_bytes())
        assert sheets[kind].shape==(1920,1620,3)
        assert sha(sheets[kind].tobytes())==meta['review_rgb_sha256'][kind]
    points=json.loads(data['clasp-points.json'])['points']
    assert len(points)==len(meta['frames'])==24
    assert len({tuple(p['stone_px']) for p in points})>12
    batches=[read_batch(data[k]) for k in inputs]
    held=edited=0
    for i,(base,alt,matte,depth) in enumerate(zip(*batches)):
        row=meta['frames'][i];probe=points[i]
        assert probe['frame']==row['frame']==1+i*5
        for gray in (matte,depth):
            assert np.array_equal(gray[:,:,0],gray[:,:,1]) and np.array_equal(gray[:,:,0],gray[:,:,2])
        # Native model-free ImageCompositeMasked / SaveImage float32 arithmetic.
        a,b,m=[x.astype(np.float32)/np.float32(255) for x in (base,alt,matte)]
        out=np.clip((m*b+(1-m)*a)*255,0,255).astype(np.uint8)
        assert sha(out.tobytes())==row['composite_rgb_sha256'],('RGB mismatch',i)
        zero=matte[:,:,0]==0;white=matte[:,:,0]==255;edge=~(zero|white)
        assert int(zero.sum())==row['protected']>0
        assert int(white.sum())==row['replaced']>0
        assert int(edge.sum())==row['feathered']
        assert np.array_equal(base[zero],out[zero]) and np.array_equal(alt[white],out[white])
        assert row['protected_changed']==row['replacement_errors']==0
        assert int(np.any(base!=out,axis=2).sum())==row['changed']>0
        alpha=matte[edge].astype(np.float64)/255
        absolute=np.abs(out[edge].astype(np.float64)-base[edge]*(1-alpha)-alt[edge]*alpha)
        assert round(float(absolute.max(initial=0)),6)==row['edge_peak_8bit']<=1.00001
        x,y=probe['stone_px']
        assert 0<=x<432 and 0<=y<768 and zero[y,x] and row['clasp_held']
        assert row['stone_px']==[x,y]
        for kind,original in zip(GRIDS,(base,matte,out,depth)):
            r,c=divmod(i,6)
            tile=sheets[kind][r*480:(r+1)*480,c*270:(c+1)*270]
            def bands(x):return x.reshape(8,x.shape[0]//8,x.shape[1],3).mean(axis=(1,2))
            assert np.max(np.abs(bands(original)-bands(tile)))<.8,(kind,i)
        held+=row['protected'];edited+=row['changed']
    assert held==meta['protected'] and edited==meta['changed'] and meta['protected_changed']==0
    assert len({x['composite_rgb_sha256'] for x in meta['frames']})==24
    print(f'PASS: independently reproduced 24/24 sample RGB hashes, {held:,} outside mask held, {edited:,} changed, 24 projected points and all review sheets verified.')


if __name__=='__main__':audit()
