import { h } from 'vue'
import vSelect from 'vue-select'
import 'vue-select/dist/vue-select.css'

const ThinChevronIndicator = {
  render: () =>
    h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: '14',
        height: '14',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.75',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        style: 'color: #94a3b8;',
      },
      [h('path', { d: 'm6 9 6 6 6-6' })],
    ),
}

export default defineNuxtPlugin((nuxtApp) => {
  if (vSelect.props?.components?.default) {
    const origDefault = vSelect.props.components.default
    vSelect.props.components.default = () => ({
      ...(typeof origDefault === 'function' ? origDefault() : {}),
      OpenIndicator: ThinChevronIndicator,
    })
  }
  nuxtApp.vueApp.component('v-select', vSelect)
})

