// Works out where computers build and prints the PLAN table for sim.js. Run after changing a map: empty PLAN in sim.js first.
const Sim = require('../sim.js'), out = {};
for (const id of ['trio', 'duo', 'nine']) { Sim.found.length = 0; delete Sim.MAPS[id].plans; Sim.use(id === 'trio' ? 'duo' : 'trio'); Sim.found.length = 0; delete Sim.MAPS[id].plans; Sim.use(id); out[id] = Sim.found.slice(); }
console.log('  const PLAN = ' + JSON.stringify(out) + ';');
