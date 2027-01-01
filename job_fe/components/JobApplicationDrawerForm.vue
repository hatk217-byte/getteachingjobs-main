<template>
  <form class="apply-modal-form" @submit.prevent="submit">
    <!-- 1. CV CỦA BẠN (Top Box matching VLDL) -->
    <section class="apply-vldl-cv-box">
      <h3 class="apply-vldl-cv-title">Your Resume / CV <span class="is-required">*</span></h3>

      <!-- When CV is chosen/uploaded -->
      <div v-if="hasCvFile" class="apply-vldl-cv-selected">
        <div class="apply-vldl-cv-file-info">
          <span class="apply-vldl-cv-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
          </span>
          <div class="apply-vldl-cv-name-wrap">
            <strong class="apply-vldl-cv-name">{{ cvFileName }}</strong>
            <span class="apply-vldl-cv-status">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
              {{ form.cvFile ? 'File Selected' : 'Uploaded' }}
            </span>
          </div>
        </div>

        <label class="apply-vldl-change-cv-btn">
          <input
            ref="cvInput"
            type="file"
            accept=".doc,.docx,.pdf"
            hidden
            @change="onCvSelected"
          />
          <span>Change Resume</span>
        </label>
      </div>

      <!-- When no CV chosen yet -->
      <div v-else class="apply-vldl-cv-empty">
        <label class="apply-vldl-upload-btn">
          <input
            ref="cvInput"
            type="file"
            accept=".doc,.docx,.pdf"
            hidden
            @change="onCvSelected"
          />
          <span>Upload Resume</span>
        </label>
        <p class="apply-vldl-cv-hint">
          Please upload .doc, .docx or .pdf file (max 3MB, unencrypted)
        </p>
      </div>

      <p v-if="cvError" class="apply-modal-field-error" role="alert">{{ cvError }}</p>
    </section>

    <!-- 2. HỌ VÀ TÊN -->
    <label
      class="apply-modal-field"
      :class="{ 'has-error': fieldErrors.fullName }"
    >
      <span class="field-label">Full Name <span class="is-required">*</span></span>
      <div class="field-input-wrap">
        <input
          v-model="form.fullName"
          type="text"
          placeholder="Enter your full name"
          :disabled="isFullNameDisabled"
          @input="onFullNameInput"
          @blur="validateFieldOnBlur('fullName')"
        />
      </div>
      <p v-if="fieldErrors.fullName" class="apply-modal-field-error" role="alert">
        {{ fieldErrors.fullName }}
      </p>
    </label>

    <!-- 3. EMAIL LIÊN HỆ -->
    <label
      class="apply-modal-field"
      :class="{ 'has-error': fieldErrors.email }"
    >
      <span class="field-label">Contact Email <span class="is-required">*</span></span>
      <div class="field-input-wrap has-trailing-icon">
        <input
          v-model="form.email"
          type="email"
          placeholder="Enter your email address"
          :disabled="isEmailDisabled"
          @blur="validateFieldOnBlur('email')"
          @input="clearFieldError('email')"
        />
        <svg class="field-trailing-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      </div>
      <p v-if="fieldErrors.email" class="apply-modal-field-error" role="alert">
        {{ fieldErrors.email }}
      </p>
    </label>

    <!-- 4. SỐ ĐIỆN THOẠI -->
    <label
      class="apply-modal-field"
      :class="{ 'has-error': fieldErrors.phone }"
    >
      <span class="field-label">Phone Number <span class="is-required">*</span></span>
      <div class="field-input-wrap has-trailing-icon">
        <input
          v-model="form.phone"
          type="tel"
          placeholder="Enter contact phone number (e.g. +84...)"
          :disabled="isPhoneDisabled"
          @blur="validateFieldOnBlur('phone')"
          @input="clearFieldError('phone')"
        />
        <svg class="field-trailing-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
        </svg>
      </div>
      <p v-if="fieldErrors.phone" class="apply-modal-field-error" role="alert">
        {{ fieldErrors.phone }}
      </p>
      <div class="apply-chat-apps-row">
        <span class="chat-apps-hint">Available on:</span>
        <label class="chat-app-pill" :class="{ 'is-active': form.chatApps.includes('WhatsApp') }">
          <input
            type="checkbox"
            value="WhatsApp"
            :checked="form.chatApps.includes('WhatsApp')"
            @change="toggleChatApp('WhatsApp')"
          />
          <span>WhatsApp</span>
        </label>
        <label class="chat-app-pill" :class="{ 'is-active': form.chatApps.includes('Zalo') }">
          <input
            type="checkbox"
            value="Zalo"
            :checked="form.chatApps.includes('Zalo')"
            @change="toggleChatApp('Zalo')"
          />
          <span>Zalo</span>
        </label>
        <label class="chat-app-pill" :class="{ 'is-active': form.chatApps.includes('None') }">
          <input
            type="checkbox"
            value="None"
            :checked="form.chatApps.includes('None')"
            @change="toggleChatApp('None')"
          />
          <span>None</span>
        </label>
      </div>
    </label>

    <!-- 4.5 CURRENT LOCATION -->
    <div class="apply-modal-field">
      <span class="field-label">Current Location</span>
      <div class="apply-location-toggle">
        <label class="loc-pill" :class="{ 'is-active': form.locationType === 'inside' }">
          <input
            v-model="form.locationType"
            type="radio"
            value="inside"
            @change="form.locationDetail = ''"
          />
          <span>Inside Vietnam</span>
        </label>
        <label class="loc-pill" :class="{ 'is-active': form.locationType === 'outside' }">
          <input
            v-model="form.locationType"
            type="radio"
            value="outside"
            @change="form.locationDetail = ''"
          />
          <span>Outside Vietnam</span>
        </label>
      </div>
      <div class="mt-2">
        <v-select
          v-if="form.locationType === 'inside'"
          v-model="form.locationDetail"
          :options="vietnamCityOptions"
          searchable
          taggable
          class="apply-vselect"
          placeholder="Select or type city / province in Vietnam"
        />
        <v-select
          v-else
          v-model="form.locationDetail"
          :options="countryList"
          searchable
          taggable
          class="apply-vselect"
          placeholder="Select or type your current country"
        />
      </div>
    </div>

    <!-- 5. NOTE / BRIEF INTRODUCTION -->
    <label class="apply-modal-field apply-modal-field-textarea">
      <span class="field-label">Note / Brief Introduction (Optional)</span>
      <div class="field-textarea-wrap">
        <textarea
          v-model="form.coverLetter"
          rows="3"
          maxlength="1000"
          placeholder="Add a brief note or introduction about your teaching background, certifications, and availability..."
        />
        <div class="apply-textarea-counter">{{ coverLetterCount }} / 1000</div>
      </div>
    </label>

    <!-- 6. TERMS AGREEMENT CHECKBOX (Matching VLDL) -->
    <label class="apply-vldl-terms-row">
      <input v-model="termsAgreed" type="checkbox" class="apply-vldl-checkbox" />
      <span class="terms-text">
        I agree to the
        <a href="/policy#dieu-khoan-dieu-kien" target="_blank" rel="noopener noreferrer" class="terms-link" @click.stop>Terms of Service</a>
        and
        <a href="/policy#chinh-sach-quyen-rieng-tu" target="_blank" rel="noopener noreferrer" class="terms-link" @click.stop>Privacy Policy</a>
        of GetTeachingJobs upon submitting this application.
      </span>
    </label>

    <!-- 7. ACTIONS (Orange Submit Button) -->
    <div class="apply-modal-actions">
      <p v-if="errorMessage" class="apply-modal-field-error text-center mb-3" role="alert">
        {{ errorMessage }}
      </p>

      <button
        type="submit"
        class="apply-vldl-submit-btn"
        :disabled="!isValid || !termsAgreed || loading"
        @click="submit"
      >
        <span v-if="!loading">Submit Application</span>
        <span v-else>Submitting application...</span>
      </button>
    </div>
  </form>
