// Plots are measured from the market well's square. Positive z is south.
// The minimap and builders consume the same plans, including rotated doorways.
const plans = {
  eldermere: [
    ['The Gilded Stag', -11, -15], ['Willow & Root', 11, -15],
    ['Weaver’s cottage', -20, 4, 1], ['Merchant’s cottage', 20, 4, -1],
    ['Spindle & Loom', -22, -15], ['Writer’s cottage', 21, -17],
    ['River House', 22, 16, -1], ['Crownkeep', 0, -37],
  ],
  mossbrook: [
    ['The Barley Rest', -11, -15], ['The Wool House', 11, -15],
    ['Shepherd’s cottage', -20, 4, 1], ['Crofter’s cottage', 20, 4, -1],
    ['Mill House', -22, -10], ['Meadow Physic', 22, -12],
    ['Bluebell House', 22, 16, -1], ['Harvest Hall', 12, -27],
  ],
  ironhold: [
    ['The Iron Hearth', -11, -15], ['Hammer & Tongs', 11, -15],
    ['Miner’s rest', -20, 4, 1], ['Merchant’s cottage', 20, 4, -1],
    ['Pelt & Hide', -22, -15], ['The Cloth Hall', 22, -15],
    ['Charcoal House', -20, 16, 1], ['Iron Crown', 10, -37],
  ],
  frostwatch: [
    ['The Frosted Antler', -11, -15], ['Hearth & Hide', 15, -15],
    ['Hunter’s lodge', -22, -4, 1], ['Furrier’s cottage', 22, -4, -1],
    ['Snowforge', -22, 19, 1], ['Wayfarer Goods', 22, 18, -1],
    ['The Hearthstead', 0, 21, 2], ['The Rimehall', -6, -28],
  ],
};
const marketCraft = {eldermere:'herbalist', mossbrook:'weaver', ironhold:'smith', frostwatch:'trapper'};
const plots = ['inn', 'shop', 'west', 'east', 'annex', 'workshop', 'cottage', 'keep'];

export function settlementPlans(town) {
  return plans[town.id].map(([name, dx, dz, facing = 0], i) => {
    const plot = plots[i];
    const tenant = traders[town.id].find(n => n[3] === plot);
    const trade = plot === 'shop' ? marketCraft[town.id] : tenant?.[2];
    const kind = plot === 'inn' || plot === 'keep' ? plot : trade && trade !== 'villager' ? 'shop' : 'home';
    return {id: town.id + '-' + plot, name, kind, trade, x: town.x + dx, z: town.z + dz, yaw: facing * Math.PI / 2};
  });
}

// NPCs in a room use its local coordinates so rotating a plot also rotates
// the welcome desk. The archivist lives in the open court of Crownkeep.
const traders = {
  eldermere: [
    ['nora', 'Nora', 'weaver', 'annex', 0x82697c],
    ['edric', 'Edric', 'steward', 'keep', 0x6b3550],
    ['maelis', 'Maelis', 'arcanist', null, 0x594984],
  ],
  mossbrook: [
    ['mira', 'Mira', 'herbalist', 'workshop', 0x697548],
    ['fen', 'Fen', 'farmer', 'keep', 0x526743],
    ['bryn', 'Bryn', 'villager', 'annex', 0x9d7847],
  ],
  ironhold: [
    ['toren', 'Toren', 'trapper', 'annex', 0x766343],
    ['hilda', 'Hilda', 'weaver', 'workshop', 0x82697c],
    ['cadoc', 'Cadoc', 'captain', 'keep', 0x314b67],
  ],
  frostwatch: [
    ['ivar', 'Ivar', 'smith', 'annex', 0x647580],
    ['orrin', 'Orrin', 'merchant', 'workshop', 0x55765b],
    ['eyra', 'Eyra', 'captain', 'keep', 0x374770],
  ],
};
const residents = {
  eldermere: ['Bram', 'Oden', 'Wen'],
  mossbrook: ['Mara', 'Falk', 'Hazel'],
  ironhold: ['Oswin', 'Benno', 'Linn'],
  frostwatch: ['Sigrun', 'Ulf', 'Embla'],
};

export function populateTown(town, rooms, person) {
  const {id, x, z} = town;
  const [keeper, guard, walker] = residents[id];
  const staff = [[id + '-innkeeper', keeper, 'innkeeper', 'inn', 0x8b734f], ...traders[id]];
  for (const [key, name, role, plot, color] of staff) {
    if (!plot) {
      person(key, name, role, id, x + 4, z - 27, color);
      continue;
    }
    const room = rooms.find(h => h.id === id + '-' + plot);
    const p = room.group.position, c = Math.cos(room.yaw), s = Math.sin(room.yaw);
    const px = plot === 'keep' ? 0 : 1.5, pz = plot === 'keep' ? -1.9 : -1;
    const n = person(key, name, role, id, p.x + c * px + s * pz, p.z - s * px + c * pz, color, room.id);
    n.group.rotation.y = room.yaw;
  }

  function patrol(name, role, color, ax, az, bx, bz) {
    const n = person(name.toLowerCase(), name, role, id, x + ax, z + az, color);
    n.patrol = {x: x + ax, z: z + az, dx: bx - ax, dz: bz - az, progress: 0, direction: 1, pause: n.phase};
  }
  patrol(guard, 'guard', town.color, -2, -9, -2, -19);
  patrol(walker, 'villager', 0x8d6949, -10, 10, 10, 10);
}

export function walkPatrol(n, dt, near, ground) {
  const path = n.patrol;
  // Stop on approach so the speaker stays in interaction range.
  if (!path || near) return 0;
  if (path.pause > 0) {
    path.pause -= dt;
    return 0;
  }
  path.progress += path.direction * dt * .95 / Math.hypot(path.dx, path.dz);
  if (path.progress >= 1 || path.progress <= 0) {
    path.progress = Math.max(0, Math.min(1, path.progress));
    path.direction *= -1;
    path.pause = 1.7;
  }
  n.x = path.x + path.progress * path.dx;
  n.z = path.z + path.progress * path.dz;
  n.group.position.set(n.x, ground(n.x,n.z), n.z);
  n.group.rotation.y = Math.atan2(path.dx * path.direction, path.dz * path.direction);
  return 1;
}
