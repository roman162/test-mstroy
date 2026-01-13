<template>
  <div class="tree-grid-container">
    <ag-grid-vue
      class="ag-theme-alpine"
      :columnDefs="columnDefs"
      :defaultColDef="defaultColDef"
      :rowData="itemsData"
      :getRowId="getRowId"
      :treeData="true"
      :rowNumbers="true"
      treeDataParentIdField="parent"
      :groupDefaultExpanded="groupDefaultExpanded"
      :autoGroupColumnDef="autoGroupColumnDef"
      suppressAggFuncInHeader
      suppressRowGroupHidesColumns
      @grid-ready="onGridReady"
      @first-data-rendered="refreshCells"
      @row-group-opened="refreshCells"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { AgGridVue } from 'ag-grid-vue3';
import 'ag-grid-enterprise/styles/ag-grid.css';
import 'ag-grid-enterprise/styles/ag-theme-alpine.css';
import { items } from '../moks/items';
import { type GetRowIdFunc, type ColDef } from 'ag-grid-enterprise';
import type { IItem } from '../intefaces/item';
import { TreeStore } from '../composables/TreeStore';

const gridApi = ref<any>(null);
const treeStore = ref<TreeStore | null>(null);
const itemsData = ref<IItem[]>([]);

onMounted(() => {
  treeStore.value = new TreeStore(items);
  itemsData.value = treeStore.value.getAll();
});

const columnDefs = computed(() => [
  {
    headerName: 'Наименование',
    field: 'name',
    flex: 1,
    cellStyle: { textAlign: 'left' },
    headerClass: 'left-align-header',
  },
]);

const defaultColDef = ref<ColDef>({
  flex: 1,
});
const getRowId: GetRowIdFunc<IItem> = (params) => String(params.data.id);
const groupDefaultExpanded = ref(-1);

const autoGroupColumnDef = computed(() => ({
  headerName: 'Категория',
  flex: 1,
  cellRenderer: 'agGroupCellRenderer',
  cellRendererParams: {
    suppressCount: false,
    innerRenderer: (params: any) => {
      if (!params.data || !treeStore.value) return '';
      const children = treeStore.value.getChildren(params.data.id);
      return children.length > 0 ? 'Группа' : 'Элемент';
    },
  },
  cellStyle: { textAlign: 'left' },
  headerClass: 'left-align-header',
  sortable: false,
  filter: false,
}));

const onGridReady = (params: any) => {
  gridApi.value = params.api;
};

const refreshCells = () => {
  if (gridApi.value) {
    gridApi.value.refreshCells({ force: true });
  }
};
</script>

<style scoped>
.tree-grid-container {
  width: 100%;
  max-width: 900px;
  margin: 0 auto;
  height: 600px;
  padding: 0;
  box-sizing: border-box;
}

.mode-label {
  color: #0066cc;
  font-size: 14px;
  margin-bottom: 10px;
  text-align: left;
}

:deep(.ag-theme-alpine) {
  --ag-header-background-color: #f5f5f5;
  --ag-header-foreground-color: #333;
  --ag-border-color: #ddd;
  --ag-row-hover-color: #f0f0f0;
  height: 100%;
  width:100%;
}

.ag-theme-alpine {
  height: 100%;
  width:100%;
}

:deep(.ag-root-wrapper) {
  border: 1px solid #ddd;
  width: 100%;
}

:deep(.ag-body-viewport) {
  width: 100%;
}

:deep(.ag-center-cols-container) {
  width: 100%;
}

:deep(.ag-header-cell-label) {
  justify-content: flex-start;
  text-align: left;
}

:deep(.ag-header-cell-text) {
  text-align: left;
}

:deep(.ag-cell) {
  text-align: left;
  display: flex;
  align-items: center;
}

:deep(.ag-header-cell) {
  border-right: 1px solid #ddd;
}

:deep(.ag-header-cell:last-child) {
  border-right: none;
}

:deep(.ag-row .ag-cell) {
  border-right: none;
}
</style>