</template>

<script setup lang="ts">
import { NATIONALITY_OPTIONS } from '@/data/nationalities'
import {
  handleAuthFullNameInput,
  validateAuthEmail,
  validateAuthFullName,
  validateAuthPhone,
} from '~/utils/auth-field-validation'

const countryList = NATIONALITY_OPTIONS

const vietnamCityOptions = [
  'Hanoi',
  'Ho Chi Minh City',
  'Da Nang',
  'Hai Phong',
  'Can Tho',
  'Nha Trang',
  'Vung Tau',
  'Binh Duong',
  'Dong Nai',
  'Hue',
  'Da Lat',
  'Quang Ninh (Ha Long)',
  'Bac Ninh',
  'Other City / Province',
]

interface Props {
  userInfo?: {
    fullName: string
    email: string
    phone?: string
    cvUrl?: string | null
    coverLetterText?: string | null
    coverLetterUrl?: string | null
  } | null
  loading?: boolean
  errorMessage?: string | null
}

interface Emits {
  (e: 'submit', data: {
    fullName: string
    phone: string
    email: string
    cvFile: File | null
    cvUrl?: string | null
    coverLetter: string
    coverLetterFile: File | null
    coverLetterUrl?: string | null
  }): void
  (e: 'cancel'): void
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
})
const emit = defineEmits<Emits>()
const cvInput = ref<HTMLInputElement | null>(null)
const cvError = ref('')
const termsAgreed = ref(true)

