import { describe, it, expect, beforeEach } from 'vitest';
import { TreeStore } from '../composables/TreeStore';
import type { IItem } from '../intefaces/item';

describe('TreeStore', () => {
  let testItems: IItem[];
  let store: TreeStore;

  beforeEach(() => {
    testItems = [
      { id: 1, parent: null, name: 'Корневой элемент 1' },
      { id: 2, parent: null, name: 'Корневой элемент 2' },
      { id: 3, parent: 1, name: 'Дочерний элемент 1.1' },
      { id: 4, parent: 1, name: 'Дочерний элемент 1.2' },
      { id: 5, parent: 3, name: 'Внук элемента 1.1' },
      { id: 6, parent: 3, name: 'Внук элемента 1.2' },
      { id: 7, parent: 5, name: 'Правнук элемента 1.1' },
      { id: 'str-id', parent: 2, name: 'Элемент со строковым id' },
    ];
    store = new TreeStore(testItems);
  });

  describe('constructor', () => {
    it('должен создавать экземпляр с переданными элементами', () => {
      expect(store).toBeInstanceOf(TreeStore);
      expect(store.getAll().length).toBe(testItems.length);
    });

    it('должен создавать копию исходного массива', () => {
      const items = [{ id: 1, parent: null, name: 'Test' }];
      const store = new TreeStore(items);
      items.push({ id: 2, parent: null, name: 'Test 2' });
      
      expect(store.getAll().length).toBe(1);
    });

    it('должен корректно обрабатывать пустой массив', () => {
      const emptyStore = new TreeStore([]);
      expect(emptyStore.getAll()).toEqual([]);
    });
  });

  describe('getAll', () => {
    it('должен возвращать все элементы', () => {
      const all = store.getAll();
      expect(all.length).toBe(testItems.length);
      expect(all).toEqual(expect.arrayContaining(testItems));
    });

    it('должен возвращать копию массива, а не ссылку', () => {
      const all1 = store.getAll();
      const all2 = store.getAll();
      expect(all1).not.toBe(all2);
      expect(all1).toEqual(all2);
    });

    it('не должен изменять внутреннее состояние при изменении возвращенного массива', () => {
      const all = store.getAll();
      all.push({ id: 999, parent: null, name: 'Новый элемент' });
      expect(store.getAll().length).toBe(testItems.length);
    });
  });

  describe('getItem', () => {
    it('должен возвращать элемент по числовому id', () => {
      const item = store.getItem(1);
      expect(item).toBeDefined();
      expect(item?.id).toBe(1);
      expect(item?.name).toBe('Корневой элемент 1');
    });

    it('должен возвращать элемент по строковому id', () => {
      const item = store.getItem('str-id');
      expect(item).toBeDefined();
      expect(item?.id).toBe('str-id');
      expect(item?.name).toBe('Элемент со строковым id');
    });

    it('должен возвращать undefined для несуществующего id', () => {
      expect(store.getItem(999)).toBeUndefined();
      expect(store.getItem('non-existent')).toBeUndefined();
    });
  });

  describe('getChildren', () => {
    it('должен возвращать прямых дочерних элементов', () => {
      const children = store.getChildren(1);
      expect(children.length).toBe(2);
      expect(children.map(c => c.id)).toEqual([3, 4]);
    });

    it('должен возвращать пустой массив для элемента без детей', () => {
      const children = store.getChildren(7);
      expect(children).toEqual([]);
    });

    it('должен возвращать пустой массив для несуществующего элемента', () => {
      const children = store.getChildren(999);
      expect(children).toEqual([]);
    });

    it('должен корректно работать со строковыми id', () => {
      const children = store.getChildren(2);
      expect(children.length).toBe(1);
      expect(children[0]!.id).toBe('str-id');
    });
  });

  describe('getAllChildren', () => {
    it('должен возвращать всех потомков рекурсивно', () => {
      const allChildren = store.getAllChildren(1);
      expect(allChildren.length).toBe(5);
      expect(allChildren.map(c => c.id).sort()).toEqual([3, 4, 5, 6, 7].sort());
    });

    it('должен возвращать всех потомков для элемента с глубокой вложенностью', () => {
      const allChildren = store.getAllChildren(3);
      expect(allChildren.length).toBe(3);
      expect(allChildren.map(c => c.id).sort()).toEqual([5, 6, 7].sort());
    });

    it('должен возвращать пустой массив для элемента без потомков', () => {
      const allChildren = store.getAllChildren(7);
      expect(allChildren).toEqual([]);
    });

    it('должен возвращать пустой массив для несуществующего элемента', () => {
      const allChildren = store.getAllChildren(999);
      expect(allChildren).toEqual([]);
    });

    it('должен корректно работать с корневыми элементами', () => {
      const allChildren = store.getAllChildren(2);
      expect(allChildren.length).toBe(1);
      expect(allChildren[0]!.id).toBe('str-id');
    });
  });

  describe('getAllParents', () => {
    it('должен возвращать цепочку родителей от элемента к корню', () => {
      const parents = store.getAllParents(7);
      expect(parents.length).toBe(4);
      expect(parents.map(p => p.id)).toEqual([7, 5, 3, 1]);
    });

    it('должен включать сам элемент в результат', () => {
      const parents = store.getAllParents(3);
      expect(parents.length).toBe(2);
      expect(parents[0]!.id).toBe(3);
    });

    it('должен возвращать только сам элемент для корневого элемента', () => {
      const parents = store.getAllParents(1);
      expect(parents.length).toBe(1);
      expect(parents[0]!.id).toBe(1);
    });

    it('должен возвращать пустой массив для несуществующего элемента', () => {
      const parents = store.getAllParents(999);
      expect(parents).toEqual([]);
    });

    it('должен корректно работать со строковыми id', () => {
      const parents = store.getAllParents('str-id');
      expect(parents.length).toBe(2);
      expect(parents.map(p => p.id)).toEqual(['str-id', 2]);
    });
  });

  describe('addItem', () => {
    it('должен добавлять новый элемент в хранилище', () => {
      const newItem: IItem = { id: 10, parent: 1, name: 'Новый элемент' };
      store.addItem(newItem);
      
      expect(store.getItem(10)).toEqual(newItem);
      expect(store.getAll().length).toBe(testItems.length + 1);
    });

    it('должен обновлять индекс дочерних элементов при добавлении', () => {
      const newItem: IItem = { id: 10, parent: 1, name: 'Новый элемент' };
      store.addItem(newItem);
      
      const children = store.getChildren(1);
      expect(children.length).toBe(3);
      expect(children.some(c => c.id === 10)).toBe(true);
    });

    it('должен добавлять элемент без родителя (корневой)', () => {
      const newItem: IItem = { id: 10, parent: null, name: 'Новый корневой' };
      store.addItem(newItem);
      
      expect(store.getItem(10)).toEqual(newItem);
      expect(store.getChildren(null as any)).toEqual([]);
    });

    it('должен выбрасывать ошибку при попытке добавить элемент с существующим id', () => {
      const duplicateItem: IItem = { id: 1, parent: null, name: 'Дубликат' };
      
      expect(() => {
        store.addItem(duplicateItem);
      }).toThrow(`Элемент с id 1 уже существует`);
    });

    it('должен корректно работать со строковыми id', () => {
      const newItem: IItem = { id: 'new-str-id', parent: 2, name: 'Новый строковый' };
      store.addItem(newItem);
      
      expect(store.getItem('new-str-id')).toEqual(newItem);
    });
  });

  describe('removeItem', () => {
    it('должен удалять элемент и всех его потомков', () => {
      store.removeItem(3);
      
      expect(store.getItem(3)).toBeUndefined();
      expect(store.getItem(5)).toBeUndefined();
      expect(store.getItem(6)).toBeUndefined();
      expect(store.getItem(7)).toBeUndefined();
      expect(store.getAll().length).toBe(testItems.length - 4);
    });

    it('должен обновлять индекс дочерних элементов родителя', () => {
      store.removeItem(3);
      
      const children = store.getChildren(1);
      expect(children.length).toBe(1);
      expect(children[0]!.id).toBe(4);
    });

    it('должен корректно удалять корневой элемент', () => {
      store.removeItem(2);
      
      expect(store.getItem(2)).toBeUndefined();
      expect(store.getItem('str-id')).toBeUndefined();
      expect(store.getAll().length).toBe(testItems.length - 2);
    });

    it('не должен выбрасывать ошибку при удалении несуществующего элемента', () => {
      expect(() => {
        store.removeItem(999);
      }).not.toThrow();
    });

    it('должен корректно работать со строковыми id', () => {
      store.removeItem('str-id');
      
      expect(store.getItem('str-id')).toBeUndefined();
      expect(store.getChildren(2)).toEqual([]);
    });

    it('должен удалять элемент без потомков', () => {
      store.removeItem(7);
      
      expect(store.getItem(7)).toBeUndefined();
      expect(store.getAll().length).toBe(testItems.length - 1);
    });
  });

  describe('updateItem', () => {
    it('должен обновлять существующий элемент', () => {
      const updatedItem: IItem = { id: 1, parent: null, name: 'Обновленное имя' };
      store.updateItem(updatedItem);
      
      const item = store.getItem(1);
      expect(item?.name).toBe('Обновленное имя');
    });

    it('должен выбрасывать ошибку при обновлении несуществующего элемента', () => {
      const nonExistent: IItem = { id: 999, parent: null, name: 'Не существует' };
      
      expect(() => {
        store.updateItem(nonExistent);
      }).toThrow(`Элемент с id 999 не найден`);
    });

    it('должен обновлять индекс дочерних элементов при изменении parent', () => {
      const updatedItem: IItem = { id: 3, parent: 2, name: 'Дочерний элемент 1.1' };
      store.updateItem(updatedItem);
      
      const children1 = store.getChildren(1);
      expect(children1.length).toBe(1);
      expect(children1.some(c => c.id === 3)).toBe(false);
      
      const children2 = store.getChildren(2);
      expect(children2.some(c => c.id === 3)).toBe(true);
    });

    it('должен корректно обрабатывать перемещение из корня к родителю', () => {
      const updatedItem: IItem = { id: 1, parent: 2, name: 'Корневой элемент 1' };
      store.updateItem(updatedItem);
      
      const children = store.getChildren(2);
      expect(children.some(c => c.id === 1)).toBe(true);
    });

    it('должен корректно обрабатывать перемещение из родителя в корень', () => {
      const updatedItem: IItem = { id: 3, parent: null, name: 'Дочерний элемент 1.1' };
      store.updateItem(updatedItem);
      
      const children = store.getChildren(1);
      expect(children.some(c => c.id === 3)).toBe(false);
      expect(updatedItem.parent).toBe(null);
    });

    it('должен корректно работать со строковыми id', () => {
      const updatedItem: IItem = { id: 'str-id', parent: 1, name: 'Обновленный строковый' };
      store.updateItem(updatedItem);
      
      const item = store.getItem('str-id');
      expect(item?.name).toBe('Обновленный строковый');
      expect(item?.parent).toBe(1);
    });

    it('не должен изменять индексы, если parent не изменился', () => {
      const childrenBefore = store.getChildren(1).length;
      const updatedItem: IItem = { id: 3, parent: 1, name: 'Новое имя' };
      store.updateItem(updatedItem);
      
      const childrenAfter = store.getChildren(1).length;
      expect(childrenAfter).toBe(childrenBefore);
    });
  });
});
