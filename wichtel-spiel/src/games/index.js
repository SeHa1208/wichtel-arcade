import catcher from './catcher.js';
import wisps from './wisps.js';
import broom from './broom.js';
import stacker from './stacker.js';
import runes from './runes.js';
import duel from './duel.js';

// Reihenfolge = Reihenfolge in der Story (das Duell ist das Finale).
// Die Zielpunkte (target) kannst du in den einzelnen Spieldateien anpassen.
export const GAMES = [catcher, wisps, broom, stacker, runes, duel];
