# antd-pro-components-vue3

面向 Vue 3 + TypeScript + ant-design-vue 3 的轻量 Pro Components 组件库。组件采用 schema 配置，提供 ProForm、ProTable，以及用于快速组合查询表单和数据表格的 ProComponents。

## 安装

```bash
npm install antd-pro-components-vue3 ant-design-vue@^3.2.20
```

在应用入口引入 ant-design-vue 样式：

```ts
import { createApp } from 'vue'
import Antd from 'ant-design-vue'
import 'ant-design-vue/dist/antd.css'
import ProComponents from 'antd-pro-components-vue3'
import App from './App.vue'

createApp(App).use(Antd).use(ProComponents).mount('#app')
```

也可以按需引入：

```ts
import { ProTable, ProForm } from 'antd-pro-components-vue3'
```

## ProTable

```vue
<ProTable
  header-title="用户列表"
  :columns="columns"
  :request="request"
  row-key="id"
  @request-error="onRequestError"
/>
```

```ts
import type { ProColumn, ProRequest } from 'antd-pro-components-vue3'

const columns: ProColumn<User>[] = [
  { title: '姓名', dataIndex: 'name', valueType: 'text' },
  { title: '状态', dataIndex: 'status', valueType: 'select', valueEnum: {
    active: { text: '正常', color: 'green' },
    disabled: { text: '停用', color: 'red' },
  } },
  { title: '邮箱', dataIndex: 'email', hideInSearch: true },
]

const request: ProRequest<User> = async (params, sort, filter) => {
  const response = await api.getUsers({ ...params, sort, filter })
  return { data: response.records, total: response.total, success: true }
}
```

### ProTable 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `columns` | `ProColumn<T>[]` | `[]` | 表格和查询表单 schema |
| `request` | `ProRequest<T>` | - | 请求数据，接收分页、查询、排序、筛选参数 |
| `dataSource` | `T[]` | `[]` | 不使用 request 时的本地数据 |
| `rowKey` | `string \| (row) => Key` | `key` | 行 key |
| `search` | `boolean \| object` | `true` | 是否显示查询表单 |
| `pagination` | `false \| TablePaginationConfig` | `{ pageSize: 10 }` | 分页配置 |
| `rowSelection` | `TableRowSelection<T>` | - | 行选择配置 |
| `headerTitle` | `string` | - | 表格标题 |
| `cardBordered` | `boolean` | `true` | 是否显示卡片边框 |
| `manualRequest` | `boolean` | `false` | 是否禁止首次自动请求 |
| `params` | `Record<string, unknown>` | `{}` | 外部请求参数 |
| `options` | `boolean \| object` | `true` | 工具栏选项 |

### ProTable 方法

通过 `ref` 暴露：

```ts
tableRef.value?.reload()
tableRef.value?.reloadAndRest()
tableRef.value?.reset()
tableRef.value?.clearSelected()
tableRef.value?.getTableData()
```

## ProForm

```vue
<ProForm
  :columns="formColumns"
  :initial-values="{ name: '' }"
  :show-submitter="true"
  @submit="handleSubmit"
  @reset="handleReset"
/>
```

### ProForm 参数

| 参数 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `columns` | `ProColumn[]` | `[]` | 表单字段 schema |
| `initialValues` | `Record<string, unknown>` | `{}` | 初始值 |
| `modelValue` | `Record<string, unknown>` | - | 受控表单值 |
| `layout` | `horizontal \| vertical \| inline` | `horizontal` | 表单布局 |
| `labelCol` | `object` | `{ span: 6 }` | 标签栅格 |
| `wrapperCol` | `object` | `{ span: 18 }` | 控件栅格 |
| `showSubmitter` | `boolean` | `false` | 是否显示提交和重置按钮 |
| `submitter` | `boolean \| object` | `true` | 按钮配置 |

## ProColumn 字段

| 字段 | 说明 |
| --- | --- |
| `title` / `dataIndex` / `key` | 基础列配置 |
| `valueType` | `text`、`textarea`、`password`、`digit`、`money`、`select`、`treeSelect`、`date`、`dateTime`、`dateRange`、`switch`、`checkbox`、`radio` |
| `valueEnum` | select / radio 等字段的枚举选项 |
| `hideInSearch` | 不出现在查询表单 |
| `hideInTable` | 不出现在数据表格 |
| `hideInForm` | 不出现在 ProForm |
| `initialValue` | 字段初始值 |
| `fieldProps` | 透传给控件的属性 |
| `formItemProps` | 透传给 Form.Item 的属性 |
| `request` | 异步加载下拉选项 |
| `renderFormItem` | 自定义表单控件 |

## 本地开发与发布

```bash
npm install
npm run build       # 生成 dist 和类型声明
npm run pack:check  # 检查 npm 包内容
npm login
npm run publish:latest
```

发布前请修改 `package.json` 中的 `author`，并确认包名未被占用。当前包名为 `antd-pro-components-vue3`。

## 目录结构

```text
src/
  index.ts                    # 组件库入口和 Vue 插件
  types/pro.ts                # 公共类型
  components/pro/
    ProForm.vue
    ProTable.vue
    ProComponents.vue
    index.ts
```
