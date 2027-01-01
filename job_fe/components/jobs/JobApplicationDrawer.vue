<template>
  <Teleport to="body">
    <Transition name="job-apply-slide">
      <aside
        v-if="open"
        ref="drawerPanelRef"
        class="job-apply-drawer-aside"
        role="dialog"
        aria-modal="false"
        aria-label="Job Application"
      >
        <!-- Header Row (Compact & clean with inline close button) -->
        <div class="apply-modal-header !py-4 !px-6 !items-center !border-b !border-slate-100">
          <div class="apply-modal-header-info min-w-0">
            <h2 class="!text-[17px] !font-bold !text-[#0f274a] !leading-snug !m-0">
              Apply for this position
            </h2>
            <p
              v-if="job?.title || job?.companyName"
              class="!text-[12.5px] !text-slate-500 !mt-0.5 !mb-0 truncate"
              :title="[job?.title, job?.companyName].filter(Boolean).join(' · ')"
            >
              {{ [job?.title, job?.companyName].filter(Boolean).join(' · ') }}
            </p>
          </div>

          <button
            type="button"
            class="apply-modal-close"
            aria-label="Close application drawer"
            @click="open = false"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div v-if="applySubmitted" class="apply-upsell-panel">
          <div class="upsell-check" aria-hidden="true">&#10003;</div>
          <h3 class="upsell-title">Application Submitted!</h3>
          <p class="upsell-sub">
            Your application for <strong>{{ job?.title }}</strong> has been sent.
          </p>

          <div class="upsell-card">
            <span class="upsell-pill">FREE DOCUMENT PRE-CHECK</span>
            <h4>Get your Visa &amp; Work Permit ready early</h4>
            <p>
              While waiting for the school's reply, want a free 1-on-1 pre-check on your Degree, Apostille, Visa, or Work Permit status?
            </p>
            <NuxtLink
              to="/teacher-support#assessment-form"
              class="upsell-primary-btn"
              @click="open = false"
            >
              <span>Check My Documents (Free) &rarr;</span>
            </NuxtLink>
            <NuxtLink
              to="/teacher-support"
              class="upsell-secondary-link"
              @click="open = false"
            >
              Explore Teacher Support Services
            </NuxtLink>
          </div>

          <button type="button" class="upsell-done-btn" @click="open = false">
            Done
          </button>
        </div>

        <JobApplicationDrawerForm
          v-else
          :user-info="userInfo"
          :loading="formSubmitting"
          :error-message="submitError"
          @cancel="open = false"
          @submit="onSubmit"
        />
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import type { JobModel } from '~/models/job'
import type { JobApplicationFormPayload } from '~/composables/useJobApplicationSubmit'
import { resolveUserPhoneNumber } from '~/utils/user-profile'

const open = defineModel<boolean>('open', { default: false })

const props = defineProps<{
  job: Pick<JobModel, 'id' | 'title' | 'companyName'> | null
}>()

const emit = defineEmits<{
  success: [jobId: number]
}>()

const authStore = useAuthStore()
const { submitApplication } = useJobApplicationSubmit()
const { markJobAsApplied } = useAppliedJobs()
const formSubmitting = ref(false)
const applySubmitted = ref(false)
const submitError = ref<string | null>(null)
const drawerPanelRef = ref<HTMLElement | null>(null)

watch(open, async (isOpen) => {
  submitError.value = null
  if (!isOpen) {
    formSubmitting.value = false
    applySubmitted.value = false
    return
  }
  applySubmitted.value = false

  if (authStore.isLoggedIn) {
    try {
      await authStore.getMe()
    }
    catch (error) {
      console.error('Failed to refresh user profile for apply drawer:', error)
    }
  }
})

// Close on Escape or click outside (wheel/scroll on JD remains completely free!)
function onKeyDown(e: KeyboardEvent) {
  if (e.key === 'Escape' && open.value) {
    open.value = false
  }
}

function onDocumentPointerDown(e: PointerEvent) {
  if (!open.value || !drawerPanelRef.value) return
  const target = e.target as HTMLElement
  if (
    !drawerPanelRef.value.contains(target) &&
    !target.closest('.job-vldl-cta-btn') &&
    !target.closest('.apply-trigger-btn') &&
    !target.closest('.job-apply-trigger')
  ) {
    open.value = false
  }
}

onMounted(() => {
  if (import.meta.client) {
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('pointerdown', onDocumentPointerDown)
  }
})

onUnmounted(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('pointerdown', onDocumentPointerDown)
  }
})

const userInfo = computed(() => {
  if (!authStore.isLoggedIn || !authStore.user) return null
  return {
    fullName: authStore.user.fullName || '',
    email: authStore.user.email || '',
    phone: resolveUserPhoneNumber(authStore.user.phoneNumber, authStore.user.email),
    cvUrl: authStore.user.cvUrl || null,
    coverLetterUrl: authStore.user.coverLetterUrl || null,
    coverLetterText: authStore.user.coverLetterText || null,
  }
})

async function onSubmit(data: JobApplicationFormPayload) {
  if (!props.job || formSubmitting.value) return

  formSubmitting.value = true
  submitError.value = null
  try {
    const result = await submitApplication(props.job, data)
    if (!result.ok) {
      submitError.value = result.error || 'An error occurred while submitting your application.'
      return
    }

    markJobAsApplied(props.job.id)
    applySubmitted.value = true
    emit('success', props.job.id)
  } finally {
    formSubmitting.value = false
  }
}
</script>

<style scoped lang="scss">
.apply-upsell-panel {
  padding: 24px 20px 28px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.upsell-check {
  width: 52px;
  height: 52px;
  border-radius: 999px;
  background: #dcfce7;
  color: #16a34a;
  font-size: 26px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 14px;
}

.upsell-title {
  font-size: 20px;
  font-weight: 800;
  color: #0f274a;
  margin: 0 0 6px;
}

.upsell-sub {
  font-size: 13.5px;
  color: #475569;
  margin: 0 0 20px;
  line-height: 1.5;
}

.upsell-card {
  width: 100%;
  text-align: left;
  padding: 18px;
  border-radius: 14px;
  background: linear-gradient(150deg, #eff6ff 0%, #f8fafc 100%);
  border: 1px solid #bfdbfe;
  margin-bottom: 16px;

  h4 {
    font-size: 15.5px;
    font-weight: 800;
    color: #0f274a;
    margin: 0 0 6px;
  }

  p {
    font-size: 13px;
    color: #475569;
    line-height: 1.5;
    margin: 0 0 14px;
  }
}

.upsell-pill {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #1d4ed8;
  background: #dbeafe;
  padding: 3px 9px;
  border-radius: 999px;
  margin-bottom: 8px;
}

.upsell-primary-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 11px 14px;
  border-radius: 10px;
  background: #2563eb;
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 700;
  text-decoration: none;
  margin-bottom: 8px;

  &:hover {
    background: #1d4ed8;
  }
}

.upsell-secondary-link {
  display: block;
  text-align: center;
  font-size: 12.5px;
  font-weight: 600;
  color: #2563eb;
  text-decoration: none;
  padding: 4px 0;

  &:hover {
    text-decoration: underline;
  }
}

.upsell-done-btn {
  padding: 9px 24px;
  border-radius: 10px;
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #334155;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;

  &:hover {
    background: #f8fafc;
  }
}
</style>
