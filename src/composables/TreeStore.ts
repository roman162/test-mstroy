import type { IItem } from '../intefaces/item';

export class TreeStore {
  private items: IItem[];
  private itemsMap: Map<number | string, IItem>;
  private childrenMap: Map<number | string, IItem[]>;

  constructor(items: IItem[]) {
    this.items = [...items];
    this.itemsMap = new Map();
    this.childrenMap = new Map();

    items.forEach(item => {
      this.itemsMap.set(item.id, item);
    });

    items.forEach(item => {
      if (item.parent !== null) {
        if (!this.childrenMap.has(item.parent)) {
          this.childrenMap.set(item.parent, []);
        }
        this.childrenMap.get(item.parent)!.push(item);
      }
    });
  }

  getAll(): IItem[] {
    return [...this.items];
  }

  getItem(id: number | string): IItem | undefined {
    return this.itemsMap.get(id);
  }

  getChildren(id: number | string): IItem[] {
    return this.childrenMap.get(id) || [];
  }

  getAllChildren(id: number | string): IItem[] {
    const result: IItem[] = [];
    const children = this.getChildren(id);

    for (const child of children) {
      result.push(child);
      const res = this.getAllChildren(child.id);
      result.push(...res);
    }

    return result;
  }

  getAllParents(id: number | string): IItem[] {
    const result: IItem[] = [];
    const item = this.getItem(id);

    if (!item) {
      return result;
    }

    result.push(item);

    let currentParentId = item.parent;
    while (currentParentId !== null) {
      const parent = this.getItem(currentParentId);
      if (parent) {
        result.push(parent);
        currentParentId = parent.parent;
      } else {
        break;
      }
    }

    return result;
  }

  addItem(item: IItem): void {
    if (this.itemsMap.has(item.id)) {
      throw new Error(`Элемент с id ${item.id} уже существует`);
    }

    this.items.push(item);

    this.itemsMap.set(item.id, item);

    if (item.parent !== null) {
      if (!this.childrenMap.has(item.parent)) {
        this.childrenMap.set(item.parent, []);
      }
      this.childrenMap.get(item.parent)!.push(item);
    }
  }

  removeItem(id: number | string): void {
    const item = this.getItem(id);
    if (!item) {
      return;
    }

    const allChildren = this.getAllChildren(id);
    for (const child of allChildren) {
      this._removeItemFromIndexes(child.id);
    }

    this._removeItemFromIndexes(id);
  }

  private _removeItemFromIndexes(id: number | string): void {
    const item = this.getItem(id);
    if (!item) {
      return;
    }

    const index = this.items.findIndex(i => i.id === id);
    if (index !== -1) {
      this.items.splice(index, 1);
    }

    this.itemsMap.delete(id);

    if (item.parent !== null) {
      const parentChildren = this.childrenMap.get(item.parent);
      if (parentChildren) {
        const childIndex = parentChildren.findIndex(child => child.id === id);
        if (childIndex !== -1) {
          parentChildren.splice(childIndex, 1);
        }
        if (parentChildren.length === 0) {
          this.childrenMap.delete(item.parent);
        }
      }
    }

    this.childrenMap.delete(id);
  }

  updateItem(updatedItem: IItem): void {
    const existingItem = this.getItem(updatedItem.id);
    if (!existingItem) {
      throw new Error(`Элемент с id ${updatedItem.id} не найден`);
    }

    const index = this.items.findIndex(i => i.id === updatedItem.id);
    if (index !== -1) {
      this.items[index] = updatedItem;
    }

    this.itemsMap.set(updatedItem.id, updatedItem);

    if (existingItem.parent !== updatedItem.parent) {
      if (existingItem.parent !== null) {
        const oldParentChildren = this.childrenMap.get(existingItem.parent);
        if (oldParentChildren) {
          const childIndex = oldParentChildren.findIndex(child => child.id === updatedItem.id);
          if (childIndex !== -1) {
            oldParentChildren.splice(childIndex, 1);
          }
          if (oldParentChildren.length === 0) {
            this.childrenMap.delete(existingItem.parent);
          }
        }
      }

      if (updatedItem.parent !== null) {
        if (!this.childrenMap.has(updatedItem.parent)) {
          this.childrenMap.set(updatedItem.parent, []);
        }
        this.childrenMap.get(updatedItem.parent)!.push(updatedItem);
      }
    }
  }
}