const fieldErrors = reactive({
  fullName: '',
  email: '',
  phone: '',
})

const form = reactive({
  fullName: '',
  email: '',
  phone: '',
  chatApps: ['WhatsApp'] as string[],
  locationType: 'inside' as 'inside' | 'outside',
  locationDetail: '',
  cvFile: null as File | null,
  cvUrl: null as string | null,
  coverLetter: '',
  coverLetterUrl: null as string | null,
})

function toggleChatApp(app: 'WhatsApp' | 'Zalo' | 'None') {
  if (app === 'None') {
    form.chatApps = form.chatApps.includes('None') ? [] : ['None']
    return
  }
  const next = form.chatApps.filter(a => a !== 'None')
  const idx = next.indexOf(app)
  if (idx >= 0) {
    next.splice(idx, 1)
  } else {
    next.push(app)
  }
  form.chatApps = next
}

const isFullNameDisabled = computed(() => {
  const value = props.userInfo?.fullName?.trim() || ''
  return !!value && validateAuthFullName(value) === ''
})

const isEmailDisabled = computed(() => {
  const value = props.userInfo?.email?.trim() || ''
  return !!value && validateAuthEmail(value) === ''
})

const isPhoneDisabled = computed(() => {
  const value = props.userInfo?.phone?.trim() || ''
  return !!value && validateAuthPhone(value) === ''
})

const hasCvFile = computed(() => !!(form.cvFile || form.cvUrl))

const cvFileName = computed(() => {
  if (form.cvFile) return form.cvFile.name
  if (form.cvUrl) {
    try {
      const parts = form.cvUrl.split('/')
      return decodeURIComponent(parts[parts.length - 1] || 'CV.pdf')
    } catch {
      return 'CV.pdf'
    }
  }
  return ''
})

const coverLetterCount = computed(() => form.coverLetter.length)

watch(
  () => props.userInfo,
  (info) => {
    clearFieldErrors()
    if (!info) return
    form.fullName = info.fullName || ''
    form.email = info.email || ''
    form.phone = info.phone || ''
    form.cvUrl = info.cvUrl || null
    form.coverLetter = info.coverLetterText || ''
    form.coverLetterUrl = info.coverLetterUrl || null
  },
  { immediate: true },
)

const hasFormatErrors = () => {
  const fullNameError = isFullNameDisabled.value
    ? ''
    : validateAuthFullName(form.fullName)
  const emailError = isEmailDisabled.value
    ? ''
    : validateAuthEmail(form.email)
  const phoneError = isPhoneDisabled.value
    ? ''
    : validateAuthPhone(form.phone)

  return !!(fullNameError || emailError || phoneError)
}

const isValid = computed(() => {
  return (
    form.fullName.trim() !== '' &&
    form.email.trim() !== '' &&
    form.phone.trim() !== '' &&
    (!!form.cvFile || !!form.cvUrl) &&
    !fieldErrors.fullName &&
    !fieldErrors.email &&
    !fieldErrors.phone &&
    !hasFormatErrors()
  )
})

function clearFieldErrors() {
  fieldErrors.fullName = ''
  fieldErrors.email = ''
  fieldErrors.phone = ''
}

function clearFieldError(field: keyof typeof fieldErrors) {
  fieldErrors[field] = ''
}

function validateFieldOnBlur(field: keyof typeof fieldErrors) {
  if (field === 'fullName') {
    if (isFullNameDisabled.value) {
      fieldErrors.fullName = ''
      return
    }
    fieldErrors.fullName = validateAuthFullName(form.fullName)
    return
  }

  if (field === 'email') {
    if (isEmailDisabled.value) {
      fieldErrors.email = ''
      return
    }
    fieldErrors.email = validateAuthEmail(form.email)
    return
  }

  if (isPhoneDisabled.value) {
    fieldErrors.phone = ''
    return
  }
  fieldErrors.phone = validateAuthPhone(form.phone)
}

