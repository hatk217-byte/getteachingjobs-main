<template>
  <form class="apply-modal-form" @submit.prevent="submit">
    <!-- 1. RESUME / CV (Label above + clean compact upload bar) -->
    <div class="apply-modal-field">
      <span class="field-label">Resume / CV <span class="is-required">*</span></span>
      <div class="compact-cv-box" :class="{ 'has-file': hasCvFile }">
        <div class="compact-cv-left">
          <template v-if="hasCvFile">
            <strong class="compact-cv-name">{{ cvFileName }}</strong>
            <span class="compact-cv-status">✓ {{ form.cvFile ? 'Selected' : 'Uploaded' }}</span>
          </template>
          <span v-else class="compact-cv-hint">PDF, DOC, DOCX, max 3 MB</span>
        </div>

        <label class="compact-cv-btn" :class="{ 'is-change': hasCvFile }">
          <input
            ref="cvInput"
            type="file"
            accept=".doc,.docx,.pdf"
            hidden
            @change="onCvSelected"
          />
          <span>{{ hasCvFile ? 'Change' : 'Upload CV' }}</span>
        </label>
      </div>
      <p v-if="cvError" class="apply-modal-field-error" role="alert">{{ cvError }}</p>
    </div>

    <!-- 2 & 3. FULL NAME + EMAIL (2-column compact row) -->
    <div class="apply-two-col-row">
      <label
        class="apply-modal-field"
        :class="{ 'has-error': fieldErrors.fullName }"
      >
        <span class="field-label">Full Name <span class="is-required">*</span></span>
        <div class="field-input-wrap">
          <input
            v-model="form.fullName"
            type="text"
            placeholder="e.g. John Doe"
            :disabled="isFullNameDisabled"
            @input="onFullNameInput"
            @blur="validateFieldOnBlur('fullName')"
          />
        </div>
        <p v-if="fieldErrors.fullName" class="apply-modal-field-error" role="alert">
          {{ fieldErrors.fullName }}
        </p>
      </label>

      <label
        class="apply-modal-field"
        :class="{ 'has-error': fieldErrors.email }"
      >
        <span class="field-label">Email <span class="is-required">*</span></span>
        <div class="field-input-wrap">
          <input
            v-model="form.email"
            type="email"
            placeholder="e.g. teacher@example.com"
            :disabled="isEmailDisabled"
            @blur="validateFieldOnBlur('email')"
            @input="clearFieldError('email')"
          />
        </div>
        <p v-if="fieldErrors.email" class="apply-modal-field-error" role="alert">
          {{ fieldErrors.email }}
        </p>
      </label>
    </div>

    <!-- 4. SỐ ĐIỆN THOẠI -->
    <label
      class="apply-modal-field"
      :class="{ 'has-error': fieldErrors.phone }"
    >
      <span class="field-label">Phone Number <span class="is-required">*</span></span>
      <div class="field-input-wrap">
        <input
          v-model="form.phone"
          type="tel"
          placeholder="e.g. +84 912 345 678"
          :disabled="isPhoneDisabled"
          @blur="validateFieldOnBlur('phone')"
          @input="clearFieldError('phone')"
        />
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
          placeholder="e.g. Ho Chi Minh City"
        />
        <v-select
          v-else
          v-model="form.locationDetail"
          :options="countryList"
          searchable
          taggable
          class="apply-vselect"
          placeholder="e.g. United Kingdom"
        />
      </div>
    </div>

    <!-- 5. NOTE / BRIEF INTRODUCTION -->
    <label class="apply-modal-field apply-modal-field-textarea">
      <span class="field-label">Note / Brief Introduction</span>
      <div class="field-textarea-wrap">
        <textarea
          v-model="form.coverLetter"
          rows="2"
          maxlength="1000"
          placeholder="e.g. 3 years ESL experience, available next month"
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
.apply-modal-form {
  gap: 14px !important;
  padding: 18px 24px 24px !important;

  :deep(.field-input-wrap input) {
    height: 40px !important;
    padding: 0 12px !important;
    line-height: 40px !important;
    font-size: 13.5px !important;
    border-radius: 10px !important;
  }

  :deep(.field-textarea-wrap textarea) {
    padding: 10px 12px !important;
    font-size: 13.5px !important;
    border-radius: 10px !important;
  }
}

.compact-cv-box {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px dashed #cbd5e1;
  background: #f8fafc;
  transition: border-color 0.15s ease, background 0.15s ease;

  &.has-file {
    border-style: solid;
    border-color: #bfdbfe;
    background: #eff6ff;
  }
}

.compact-cv-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: 13px;
}

.compact-cv-hint {
  color: #64748b;
  font-size: 12.5px;
}

.compact-cv-name {
  color: #0f274a;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.compact-cv-status {
  color: #16a34a;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.compact-cv-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 14px;
  border-radius: 8px;
  background: #2563eb;
  color: #ffffff;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.15s ease;

  &:hover {
    background: #1d4ed8;
  }

  &.is-change {
    background: #ffffff;
    color: #1d4ed8;
    border: 1px solid #bfdbfe;

    &:hover {
      background: #dbeafe;
    }
  }
}

.apply-two-col-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;

  @media (max-width: 520px) {
    grid-template-columns: 1fr;
  }
}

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
