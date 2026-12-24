<script setup lang="ts" generic="T extends object = Record<string, unknown>">
import { computed, shallowRef } from 'vue'
import ProTable from './ProTable.vue'
import type { ProColumn, ProRequest, ProTableExpose } from '../../types/pro'

defineOptions({ name: 'ProComponents' })

const props = withDefaults(defineProps<{
  columns: ProColumn<T>[]
  request: ProRequest<T>
  tableProps?: Record<string, unknown>
  search?: boolean | { defaultCollapsed?: boolean }
  params?: Record<string, unknown>
  cardBordered?: boolean
  headerTitle?: string
}>(), {
  columns: () => [],
  tableProps: () => ({}),
  search: true,
  params: () => ({}),
  cardBordered: true,
  headerTitle: '',
})

const emit = defineEmits<{
  search: [params: Record<string, unknown>]
  requestError: [error: unknown]
}>()

const tableRef = shallowRef<{ reload: (reset?: boolean) => Promise<void>; reloadAndRest: () => Promise<void> }>()
const request = async (params: Parameters<ProRequest<T>>[0], sort: Parameters<ProRequest<T>>[1], filter: Parameters<ProRequest<T>>[2]) => {
  const { current, pageSize, ...searchParams } = params
  emit('search', searchParams)
  return props.request({ current, pageSize, ...searchParams }, sort, filter)
}

function reload() { return tableRef.value?.reload() }
function reset() { return tableRef.value?.reloadAndRest() }
defineExpose({ reload, reset, tableRef })
</script>

<template>
  <div class="pro-components">
    <ProTable
      ref="tableRef"
      :columns="columns"
      :request="request"
      :params="params"
      :search="search"
      :card-bordered="cardBordered"
      :header-title="headerTitle"
      v-bind="tableProps"
      @request-error="emit('requestError', $event)"
    >
      <template #toolBar><slot name="toolBar" /></template>
      <template #footer><slot name="footer" /></template>
      <template v-for="(_, name) in $slots" #[name]="slotData" >
        <slot v-if="name !== 'toolBar' && name !== 'footer'" :name="name" v-bind="slotData || {}" />
      </template>
    </ProTable>
  </div>
</template>

<style scoped>
.pro-components { width: 100%; }
</style>
