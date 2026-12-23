"""Expression morphs the game drives, each a mix of MakeHuman face units."""
U = 'expression/units/asian/'
FACS = {
 'browDown': {'eyebrows-left-down': 1, 'eyebrows-right-down': 1},
 'browInnerUp': {'eyebrows-left-inner-up': 1, 'eyebrows-right-inner-up': 1},
 'browUp': {'eyebrows-left-up': 1, 'eyebrows-right-up': 1},
 'blink': {'eye-left-closure': 1, 'eye-right-closure': 1},
 'squint': {'eye-left-slit': 1, 'eye-right-slit': 1},
 'wide': {'eye-left-opened-up': 1, 'eye-right-opened-up': 1},
 'snarl': {'nose-left-elevation': 1, 'nose-right-elevation': 1, 'mouth-elevation': .5},
 'flare': {'nose-left-dilatation': 1, 'nose-right-dilatation': 1},
 'press': {'mouth-compression': 1},
 'frown': {'mouth-depression': 1},
 'smile': {'mouth-corner-puller': 1},
 'open': {'mouth-open': 1},
 'narrow': {'mouth-pursing': .8},
 'stretch': {'mouth-retraction': .8, 'mouth-part-later': .4},
}
