import ProForm from './components/pro/ProForm.vue'
import ProTable from './components/pro/ProTable.vue'
import ProComponents from './components/pro/ProComponents.vue'

export { ProForm, ProTable, ProComponents }
export * from './types/pro'

export default {
  install(app: { component: (name: string, component: unknown) => void }) {
    app.component('ProForm', ProForm)
    app.component('ProTable', ProTable)
    app.component('ProComponents', ProComponents)
  },
}
