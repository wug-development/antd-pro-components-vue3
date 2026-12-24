import type { Component, PropType, VNodeChild } from 'vue'
import type { FormInstance, FormProps, TablePaginationConfig, TableProps } from 'ant-design-vue'
import type { ColumnType, Key, SorterResult, TableRowSelection } from 'ant-design-vue/es/table/interface'

export type ProValueType =
  | 'text'
  | 'textarea'
  | 'password'
  | 'digit'
  | 'money'
  | 'select'
  | 'treeSelect'
  | 'date'
  | 'dateTime'
  | 'dateRange'
  | 'switch'
  | 'checkbox'
  | 'radio'

export interface ProFieldValueEnumItem {
  text: string
  status?: string
  color?: string
  disabled?: boolean
}

export type ProValueEnum = Record<string, string | ProFieldValueEnumItem>

export interface ProColumn<T extends object = Record<string, unknown>> extends ColumnType<T> {
  span?: number
  valueType?: ProValueType
  valueEnum?: ProValueEnum | (() => ProValueEnum | Promise<ProValueEnum>)
  hideInSearch?: boolean
  hideInTable?: boolean
  hideInForm?: boolean
  initialValue?: unknown
  order?: number
  tooltip?: string
  formItemProps?: Record<string, unknown>
  fieldProps?: Record<string, unknown>
  request?: (params: Record<string, unknown>) => Promise<Array<{ label: string; value: unknown }>>
  renderFormItem?: (item: ProColumn<any>, form: Record<string, unknown>) => Component | VNodeChild
}

export interface ProRequestParams {
  current: number
  pageSize: number
  [key: string]: unknown
}

export interface ProRequestResult<T extends object> {
  data: T[]
  total?: number
  success?: boolean
}

export type ProRequest<T extends object> = (
  params: ProRequestParams,
  sort: Record<string, 'ascend' | 'descend'>,
  filter: Record<string, Key[] | null>,
) => Promise<ProRequestResult<T>>

export interface ProTableExpose<T extends object = Record<string, unknown>> {
  reload: (resetPageIndex?: boolean) => Promise<void>
  reloadAndRest: () => Promise<void>
  reset: () => Promise<void>
  clearSelected: () => void
  getFormRef: () => FormInstance | undefined
  getTableData: () => T[]
}

export interface ProTableProps<T extends object = Record<string, unknown>> {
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
  rowSelection?: TableRowSelection<T>
  toolBarRender?: () => VNodeChild[]
  options?: boolean | { reload?: boolean; density?: boolean; setting?: boolean }
  tableProps?: Omit<TableProps, 'columns' | 'dataSource' | 'loading' | 'pagination'>
  onRequestError?: (error: unknown) => void
}

export type ProFormProps = FormProps & {
  columns: ProColumn[]
  initialValues?: Record<string, unknown>
  submitter?: boolean | { searchText?: string; resetText?: string }
}

export { FormInstance, PropType, SorterResult }
