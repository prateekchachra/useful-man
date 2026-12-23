"""Fetch CC0 scans from Poly Haven into art/tex. Skips anything already there."""
import json, os, sys, urllib.request
OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'art', 'tex')
UA = {'User-Agent': 'asset-client'}
TEX = ['withered_grass', 'brown_mud_03', 'muddy_tracks', 'curly_teddy_natural', 'brown_leather', 'fabric_leather_01', 'rough_linen', 'caban',
       'hessian_230', 'dirty_carpet', 'wood_table_worn', 'excavated_soil_wall', 'metal_plate_02', 'quatrefoil_jacquard_fabric',
       'dense_sand', 'cliff_side', 'medieval_red_brick', 'brick_wall_10', 'grey_roof_tiles', 'gravel_ground_01', 'dry_ground_rocks']
RES = '2k'
MAPS = {'Diffuse': 'col', 'nor_gl': 'nor', 'arm': 'arm'}
HDRI = ['qwantani_dusk_2', 'qwantani_night', 'qwantani_dawn', 'qwantani_dusk_2_puresky', 'qwantani_noon_puresky', 'overcast_soil_puresky', 'kloofendal_overcast_puresky', 'approaching_storm', 'snow_field_puresky']
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=60).read()
def save(u, f):
    if not os.path.exists(f):
        b = get(u); open(f, 'wb').write(b)
    print(os.path.basename(f), os.path.getsize(f) // 1024, 'KB')
os.makedirs(OUT, exist_ok=True)
def one(t):
    j = json.loads(get('https://api.polyhaven.com/files/' + t))
    for k, s in MAPS.items():
        if k in j: save(j[k][RES]['jpg']['url'], f'{OUT}/{t}_{s}.jpg')
        else: print('missing', t, k, list(j))
def sky(h): save(json.loads(get('https://api.polyhaven.com/files/' + h))['hdri']['2k']['hdr']['url'], f'{OUT}/{h}.hdr')
from concurrent.futures import ThreadPoolExecutor
with ThreadPoolExecutor(5) as ex: list(ex.map(one, TEX)); list(ex.map(sky, HDRI))
