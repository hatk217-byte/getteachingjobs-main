<template>
  <div v-if="isVisible" class="service-announcement-bar" role="region" aria-label="Teacher Support Announcement">
    <div class="service-announcement-inner">
      <NuxtLink to="/teacher-support" class="service-announcement-link">
        <span class="announcement-dot" aria-hidden="true" />
        <span class="announcement-text">
          Teaching in Vietnam? Get 1-on-1 support for Job Placement, Visa, Apostille &amp; Work Permit -
          <strong>Free Consultation &rarr;</strong>
        </span>
      </NuxtLink>
      <button
        type="button"
        class="announcement-close"
        aria-label="Dismiss announcement"
        @click="dismiss"
      >
        &times;
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const route = useRoute()
const STORAGE_KEY = 'gtj_announcement_bar_dismissed_v1'
const dismissed = ref(false)

const isExcludedRoute = computed(() => {
  const p = route.path || ''
  return p.startsWith('/teacher-support') || p.startsWith('/admin') || p.startsWith('/companies/dashboard')
})

const isVisible = computed(() => !dismissed.value && !isExcludedRoute.value)

onMounted(() => {
  try {
    if (sessionStorage.getItem(STORAGE_KEY) === '1') {
      dismissed.value = true
    }
  } catch {
    // ignore storage errors
  }
})

function dismiss() {
  dismissed.value = true
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    // ignore storage errors
  }
}
</script>

<style scoped lang="scss">
.service-announcement-bar {
  background: linear-gradient(90deg, #0f274a 0%, #1d4ed8 55%, #2563eb 100%);
  color: #ffffff;
  font-size: 13px;
  line-height: 1.4;
  position: relative;
  z-index: 60;
}

.service-announcement-inner {
  max-width: 1280px;
  margin: 0 auto;
  padding: 9px 40px 9px 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.service-announcement-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: #ffffff;
  text-decoration: none;
  text-align: center;
  transition: opacity 0.15s ease;

  &:hover {
    opacity: 0.92;
  }

  strong {
    color: #fde047;
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 2px;
  }
}

.announcement-dot {
  width: 7px;
  height: 7px;
  border-radius: 999px;
  background: #4ade80;
  flex-shrink: 0;
  box-shadow: 0 0 0 3px rgba(74, 222, 128, 0.25);

  @media (max-width: 640px) {
    display: none;
  }
}

.announcement-close {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.8);
  font-size: 18px;
  line-height: 1;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 6px;

  &:hover {
    color: #ffffff;
    background: rgba(255, 255, 255, 0.12);
  }
}
</style>
