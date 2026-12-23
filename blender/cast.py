"""Who everyone is, as numbers. Targets are MakeHuman morphs, -1..1 folded into the -decr/-incr style pairs."""
CAST = {
 'bulgai': dict(armor='lacquer', pose='fists', lines=.75, sex=1, age=.60, muscle=.78, weight=.74, height=.52, race=(1, 0), skin='middleage_asian_male', eyes='brown', brow='eyebrow008',
    t={'head/head-square': .5, 'head/head-fat-incr': .35, 'chin/chin-width-incr': .5, 'cheek/*-cheek-bones-incr': .6, 'nose/nose-width2-incr': .5, 'nose/nose-hump-incr': .25,
       'eyes/*-eye-epicanthus-in': .6, 'eyes/*-eye-height2-decr': .35, 'eyes/*-eye-bag-incr': .5, 'neck/neck-scale-horiz-incr': .4, 'mouth/mouth-angles-down': .3},
    beard='full', hat='fur', robe=('#5b2a20', '#2a1a14'), belt='silver'),
 'saran': dict(hatc='#7b3d2c', pose='work', lines=.6, weather=.6, sex=0, age=.62, muscle=.5, weight=.55, height=.48, race=(1, 0), skin='middleage_asian_female', eyes='brown', brow='eyebrow003',
    t={'head/head-oval': .4, 'cheek/*-cheek-bones-incr': .5, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-bag-incr': .8, 'eyes/*-eye-height2-decr': .2, 'mouth/mouth-laugh-lines-in': .4},
    beard=None, hat='scarf', robe=('#34404a', '#6d5a3c'), belt='sash'),
 'daud': dict(pose='folded', lines=.7, weather=.9, sex=1, age=.58, muscle=.35, weight=.28, height=.5, race=(.25, .75), skin='middleage_caucasian_male', eyes='brownlight', brow='eyebrow006',
    t={'head/head-oval': .5, 'cheek/*-cheek-volume-decr': .7, 'nose/nose-hump-incr': .55, 'nose/nose-scale-vert-incr': .3, 'eyes/*-eye-bag-incr': .7, 'chin/chin-width-decr': .3},
    beard='short', hat='turban', robe=('#6b6253', '#2d4560'), belt='rope'),
 'qutuqu': dict(pose='lap', seat=True, lines=.6, weather=.45, sex=1, age=.66, muscle=.4, weight=.42, height=.52, race=(1, 0), skin='middleage_asian_male', eyes='brown', brow='eyebrow004',
    t={'head/head-oval': .6, 'head/head-scale-vert-incr': .25, 'cheek/*-cheek-bones-incr': .35, 'eyes/*-eye-epicanthus-in': .6, 'eyes/*-eye-height2-decr': .25, 'nose/nose-width2-decr': .15, 'mouth/mouth-scale-vert-decr': .3},
    beard='goatee', hat='felt', robe=('#1f3148', '#8d7a4d'), belt='sash'),
 'jebe': dict(armor='steel', pose='hang', lines=.8, weather=1., sex=1, age=.57, muscle=.82, weight=.45, height=.56, race=(1, 0), skin='middleage_asian_male', eyes='brown', brow='eyebrow010',
    t={'head/head-diamond': .5, 'cheek/*-cheek-bones-incr': .9, 'cheek/*-cheek-volume-decr': .5, 'chin/chin-prominent-incr': .4, 'nose/nose-hump-incr': .4, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-height2-decr': .5},
    beard='moustache', hat='fur', robe=('#3a3a30', '#1b1a16'), belt='silver'),
 'jochi': dict(pose='fists', lines=.35, weather=.6, sex=1, age=.55, muscle=.65, weight=.5, height=.55, race=(1, 0), skin='young_asian_male', eyes='brownlight', brow='eyebrow004',
    t={'head/head-oval': .3, 'cheek/*-cheek-bones-incr': .5, 'eyes/*-eye-epicanthus-in': .4, 'nose/nose-hump-incr': .3, 'chin/chin-width-incr': .2},
    beard='moustache', hat='felt', robe=('#27443f', '#b08d4a'), belt='silver'),
 'chagatai': dict(pose='fists', lines=.6, sex=1, age=.55, muscle=.8, weight=.66, height=.54, race=(1, 0), skin='middleage_asian_male', eyes='brown', brow='eyebrow008',
    t={'head/head-square': .7, 'chin/chin-width-incr': .7, 'chin/chin-prominent-incr': .4, 'cheek/*-cheek-bones-incr': .5, 'eyes/*-eye-epicanthus-in': .6, 'eyes/*-eye-height2-decr': .45, 'nose/nose-width2-incr': .4, 'mouth/mouth-angles-down': .5},
    beard='full', hat='fur', robe=('#6a1f1c', '#b08d4a'), belt='silver'),
 'khan': dict(ruddy=.35, cool=.5, pose='lap', seat=True, lines=1.0, weather=.55, sex=1, age=.80, muscle=.68, weight=.6, height=.57, race=(1, 0), skin='old_asian_male', eyes='brownlight', brow='eyebrow010',
    t={'head/head-square': .3, 'head/head-scale-vert-incr': .15, 'forehead/forehead-scale-vert-incr': .3, 'cheek/*-cheek-bones-incr': .7, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-bag-incr': .6, 'eyes/*-eye-height2-decr': .3, 'nose/nose-width2-incr': .3},
    beard='long', grey=.65, hat='felt', robe=('#4a3a28', '#1e1712'), belt='plain'),
 'tolui': dict(armor='steel', pose='fists', lines=.45, weather=.9, sex=1, age=.55, muscle=.72, weight=.48, height=.55, race=(1, 0), skin='young_asian_male', eyes='brown', brow='eyebrow010',
    t={'head/head-oval': .3, 'cheek/*-cheek-bones-incr': .7, 'cheek/*-cheek-volume-decr': .3, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-bag-incr': .9, 'nose/nose-width2-incr': .2, 'chin/chin-prominent-incr': .2},
    beard='goatee', hat='helmet', robe=('#22262e', '#7c2a22'), belt='silver'),
 'chagaan': dict(armor='steel', pose='fists', lines=.65, weather=.7, sex=1, age=.60, muscle=.62, weight=.5, height=.54, race=(1, 0), skin='middleage_asian_male', eyes='brown', brow='eyebrow004',
    t={'head/head-rectangular': .5, 'cheek/*-cheek-bones-incr': .4, 'eyes/*-eye-epicanthus-in': .6, 'eyes/*-eye-bag-incr': .5, 'nose/nose-hump-incr': .2, 'chin/chin-height-incr': .3},
    beard='goatee', hat='helmet', robe=('#30383c', '#8c6a3a'), belt='silver'),
}
CAST['oldkhan'] = {**CAST['khan'], 'age': .95, 'weight': .42, 'muscle': .45, 'grey': .92, 'lines': 1.25, 'pose': 'lap', 'weather': .55, 'robe': ('#5a4a38', '#1e1712'),
    't': {**CAST['khan']['t'], 'cheek/*-cheek-volume-decr': .7, 'eyes/*-eye-bag-incr': 1., 'eyes/*-eye-height2-decr': .6}}
CAST['guard'] = {**CAST['jebe'], 'hem': .46, 'grip': 1.22, 'pose': 'hang', 'hat': 'helmet', 'mask': True, 'beard': None, 'height': .60, 'muscle': .95, 'weight': .55, 'robe': ('#1a1614', '#3a0f0c'), 'belt': 'plain'}
CAST['boy'] = dict(pose='folded', lines=.05, weather=.6, sex=1, age=.38, muscle=.38, weight=.36, height=.5, race=(1, 0), skin='young_asian_male', eyes='brown', brow='eyebrow004',
    t={'head/head-oval': .4, 'eyes/*-eye-epicanthus-in': .5, 'cheek/*-cheek-bones-incr': .3}, beard=None, hat='felt', robe=('#5d5344', '#3a3128'), belt='rope')
CAST['temujin'] = {**CAST['khan'], 'armor': 'lacquer', 'seat': False, 'pose': 'hang', 'age': .58, 'weight': .5, 'muscle': .74, 'grey': .06, 'lines': .55, 'ruddy': .2, 'cool': .2, 'weather': 1., 'skin': 'middleage_asian_male', 'beard': 'goatee', 'hat': 'fur', 'robe': ('#3b3126', '#1e1712'), 'belt': 'plain'}
CAST['tatatunga'] = dict(pose='folded', lines=.8, weather=.35, sex=1, age=.72, muscle=.3, weight=.34, height=.5, race=(.8, .2), skin='old_asian_male', eyes='brown', brow='eyebrow004',
    t={'head/head-oval': .7, 'head/head-scale-vert-incr': .2, 'cheek/*-cheek-volume-decr': .5, 'nose/nose-scale-vert-incr': .3, 'eyes/*-eye-epicanthus-in': .3, 'eyes/*-eye-bag-incr': .5}, beard='long', grey=.4, hat='felt', robe=('#4a2744', '#a08448'), belt='sash')
CAST['captive'] = dict(pose='folded', lines=.25, weather=1., sex=1, age=.47, muscle=.5, weight=.38, height=.52, race=(1, 0), skin='young_asian_male', eyes='brown', brow='eyebrow006',
    t={'head/head-oval': .3, 'cheek/*-cheek-bones-incr': .5, 'eyes/*-eye-epicanthus-in': .5, 'chin/chin-prominent-incr': .2}, beard='short', hat=None, robe=('#4b4438', '#2f2a22'), belt='rope')
CAST['captiveb'] = dict(pose='folded', lines=.9, weather=1., sex=1, age=.68, muscle=.5, weight=.4, height=.5, race=(.3, .7), skin='middleage_caucasian_male', eyes='brownlight', brow='eyebrow008',
    t={'head/head-square': .3, 'nose/nose-hump-incr': .5, 'cheek/*-cheek-volume-decr': .6, 'eyes/*-eye-bag-incr': .9}, beard='full', grey=.35, hat=None, robe=('#5a5a4c', '#33362e'), belt='rope')
CAST['mother'] = dict(hatc='#5c6250', pose='folded', lines=.45, weather=.8, sex=0, age=.52, muscle=.3, weight=.15, height=.46, race=(1, 0), skin='middleage_asian_female', eyes='brown', brow='eyebrow003',
    t={'head/head-oval': .5, 'cheek/*-cheek-volume-decr': 1., 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-bag-incr': 1.}, beard=None, hat='scarf', robe=('#56504a', '#3b3a36'), belt='rope')
CAST['jinman'] = dict(pose='folded', lines=.35, weather=.8, sex=1, age=.5, muscle=.4, weight=.3, height=.42, race=(1, 0), skin='young_asian_male', eyes='brown', brow='eyebrow004',
    t={'head/head-oval': .8, 'cheek/*-cheek-volume-decr': .7, 'eyes/*-eye-epicanthus-in': .4, 'nose/nose-scale-vert-incr': .2}, beard='short', hat='felt', robe=('#6b3a2c', '#33404a'), belt='rope')
CAST['sentry'] = dict(pose='folded', armor='lacquer', lines=.05, weather=.7, sex=1, age=.44, muscle=.55, weight=.42, height=.55, race=(1, 0), skin='young_asian_male', eyes='brown', brow='eyebrow006',
    t={'head/head-round': .5, 'cheek/*-cheek-volume-incr': .4, 'eyes/*-eye-epicanthus-in': .6}, beard=None, hat='fur', robe=('#3d4438', '#23231e'), belt='plain')
CAST['scholar'] = dict(hatc='#c9c2ae', pose='folded', lines=1.1, weather=.4, sex=1, age=.86, muscle=.2, weight=.28, height=.48, race=(.05, .95), skin='old_caucasian_male', eyes='brownlight', brow='eyebrow008',
    t={'head/head-oval': .7, 'nose/nose-hump-incr': .6, 'cheek/*-cheek-volume-decr': .7, 'eyes/*-eye-bag-incr': .8}, beard='long', grey=.9, hat='turban', robe=('#8a8474', '#4a4436'), belt='sash')
CAST['archer'] = dict(hatc='#4a2a22', pose='folded', lines=.4, weather=.9, sex=1, age=.52, muscle=.65, weight=.38, height=.6, race=(.1, .9), skin='young_caucasian_male', eyes='brown', brow='eyebrow010',
    t={'head/head-square': .3, 'nose/nose-hump-incr': .4, 'cheek/*-cheek-bones-incr': .4}, beard='full', hat='turban', robe=('#4c3a3a', '#2a2422'), belt='plain')
CAST['father'] = dict(hatc='#6a6048', pose='folded', lines=.8, weather=1., sex=1, age=.62, muscle=.45, weight=.5, height=.47, race=(.25, .75), skin='middleage_caucasian_male', eyes='brown', brow='eyebrow008',
    t={'head/head-round': .4, 'nose/nose-scale-horiz-incr': .3, 'eyes/*-eye-bag-incr': .7}, beard='full', grey=.15, hat='turban', robe=('#6a5a3c', '#3a3222'), belt='rope')
CAST['kereit'] = {**CAST['captive'], 'armor': 'plate', 'pose': 'fists', 'age': .66, 'lines': .8, 'grey': .3, 'beard': 'full', 'hat': 'fur', 'robe': ('#2e3440', '#1c1c20'), 'belt': 'plain'}
# ---------- the ten battles between
_A = lambda **k: dict(sex=1, race=(1, 0), eyes='brown', weather=.8, muscle=.5, weight=.45, height=.52, belt='plain', lines=.6, pose='folded', beard='full', hat='felt') | k
CAST['sorqan'] = _A(lines=.85, weather=1., age=.66, weight=.36, height=.48, skin='middleage_asian_male', brow='eyebrow004', beard='goatee', grey=.25, hat='fur', robe=('#6a5b43', '#3c3226'), belt='rope',
    t={'head/head-oval': .5, 'cheek/*-cheek-volume-decr': .6, 'cheek/*-cheek-bones-incr': .4, 'eyes/*-eye-epicanthus-in': .6, 'eyes/*-eye-bag-incr': .9, 'nose/nose-width2-incr': .2})
CAST['searcher'] = _A(armor='lacquer', pose='fists', lines=.5, weather=1., ruddy=.35, age=.56, muscle=.75, weight=.62, height=.56, skin='middleage_asian_male', brow='eyebrow008', beard='moustache', hat='fur', robe=('#4a3a24', '#6b2a1c'),
    t={'head/head-round': .5, 'head/head-fat-incr': .3, 'cheek/*-cheek-bones-incr': .5, 'eyes/*-eye-epicanthus-in': .6, 'nose/nose-width2-incr': .4, 'mouth/mouth-angles-down': .3})
CAST['toghrul'] = _A(pose='fists', lines=1., weather=.55, age=.8, muscle=.5, weight=.7, height=.53, skin='old_asian_male', eyes='brownlight', brow='eyebrow010', beard='long', grey=.7, hat='fur', hatc='#5a1c1c', robe=('#7a2222', '#c09a4c'), belt='silver',
    t={'head/head-square': .4, 'head/head-fat-incr': .4, 'cheek/*-cheek-bones-incr': .4, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-bag-incr': 1., 'nose/nose-hump-incr': .4, 'nose/nose-width2-incr': .3})
CAST['borte'] = _A(sex=0, pose='fists', lines=.08, weather=.7, ruddy=.3, age=.47, muscle=.5, weight=.42, height=.5, skin='young_asian_female', eyes='brownlight', brow='eyebrow003', beard=None, hat='scarf', hatc='#24344a', robe=('#2f4a52', '#a8803e'), belt='sash',
    t={'head/head-oval': .5, 'cheek/*-cheek-bones-incr': .7, 'eyes/*-eye-epicanthus-in': .4, 'nose/nose-width2-incr': .15, 'chin/chin-prominent-incr': .2})
CAST['nogai'] = _A(lines=.6, weather=1., age=.58, muscle=.6, weight=.36, height=.5, skin='middleage_asian_male', eyes='brownlight', brow='eyebrow006', beard='short', hat='felt', hatc='#3a3a2c', robe=('#54503c', '#2c2a22'), belt='rope',
    t={'head/head-diamond': .5, 'cheek/*-cheek-volume-decr': .5, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-height2-decr': .4, 'nose/nose-hump-incr': .3, 'chin/chin-width-decr': .3})
CAST['jamukhaold'] = {**CAST['bulgai'], 'armor': None, 'seat': True, 'pose': 'lap', 'age': .68, 'weight': .52, 'muscle': .66, 'grey': .35, 'lines': 1., 'weather': 1., 'hat': None, 'robe': ('#4a2a22', '#241814'), 'belt': 'silver',
    't': {**CAST['bulgai']['t'], 'head/head-fat-incr': 0, 'cheek/*-cheek-volume-decr': .5, 'eyes/*-eye-bag-incr': 1.}}
CAST['general'] = _A(armor='steel', pose='fists', lines=.8, weather=1., ruddy=.4, age=.63, muscle=.85, weight=.7, height=.56, skin='middleage_asian_male', brow='eyebrow010', beard='full', grey=.2, hat='fur', robe=('#2c3a44', '#6a5a38'), belt='silver',
    t={'head/head-square': .8, 'chin/chin-width-incr': .6, 'cheek/*-cheek-bones-incr': .5, 'eyes/*-eye-epicanthus-in': .6, 'eyes/*-eye-height2-decr': .4, 'nose/nose-width2-incr': .5, 'mouth/mouth-angles-down': .5})
CAST['weiming'] = _A(seat=True, pose='lap', lines=.8, weather=.3, age=.74, muscle=.35, weight=.4, height=.5, skin='old_asian_male', brow='eyebrow004', beard='long', grey=.5, hat='futou', robe=('#6e4a1e', '#26343c'), belt='sash',
    t={'head/head-oval': .7, 'cheek/*-cheek-bones-incr': .3, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-bag-incr': .5, 'nose/nose-scale-vert-incr': .3, 'mouth/mouth-laugh-lines-in': .5})
CAST['gatelord'] = _A(armor='steel', pose='folded', lines=.3, weather=.2, age=.57, muscle=.5, weight=.6, height=.53, skin='middleage_asian_male', brow='eyebrow004', beard='goatee', hat='helmet', robe=('#7a1c1a', '#c49a44'), belt='silver',
    t={'head/head-round': .5, 'head/head-fat-incr': .3, 'eyes/*-eye-epicanthus-in': .5, 'cheek/*-cheek-volume-incr': .3, 'chin/chin-width-decr': .2, 'mouth/mouth-laugh-lines-in': .4})
CAST['jafar'] = _A(lines=.7, weather=.9, age=.63, muscle=.4, weight=.5, height=.5, race=(.2, .8), skin='middleage_caucasian_male', eyes='brown', brow='eyebrow008', beard='full', grey=.25, hat='turban', hatc='#6e2f28', robe=('#3c4a3a', '#a07a3c'), belt='sash',
    t={'head/head-oval': .4, 'nose/nose-hump-incr': .5, 'nose/nose-scale-vert-incr': .3, 'eyes/*-eye-bag-incr': .7, 'cheek/*-cheek-volume-decr': .3})
CAST['chenghui'] = _A(seat=True, pose='lap', lines=.85, weather=.25, age=.78, muscle=.35, weight=.22, height=.53, skin='old_asian_male', brow='eyebrow004', beard='long', grey=.6, hat='futou', robe=('#d0c8b4', '#4a4a52'), belt='sash',
    t={'head/head-oval': .6, 'head/head-scale-vert-incr': .3, 'cheek/*-cheek-volume-decr': .9, 'cheek/*-cheek-bones-incr': .3, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-bag-incr': .8})
CAST['moran'] = _A(armor='lacquer', pose='fists', lines=.55, weather=.3, age=.6, muscle=.5, weight=.68, height=.52, skin='middleage_asian_male', brow='eyebrow006', beard='goatee', hat='helmet', robe=('#3a2c50', '#b08a44'), belt='silver',
    t={'head/head-round': .7, 'head/head-fat-incr': .5, 'cheek/*-cheek-volume-incr': .5, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-bag-incr': .9, 'chin/chin-prominent-decr': .4})
CAST['ghuri'] = _A(pose='fists', lines=.7, weather=1., age=.55, muscle=.65, weight=.36, height=.55, race=(.35, .65), skin='middleage_caucasian_male', eyes='brownlight', brow='eyebrow010', beard='full', hat='turban', hatc='#8a7a5c', robe=('#5c4a34', '#2c241a'), belt='rope',
    t={'head/head-rectangular': .3, 'cheek/*-cheek-bones-incr': .6, 'cheek/*-cheek-volume-decr': .6, 'nose/nose-hump-incr': .3, 'eyes/*-eye-bag-incr': 1.})
CAST['ighraq'] = _A(armor='plate', pose='fists', lines=.85, weather=1., age=.66, muscle=.8, weight=.48, height=.6, race=(.3, .7), skin='middleage_caucasian_male', eyes='brownlight', brow='eyebrow010', beard='long', grey=.2, hat='fur', hatc='#3c2e22', robe=('#3c3c38', '#5a3a22'), belt='plain',
    t={'head/head-square': .4, 'cheek/*-cheek-bones-incr': .7, 'nose/nose-hump-incr': .6, 'nose/nose-scale-vert-incr': .2, 'eyes/*-eye-height2-decr': .3, 'chin/chin-width-incr': .3})
CAST['amin'] = _A(armor='steel', pose='folded', lines=.6, weather=.4, age=.64, muscle=.6, weight=.6, height=.55, race=(.45, .55), skin='middleage_caucasian_male', eyes='brown', brow='eyebrow008', beard='short', grey=.15, hat='turban', hatc='#d8ceb8', robe=('#1e3a5c', '#c8a048'), belt='silver',
    t={'head/head-oval': .3, 'head/head-fat-incr': .3, 'nose/nose-hump-incr': .4, 'eyes/*-eye-epicanthus-in': .2, 'eyes/*-eye-height2-decr': .3, 'mouth/mouth-angles-down': .5})
CAST['mstislav'] = _A(armor='steel', pose='fists', lines=.55, weather=.7, ruddy=.5, age=.58, muscle=.78, weight=.62, height=.6, race=(0, 1), skin='middleage_caucasian_male', eyes='bluegreen', brow='eyebrow010', beard='full', hat='fur', hatc='#7a1f1c', robe=('#8a1f1e', '#c9a14a'), belt='silver',
    t={'head/head-square': .4, 'cheek/*-cheek-volume-incr': .3, 'nose/nose-scale-horiz-incr': .2, 'chin/chin-width-incr': .3, 'mouth/mouth-laugh-lines-in': .4})
CAST['ploskinya'] = _A(pose='fists', lines=.9, weather=1., ruddy=.3, age=.6, muscle=.62, weight=.38, height=.56, race=(.1, .9), skin='middleage_caucasian_male', eyes='blue', brow='eyebrow006', beard='full', grey=.1, hat=None, robe=('#4c4a40', '#6a3a24'), belt='rope',
    t={'head/head-rectangular': .5, 'cheek/*-cheek-volume-decr': .7, 'cheek/*-cheek-bones-incr': .4, 'eyes/*-eye-bag-incr': 1., 'nose/nose-hump-incr': .3})
CAST['tangutking'] = _A(pose='folded', lines=.35, weather=.2, age=.52, muscle=.4, weight=.4, height=.58, skin='young_asian_male', brow='eyebrow004', beard='goatee', hat='crown', robe=('#a07a2c', '#6a1c1c'), belt='silver',
    t={'head/head-oval': .6, 'cheek/*-cheek-bones-incr': .4, 'cheek/*-cheek-volume-decr': .4, 'eyes/*-eye-epicanthus-in': .5, 'eyes/*-eye-bag-incr': .8, 'nose/nose-scale-vert-incr': .2})
CAST['kurd'] = _A(pose='fists', lines=.7, weather=1., age=.6, muscle=.7, weight=.45, height=.52, race=(.05, .95), skin='middleage_caucasian_male', eyes='brown', brow='eyebrow010', beard='moustache', hat='turban', hatc='#2c2a2c', robe=('#6a6450', '#7a2c22'), belt='sash',
    t={'head/head-square': .3, 'nose/nose-hump-incr': .7, 'nose/nose-scale-vert-incr': .3, 'cheek/*-cheek-bones-incr': .4, 'eyes/*-eye-bag-incr': .8, 'chin/chin-width-incr': .3})
CAST['lastcaptain'] = _A(armor='plate', pose='fists', lines=.6, weather=1., age=.57, muscle=.72, weight=.4, height=.58, race=(.45, .55), skin='middleage_caucasian_male', eyes='brownlight', brow='eyebrow008', beard='short', hat='turban', hatc='#1f3f66', robe=('#2a2a2c', '#28527e'), belt='plain',
    t={'head/head-diamond': .4, 'cheek/*-cheek-bones-incr': .7, 'cheek/*-cheek-volume-decr': .6, 'eyes/*-eye-epicanthus-in': .2, 'eyes/*-eye-bag-incr': .7, 'nose/nose-hump-incr': .4})
