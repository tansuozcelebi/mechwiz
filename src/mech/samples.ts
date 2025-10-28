import { Mechanism } from '../mech/types';

export const sampleMechanisms: Mechanism[] = [
  {
    id: 'sample-fourbar-1',
    name: '4-Bar Linkage Example',
    joints: [
      { id: 'A', type: 'revolute', pos: { x: 0, y: 0 }, ground: true },
      { id: 'B', type: 'revolute', pos: { x: 30, y: 0 } },
      { id: 'C', type: 'revolute', pos: { x: 75, y: 20 } },
      { id: 'D', type: 'revolute', pos: { x: 100, y: 0 }, ground: true }
    ],
    links: [
      { id: 'AB', joints: ['A', 'B'], color: '#ffb703' },
      { id: 'BC', joints: ['B', 'C'], color: '#8ecae6' },
      { id: 'CD', joints: ['C', 'D'], color: '#90be6d' },
      { id: 'DA', joints: ['D', 'A'], color: '#adb5bd' }
    ],
    drivers: [{ id: 'drv1', jointId: 'A', rpm: 30 }]
  },
  {
    id: 'sample-fourbar-2',
    name: 'Fast 4-Bar Linkage',
    joints: [
      { id: 'A', type: 'revolute', pos: { x: -20, y: 0 }, ground: true },
      { id: 'B', type: 'revolute', pos: { x: 10, y: 15 } },
      { id: 'C', type: 'revolute', pos: { x: 60, y: 25 } },
      { id: 'D', type: 'revolute', pos: { x: 80, y: 0 }, ground: true }
    ],
    links: [
      { id: 'AB', joints: ['A', 'B'], color: '#e63946' },
      { id: 'BC', joints: ['B', 'C'], color: '#f77f00' },
      { id: 'CD', joints: ['C', 'D'], color: '#fcbf49' },
      { id: 'DA', joints: ['D', 'A'], color: '#343a40' }
    ],
    drivers: [{ id: 'drv1', jointId: 'A', rpm: 60 }]
  },
  {
    id: 'sample-fourbar-3',
    name: 'Compact 4-Bar Linkage',
    joints: [
      { id: 'A', type: 'revolute', pos: { x: 0, y: 0 }, ground: true },
      { id: 'B', type: 'revolute', pos: { x: 20, y: 5 } },
      { id: 'C', type: 'revolute', pos: { x: 45, y: 15 } },
      { id: 'D', type: 'revolute', pos: { x: 50, y: 0 }, ground: true }
    ],
    links: [
      { id: 'AB', joints: ['A', 'B'], color: '#6f2da8' },
      { id: 'BC', joints: ['B', 'C'], color: '#9c88ff' },
      { id: 'CD', joints: ['C', 'D'], color: '#69db7c' },
      { id: 'DA', joints: ['D', 'A'], color: '#495057' }
    ],
    drivers: [{ id: 'drv1', jointId: 'A', rpm: 45 }]
  }
];