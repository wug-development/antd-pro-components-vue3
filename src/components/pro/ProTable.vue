<script setup lang="ts" generic="T extends object = Record<string, unknown>">
import { computed, onMounted, reactive, shallowRef, watch } from 'vue'
import { Button, Card, Space, Table } from 'ant-design-vue'
import type { TablePaginationConfig } from 'ant-design-vue'
import type { Key } from 'ant-design-vue/es/table/interface'
import type { TableProps } from 'ant-design-vue/es/table'
import ProForm from './ProForm.vue'
import type { ProColumn, ProRequest, ProTableExpose } from '../../types/pro'

defineOptions({ name: 'ProTable' })

const props = withDefaults(defineProps<{
  columns: ProColumn<T>[]
  request?: ProRequest<T>
  dataSource?: T[]
  params?: Record<string, unknown>
  rowKey?: string | ((record: T) => Key)
  loading?: boolean
  manualRequest?: boolean
  cardBordered?: boolean
  headerTitle?: string
  search?: boolean | { defaultCollapsed?: boolean; labelWidth?: number | string }
  pagination?: false | TablePaginationConfig
  rowSelection?: TableProps<T>['rowSelection']
  toolBarRender?: () => unknown[]
  options?: boolean | { reload?: boolean; density?: boolean; setting?: boolean }
  tableProps?: Omit<TableProps<T>, 'columns' | 'dataSource' | 'loading' | 'pagination'>
  onRequestError?: (error: unknown) => void
}>(), {
  columns: () => [],
  dataSource: undefined,
  params: () => ({}),
  rowKey: 'key',
  loading: false,
  manualRequest: false,
  cardBordered: true,
  headerTitle: '',
  search: true,
  pagination: () => ({ pageSize: 10, showSizeChanger: true, showQuickJumper: true }),
  rowSelection: undefined,
  toolBarRender: undefined,
  options: true,
  tableProps: () => ({}),
  onRequestError: undefined,
})

const emit = defineEmits<{
  requestError: [error: unknown]
  change: [pagination: TablePaginationConfig, filters: Record<string, Key[] | null>, sorter: unknown]
  selectionChange: [keys: Key[], rows: T[]]
}>()

const formRef = shallowRef<InstanceType<typeof ProForm>>()
const tableData = shallowRef<T[]>([])
const state = reactive({
  loading: false,
  current: 1,
  pageSize: 10,
  total: 0,
  sort: {} as Record<string, 'ascend' | 'descend'>,
  filter: {} as Record<string, any>,
  collapsed: typeof props.search === 'object' ? props.search.defaultCollapsed ?? false : false,
  selectedRowKeys: [] as Key[],
})

const searchEnabled = computed(() => props.search !== false)
const searchColumns = computed(() => props.columns.filter((column) => !column.hideInSearch))
const visibleColumns = computed(() => props.columns.filter((column) => !column.hideInTable))
const paginationConfig = computed<false | TablePaginationConfig>(() => {
  if (props.pagination === false) return false
  return {
    ...props.pagination,
    current: state.current,
    pageSize: state.pageSize,
    total: state.total,
    showTotal: props.pagination?.showTotal ?? ((total: number) => `共 ${total} 条`),
  }
})
const tableLoading = computed(() => props.loading || state.loading)
const effectiveRowSelection = computed(() => {
  if (!props.rowSelection) return undefined
  return {
    ...props.rowSelection,
    onChange: (keys: Key[], rows: T[]) => {
      props.rowSelection?.onChange?.(keys, rows)
      onSelectionChange(keys, rows)
    },
  }
})

function initialFormValues() {
  return Object.fromEntries(props.columns
    .filter((column) => column.initialValue !== undefined)
    .map((column) => [String(column.dataIndex ?? column.key), column.initialValue]))
}

async function reload(resetPageIndex = false) {
  if (resetPageIndex) state.current = 1
  if (!props.request) {
    tableData.value = props.dataSource ?? []
    state.total = tableData.value.length
    return
  }
  state.loading = true
  try {
    const result = await props.request({
      current: state.current,
      pageSize: state.pageSize,
      ...props.params,
      ...formRef.value?.getFieldsValue(),
    }, state.sort, state.filter)
    tableData.value = result.data ?? []
    state.total = result.total ?? tableData.value.length
  } catch (error) {
    props.onRequestError?.(error)
    emit('requestError', error)
  } finally {
    state.loading = false
  }
}

async function onSearch(values: Record<string, unknown>) {
  formRef.value?.setFieldsValue(values)
  await reload(true)
}

async function reset() {
  formRef.value?.reset()
  await reload(true)
}

function onTableChange(pagination: TablePaginationConfig, filters: Record<string, any>, sorter: unknown) {
  state.current = pagination.current ?? 1
  state.pageSize = pagination.pageSize ?? state.pageSize
  state.filter = filters
  if (sorter && typeof sorter === 'object' && !Array.isArray(sorter) && (sorter as any).field) {
    state.sort = { [String((sorter as any).field)]: (sorter as any).order }
  }
  emit('change', pagination, filters, sorter)
  reload()
}

function onSelectionChange(keys: Key[], rows: T[]) {
  state.selectedRowKeys = keys
  emit('selectionChange', keys, rows)
}

async function reloadAndRest() {
  formRef.value?.reset()
  state.current = 1
  await reload()
}

function clearSelected() { state.selectedRowKeys = [] }
function getFormRef() { return formRef.value?.formRef }
function getTableData() { return tableData.value }

watch(() => props.dataSource, (value) => {
  if (!props.request) {
    tableData.value = value ?? []
    state.total = tableData.value.length
  }
}, { deep: true })
watch(() => props.params, () => reload(true), { deep: true })

onMounted(() => {
  state.pageSize = props.pagination !== false ? props.pagination?.pageSize ?? 10 : 10
  if (!props.manualRequest) reload()
})

defineExpose<ProTableExpose<T>>({ reload, reloadAndRest, reset, clearSelected, getFormRef, getTableData })
</script>

<template>
  <Card :bordered="cardBordered" class="pro-table" :body-style="{ padding: 0 }">
    <template #title v-if="headerTitle">{{ headerTitle }}</template>
    <template #extra>
      <Space>
        <slot name="toolBar">
          <component v-for="(action, index) in toolBarRender?.() ?? []" :is="action" :key="index" />
        </slot>
        <Button v-if="options !== false && (options === true || options?.reload !== false)" type="text" @click="reload()">刷新</Button>
      </Space>
    </template>
    <div v-if="searchEnabled" v-show="!state.collapsed" class="pro-table__search">
      <ProForm
        ref="formRef"
        :columns="searchColumns"
        :initial-values="initialFormValues()"
        :show-submitter="true"
        @submit="onSearch"
        @reset="reset"
      />
    </div>
    <div class="pro-table__body">
      <Table
        v-bind="tableProps"
        :columns="visibleColumns"
        :data-source="tableData"
        :loading="tableLoading"
        :row-key="rowKey"
        :row-selection="effectiveRowSelection"
        :pagination="paginationConfig"
        @change="onTableChange"
        @update:selected-row-keys="onSelectionChange"
      >
        <template v-for="(_, name) in $slots" #[name]="slotData" >
          <slot :name="name" v-bind="slotData || {}" />
        </template>
      </Table>
    </div>
    <template #footer><slot name="footer" /></template>
  </Card>
</template>

<style scoped>
.pro-table { width: 100%; }
.pro-table__search { padding: 24px 24px 0; border-bottom: 1px solid #f0f0f0; }
.pro-table__body { padding: 0 24px 24px; }
</style>
