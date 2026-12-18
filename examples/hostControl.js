'use strict';
// Optional desktop-app integration (Easy Bridge). It runs only when the host app provides globalThis.easyBridge;
// under Homebridge it does nothing: it opens no connection, writes no file and logs nothing.
// Call it once from your platform's constructor:  require('./hostControl').register(this);
module.exports.register = (platform) => {
  const host = globalThis.easyBridge;
  if (!host || typeof host.register !== 'function') return;
  host.register('homebridge-example-lights', {
    // Every device with all its features, also the ones you do not show in Apple Home (inHome: false).
    list: () => platform.devices.map((d) => ({
      id: d.id,
      name: d.name,
      uuid: d.accessory?.UUID, // the accessory this device shows in Apple Home, if it has one
      features: [
        { key: 'power', label: 'Power', type: 'bool', value: d.on, inHome: true },
        { key: 'brightness', label: 'Brightness', type: 'number', value: d.level, min: 0, max: 100, step: 1, unit: '%', inHome: true },
        { key: 'effect', label: 'Effect', type: 'enum', value: d.effect, options: [{ value: 'none', label: 'None' }, { value: 'candle', label: 'Candle' }], inHome: false },
        { key: 'power_draw', label: 'Power draw', type: 'reading', value: d.watts, unit: 'W', inHome: false },
      ],
    })),
    // Carry out a change from the Control page with the connection your plugin already has.
    set: async (id, key, value) => platform.setFeature(id, key, value),
  });
};
