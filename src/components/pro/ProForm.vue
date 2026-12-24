<script setup lang="ts">
import { computed, reactive, shallowRef, watch } from 'vue'
import {
  Checkbox,
  Button,
  Col,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Radio,
  Row,
  Select,
  Space,
  Switch,
  TreeSelect,
} from 'ant-design-vue'
import type { FormInstance } from 'ant-design-vue'
import type { ProColumn, ProValueEnum } from '../../types/pro'

defineOptions({ name: 'ProForm' })

const props = withDefaults(defineProps<{
  columns: ProColumn<any>[]
  initialValues?: Record<string, unknown>
  modelValue?: Record<string, unknown>
  layout?: 'horizontal' | 'vertical' | 'inline'
  labelCol?: Record<string, unknown>
  wrapperCol?: Record<string, unknown>
  span?: number
  rules?: any
  showSubmitter?: boolean
  submitter?: boolean | { searchText?: string; resetText?: string }
  submitText?: string
  resetText?: string
}>(), {
  columns: () => [],
  initialValues: () => ({}),
  modelValue: undefined,
  layout: 'horizontal',
  labelCol: () => ({ span: 6 }),
  wrapperCol: () => ({ span: 18 }),
  span: 24,
  rules: () => ({}),
  showSubmitter: false,
  submitter: true,
  submitText: '查询',
  resetText: '重置',
})

const emit = defineEmits<{
  submit: [values: Record<string, unknown>]
  reset: []
  'update:modelValue': [values: Record<string, unknown>]
}>()

const formRef = shallowRef<FormInstance>()
const form = reactive<Record<string, unknown>>({
  ...props.initialValues,
  ...props.modelValue,
})
const options = reactive<Record<string, Array<{ label: string; value: unknown }>>>({})

const visibleColumns = computed(() => props.columns
  .filter((item) => !item.hideInForm)
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)))

function fieldName(item: ProColumn) {
  return String(item.dataIndex ?? item.key ?? '')
}

function componentFor(item: ProColumn) {
  switch (item.valueType) {
    case 'textarea': return Input.TextArea
    case 'password': return Input.Password
    case 'digit':
    case 'money': return InputNumber
    case 'select': return Select
    case 'treeSelect': return TreeSelect
    case 'date':
    case 'dateTime': return DatePicker
    case 'dateRange': return DatePicker.RangePicker
    case 'switch': return Switch
    case 'checkbox': return Checkbox.Group
    case 'radio': return Radio.Group
    default: return Input
  }
}

function enumOptions(item: ProColumn) {
  const name = fieldName(item)
  if (options[name]) return options[name]
  if (!item.valueEnum || typeof item.valueEnum === 'function') return []
  return Object.entries(item.valueEnum as ProValueEnum).map(([value, option]) => ({
    value,
    label: typeof option === 'string' ? option : option.text,
  }))
}

async function loadOptions(item: ProColumn) {
  const name = fieldName(item)
  if (!item.request || options[name]) return
  options[name] = await item.request(form)
}

function isCheckedField(item: ProColumn) {
  return item.valueType === 'switch'
}

function setValue(name: string, value: unknown) {
  form[name] = value
  emit('update:modelValue', { ...form })
}

async function submit() {
  await formRef.value?.validate()
  const values = { ...form }
  emit('update:modelValue', values)
  emit('submit', values)
  return values
}

function reset() {
  formRef.value?.resetFields()
  Object.keys(form).forEach((key) => delete form[key])
  Object.assign(form, props.initialValues)
  emit('update:modelValue', { ...form })
  emit('reset')
}

function getFieldsValue() {
  return { ...form }
}

function setFieldsValue(values: Record<string, unknown>) {
  Object.assign(form, values)
  emit('update:modelValue', { ...form })
}

watch(() => props.modelValue, (value) => {
  if (value) setFieldsValue(value)
}, { deep: true })

defineExpose({ validate: () => formRef.value?.validate(), reset, submit, getFieldsValue, setFieldsValue, formRef })
</script>

<template>
  <Form ref="formRef" :model="form" :layout="layout" :label-col="labelCol" :wrapper-col="wrapperCol" :rules="rules" @finish="submit">
    <Row :gutter="16">
      <Col v-for="item in visibleColumns" :key="String(item.key ?? item.dataIndex)" :span="item.span ?? span">
        <slot name="item" :item="item" :form="form">
          <Form.Item :name="fieldName(item)" :label="item.title" v-bind="item.formItemProps">
            <component
              :is="componentFor(item)"
              v-if="!item.renderFormItem"
              v-bind="item.fieldProps"
              :options="enumOptions(item)"
              :value="isCheckedField(item) ? undefined : form[fieldName(item)]"
              :checked="isCheckedField(item) ? form[fieldName(item)] : undefined"
              @focus="loadOptions(item)"
              @update:value="setValue(fieldName(item), $event)"
              @update:checked="setValue(fieldName(item), $event)"
            />
            <component :is="item.renderFormItem(item, form)" v-else />
          </Form.Item>
        </slot>
      </Col>
      <Col v-if="showSubmitter" :span="span" class="pro-form__actions">
          <Form.Item :wrapper-col="{ offset: 0 }">
          <Space>
            <Button type="primary" html-type="submit">{{ typeof submitter === 'object' ? submitter.searchText ?? submitText : submitText }}</Button>
            <Button @click="reset">{{ typeof submitter === 'object' ? submitter.resetText ?? resetText : resetText }}</Button>
          </Space>
        </Form.Item>
      </Col>
    </Row>
  </Form>
</template>

<style scoped>
.pro-form__actions { display: flex; align-items: flex-start; }
</style>
