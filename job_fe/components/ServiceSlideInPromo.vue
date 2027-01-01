<template>
  <Transition name="slide-in-promo">
    <aside
      v-if="isOpen && !isExcludedRoute"
      class="service-slide-in"
      role="dialog"
      aria-label="Free Teacher Support Consultation"
    >
      <button
        type="button"
        class="slide-in-close"
        aria-label="Close popup"
        @click="dismiss"
      >
        &times;
      </button>

      <div class="slide-in-badge">FREE 1-ON-1 CONSULTATION</div>
      <h4 class="slide-in-title">Planning to teach in Vietnam?</h4>
      <p class="slide-in-desc">
        Get a free pre-check on your Degree, Apostille, Visa, and Work Permit requirements before you apply or relocate.
      </p>

      <div class="slide-in-actions">
        <NuxtLink to="/teacher-support#assessment-form" class="slide-in-cta" @click="dismiss">
          <span>Check My Documents (Free) &rarr;</span>
        </NuxtLink>
        <NuxtLink to="/teacher-support" class="slide-in-secondary" @click="dismiss">
          Explore Services
        </NuxtLink>
      </div>
    </aside>
  </Transition>
</template>

<script setup lang="ts">
const route = useRoute()
const STORAGE_KEY = 'gtj_slide_in_promo_dismissed_at_v1'
const COOLDOWN_MS = 24 * 60 * 60 * 1000 // 24 hours

const isOpen = ref(false)
let timer: ReturnType<typeof setTimeout> | null = null

const isExcludedRoute = computed(() => {
  const p = route.path || ''
  return (
    p.startsWith('/teacher-support') ||
    p.startsWith('/admin') ||
    p.startsWith('/companies/dashboard') ||
    p.startsWith('/auth')
  )
})

function isCoolingDown(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return false
    const ts = Number(raw)
    return !Number.isNaN(ts) && Date.now() - ts < COOLDOWN_MS
  } catch {
    return false
  }
}

function showPromo() {
  if (isOpen.value || isExcludedRoute.value || isCoolingDown()) return
  isOpen.value = true
  cleanupListeners()
}

function dismiss() {
  isOpen.value = false
  try {
    localStorage.setItem(STORAGE_KEY, String(Date.now()))
  } catch {
    // ignore
  }
}

function onMouseLeave(e: MouseEvent) {
  if (e.clientY <= 4) {
    showPromo()
  }
}

function onScroll() {
  const doc = document.documentElement
  const maxScroll = doc.scrollHeight - window.innerHeight
  if (maxScroll > 200 && window.scrollY / maxScroll >= 0.45) {
    showPromo()
  }
}

function cleanupListeners() {
  if (timer) {
    clearTimeout(timer)
    timer = null
  }
  if (typeof window !== 'undefined') {
    window.removeEventListener('scroll', onScroll)
    document.removeEventListener('mouseleave', onMouseLeave)
  }
}

onMounted(() => {
  if (isExcludedRoute.value || isCoolingDown()) return

  // Trigger after 12 seconds, 45% scroll, or exit-intent
  timer = setTimeout(showPromo, 12000)
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('mouseleave', onMouseLeave)
})

onBeforeUnmount(() => {
  cleanupListeners()
})
</script>

<style scoped lang="scss">
.service-slide-in {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 80;
  width: 340px;
  max-width: calc(100vw - 32px);
  background: #ffffff;
  border: 1px solid #dbeafe;
  border-radius: 16px;
  padding: 20px 20px 18px;
  box-shadow: 0 18px 40px -10px rgba(15, 39, 74, 0.22), 0 4px 12px rgba(37, 99, 235, 0.08);
}

.slide-in-close {
  position: absolute;
  top: 10px;
  right: 12px;
  width: 28px;
  height: 28px;
  border: none;
  background: #f1f5f9;
  color: #64748b;
  border-radius: 8px;
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;

  &:hover {
    background: #e2e8f0;
    color: #0f274a;
  }
}

.slide-in-badge {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #2563eb;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  padding: 3px 9px;
  border-radius: 999px;
  margin-bottom: 10px;
}

.slide-in-title {
  font-size: 16.5px;
  font-weight: 800;
  color: #0f274a;
  margin: 0 0 6px;
  line-height: 1.3;
  padding-right: 22px;
}

.slide-in-desc {
  font-size: 13px;
  line-height: 1.5;
  color: #475569;
  margin: 0 0 14px;
}

.slide-in-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.slide-in-cta {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 10px 14px;
  border-radius: 10px;
  background: #2563eb;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
  transition: background 0.15s ease;

  &:hover {
    background: #1d4ed8;
  }
}

.slide-in-secondary {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 7px 12px;
  border-radius: 10px;
  color: #475569;
  font-size: 12.5px;
  font-weight: 600;
  text-decoration: none;

  &:hover {
    color: #1d4ed8;
    background: #f8fafc;
  }
}

.slide-in-promo-enter-active,
.slide-in-promo-leave-active {
  transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
}

.slide-in-promo-enter-from,
.slide-in-promo-leave-to {
  opacity: 0;
  transform: translateY(20px) scale(0.97);
}
</style>
