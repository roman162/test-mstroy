import type { IItem } from "../intefaces/item";

export const items: IItem[] = [
  {
    id: 1,
    parent: null,
    name: 'Айтем 1',
  },
  {
    id: '423df',
    parent: 1,
    name: 'Айтем 2',
  },
  {
    id: '423dfg',
    parent: 1,
    name: 'Айтем 3',
  },
  {
    id: 3,
    parent: '423df',
    name: 'Айтем 4',
  },
  {
    id: 4,
    parent: '423df',
    name: 'Айтем 5',
  },
  {
    id: 5,
    parent: '423dfg',
    name: 'Айтем 6',
  },
  {
    id: 6,
    parent: 5,
    name: 'Айтем 7',
  },
];