function validateAllFields() {
  validateFieldOnBlur('fullName')
  validateFieldOnBlur('email')
  validateFieldOnBlur('phone')
}

function onFullNameInput(event: Event) {
  if (isFullNameDisabled.value) return

  handleAuthFullNameInput(
    event,
    (value) => {
      form.fullName = value
    },
    () => {
      fieldErrors.fullName = ''
    },
  )
}

function onCvSelected(e: Event) {
  const input = e.target as HTMLInputElement
  const file = input.files?.[0]

  cvError.value = ''
  if (!file) return

  const maxSize = 3 * 1024 * 1024
  const allowedTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ]

  if (file.size > maxSize) {
    cvError.value = 'File size must be 3MB or less'
    input.value = ''
    return
  }

  if (!allowedTypes.includes(file.type)) {
    cvError.value = 'Only PDF, DOC, and DOCX formats are supported'
    input.value = ''
    return
  }

  form.cvFile = file
  form.cvUrl = null
}

function submit() {
  validateAllFields()
  if (!isValid.value || !termsAgreed.value || props.loading) return

  const metaLines: string[] = []
  if (form.chatApps.length > 0) {
    metaLines.push(`Contact Apps: ${form.chatApps.join(', ')}`)
  }
  const locScope = form.locationType === 'inside' ? 'Inside Vietnam' : 'Outside Vietnam'
  metaLines.push(
    `Current Location: ${locScope}${form.locationDetail ? ` - ${form.locationDetail}` : ''}`,
  )
  const combinedCoverLetter = [metaLines.join(' | '), form.coverLetter.trim()]
    .filter(Boolean)
    .join('\n\n')

  emit('submit', {
    fullName: form.fullName,
    phone: form.phone,
    email: form.email,
    cvFile: form.cvFile,
    cvUrl: form.cvUrl,
    coverLetter: combinedCoverLetter,
    coverLetterFile: null,
    coverLetterUrl: form.coverLetterUrl,
  })
}
</script>

<style scoped lang="scss">
.apply-chat-apps-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 6px;

  .chat-apps-hint {
    font-size: 12px;
    font-weight: 500;
    color: #94a3b8;
    margin-right: 2px;
  }

  .chat-app-pill {
    position: relative;
    display: inline-flex;
    align-items: center;
    padding: 3px 10px;
    border-radius: 6px;
    border: 1px solid #e2e8f0;
    background: #f8fafc;
    font-size: 12px;
    font-weight: 500;
    color: #64748b;
    cursor: pointer;
    user-select: none;
    transition: all 0.15s ease;

    input {
      position: absolute;
      opacity: 0;
      width: 0;
      height: 0;
      pointer-events: none;
    }

    &:hover {
      border-color: #cbd5e1;
      color: #334155;
    }

    &.is-active {
      border-color: #bfdbfe;
      background: #eff6ff;
      color: #1d4ed8;
      font-weight: 600;
    }
  }
}

.apply-location-toggle {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3px;
  padding: 3px;
  background: #f1f5f9;
  border-radius: 9px;

  .loc-pill {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 6px 10px;
    border-radius: 7px;
    border: none;
    background: transparent;
    font-size: 12.5px;
    font-weight: 500;
    color: #64748b;
    cursor: pointer;
    user-select: none;
    transition: all 0.15s ease;

    input {
      position: absolute;
      opacity: 0;
      width: 0;
      height: 0;
      pointer-events: none;
    }

    &:hover {
      color: #334155;
    }

    &.is-active {
      background: #ffffff;
      color: #0f274a;
      font-weight: 600;
      box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
    }
  }
}

:deep(.apply-vselect) {
  .vs__dropdown-toggle {
    min-height: 42px;
    padding: 4px 10px;
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    background: #ffffff;
    font-size: 13.5px;
    transition: border-color 0.15s ease, box-shadow 0.15s ease;
  }

  &.vs--open .vs__dropdown-toggle {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
  }

  .vs__search,
  .vs__selected {
    font-size: 13.5px;
    color: #0f172a;
    margin: 0;
    padding: 0 2px;
  }

  .vs__search::placeholder {
    color: #94a3b8;
  }

  .vs__dropdown-menu {
    border: 1px solid #e2e8f0;
    border-radius: 10px;
    box-shadow: 0 10px 24px -6px rgba(15, 23, 42, 0.12);
    font-size: 13px;
    margin-top: 4px;
  }
}
</style>
