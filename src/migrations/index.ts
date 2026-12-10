import * as migration_20261210_135540_initial from './20261210_135540_initial';

export const migrations = [
  {
    up: migration_20261210_135540_initial.up,
    down: migration_20261210_135540_initial.down,
    name: '20261210_135540_initial'
  },
];
