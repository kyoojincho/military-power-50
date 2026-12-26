// Works out "what decided it" and the chances on other battlefields in the background, so that the map keeps moving smoothly.
import { prepare } from './engine.js';
import { factors, everywhere } from './explain.js';
onmessage = e => { const { id, A, B, geo, opt, z } = e.data, s = prepare(A, B, geo, opt); postMessage({ id, factors: factors(s, z), fields: everywhere(s, prepare, geo) }); };
