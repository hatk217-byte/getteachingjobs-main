<template>
  <div v-if="job" class="job-vldl-page">
    <div class="job-vldl-container">
      <!-- Breadcrumb -->
      <nav class="job-vldl-breadcrumb" aria-label="Breadcrumb">
        <ol>
          <li>
            <NuxtLink to="/">Home</NuxtLink>
            <span class="sep">/</span>
          </li>
          <li>
            <NuxtLink to="/jobs/search">Teaching Jobs</NuxtLink>
            <span class="sep">/</span>
          </li>
          <li class="active" :title="job.title">
            <span>{{ job.title }}</span>
          </li>
        </ol>
      </nav>

      <!-- Top Hero Header Card -->
      <section class="job-vldl-hero-card">
        <div class="job-vldl-hero-left">
          <div
            class="job-vldl-company-logo"
            :class="{ 'has-image': !!job.companyLogo }"
          >
            <img
              v-if="job.companyLogo"
              :src="job.companyLogo"
              :alt="`${job.companyName} logo`"
              loading="lazy"
            />
            <span v-else>{{ companyLogoLetters }}</span>
          </div>

          <div class="job-vldl-hero-info">
            <div class="job-vldl-company-row">
              <NuxtLink
                v-if="job.companyId"
                :to="`/companies/${job.companyId}`"
                class="job-vldl-company-name"
              >
                {{ job.companyName }}
              </NuxtLink>
              <span v-else class="job-vldl-company-name">{{ job.companyName }}</span>

              <span class="job-vldl-badge-verified">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                </svg>
                Verified School
              </span>

              <span
                v-if="preview"
                class="job-vldl-badge-preview"
              >
                Preview Mode
              </span>
              <span
                v-else-if="showReviewStatus"
                class="job-vldl-badge-review"
              >
                Pending Review
              </span>
            </div>

            <h1 class="job-vldl-job-title">{{ job.title }}</h1>

            <div class="job-vldl-quick-meta">
              <div class="quick-meta-item is-salary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <rect x="2" y="6" width="20" height="12" rx="2" />
                  <circle cx="12" cy="12" r="2" />
                  <path d="M6 12h.01M18 12h.01" />
                </svg>
                <span>{{ salaryText }}</span>
              </div>

              <div class="quick-meta-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                  <line x1="16" y1="2" x2="16" y2="6" />
                  <line x1="8" y1="2" x2="8" y2="6" />
                  <line x1="3" y1="10" x2="21" y2="10" />
                </svg>
                <span>Open until {{ deadlineText }}</span>
              </div>

              <div class="quick-meta-item">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
                <span>{{ fullLocationText || 'All Vietnam' }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="job-vldl-hero-right">
          <button
            type="button"
            class="job-vldl-share-icon-btn"
            :class="{ 'is-copied': isCopied }"
            :title="isCopied ? 'Link copied!' : 'Share this job'"
            :aria-label="isCopied ? 'Link copied!' : 'Share this job'"
            @click="copyShareLink"
          >
            <svg v-if="!isCopied" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="18" cy="5" r="3" />
              <circle cx="6" cy="12" r="3" />
              <circle cx="18" cy="19" r="3" />
              <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
              <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
            </svg>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </button>

          <template v-if="preview">
            <span class="job-vldl-preview-tag">Preview</span>
          </template>
          <template v-else-if="effectiveShowApplyActions">
            <button
              v-if="!hasApplied"
              type="button"
              class="job-vldl-apply-btn"
              @click="emit('apply', job)"
            >
              Apply Now
            </button>
            <button
              v-else
              type="button"
              class="job-vldl-apply-btn is-applied"
              disabled
            >
              ✓ Applied
            </button>
          </template>
        </div>
      </section>

      <!-- 2-Column Main Content Layout -->
      <div class="job-vldl-grid">
        <!-- LEFT COLUMN: Overview Card + Job Details Card -->
        <main class="job-vldl-col-main">
          <!-- Card 1: Job Overview -->
          <section class="job-vldl-card job-vldl-overview-card">
            <h2 class="job-vldl-card-title">Job Overview</h2>

            <div class="overview-compact-grid">
              <div
                v-for="item in compactOverviewFields"
                :key="item.label"
                class="overview-grid-item"
              >
                <span class="overview-grid-label">{{ item.label }}</span>
                <span class="overview-grid-value" :class="{ 'is-highlight': item.highlight }">
                  {{ item.value }}
                </span>
              </div>
            </div>

            <div v-if="wideOverviewFields.length" class="overview-wide-list">
              <div
                v-for="item in wideOverviewFields"
                :key="item.label"
                class="overview-wide-item"
              >
                <span class="overview-grid-label">{{ item.label }}</span>
                <span class="overview-grid-value">{{ item.value }}</span>
              </div>
            </div>
          </section>

          <!-- Card 2: Detailed Job Description -->
          <section class="job-vldl-card job-vldl-detail-card">
            <h2 class="job-vldl-card-title">Detailed Job Description</h2>

            <!-- Chi tiết 1: Job Description -->
            <div class="job-vldl-section-block">
              <h3 class="job-vldl-section-subtitle">Responsibilities &amp; Duties</h3>
              <div
                v-if="hasDetailDescription"
                class="job-detail-description rich-text-output"
                v-html="job.detailDescription"
              />
              <p v-else class="text-gray-500 italic">{{ $t('common.nanValue') }}</p>
            </div>

            <!-- Chi tiết 2: Teacher Requirements -->
            <div v-if="requirementsList.length" class="job-vldl-section-block">
              <h3 class="job-vldl-section-subtitle">Qualifications &amp; Requirements</h3>
              <ul class="job-vldl-bullet-list">
                <li v-for="req in requirementsList" :key="req">
                  <span class="bullet-dot" />
                  <span>{{ req }}</span>
                </li>
              </ul>
            </div>

            <!-- Chi tiết 3: Benefits -->
            <div v-if="processedBenefits.length" class="job-vldl-section-block">
              <h3 class="job-vldl-section-subtitle">Benefits &amp; Compensation</h3>
              <ul class="job-vldl-bullet-list">
                <li v-for="b in processedBenefits" :key="b">
                  <span class="bullet-dot" />
                  <span>{{ b }}</span>
                </li>
              </ul>
            </div>

            <!-- Chi tiết 4: Specific Campus Address -->
            <div v-if="hasJobAddress" class="job-vldl-section-block">
              <h3 class="job-vldl-section-subtitle">Campus &amp; Work Location</h3>
              <div
                class="job-detail-address rich-text-output"
                v-html="job.jobAddress || job.address"
              />
            </div>

            <!-- Bottom Inline Apply Callout -->
            <div v-if="effectiveShowApplyActions && !preview" class="job-vldl-bottom-cta">
              <div class="bottom-cta-text">
                <strong>Interested in this teaching position?</strong>
                <span>Submit your application now to connect directly with the employer's hiring team.</span>
              </div>
              <button
                v-if="!hasApplied"
                type="button"
                class="job-vldl-apply-btn"
                @click="emit('apply', job)"
              >
                Apply Now
              </button>
              <button
                v-else
                type="button"
                class="job-vldl-apply-btn is-applied"
                disabled
              >
                ✓ Applied
              </button>
            </div>
          </section>
        </main>

        <!-- RIGHT COLUMN: Sidebar -->
        <aside class="job-vldl-col-sidebar">
          <!-- Sidebar Card 1: About Employer -->
          <section class="job-vldl-card job-vldl-sidebar-card">
            <h3 class="sidebar-card-title">About the School</h3>

            <div class="sidebar-company-header">
              <div
                class="sidebar-company-logo"
                :class="{ 'has-image': !!job.companyLogo }"
              >
                <img
                  v-if="job.companyLogo"
                  :src="job.companyLogo"
                  :alt="job.companyName"
                  loading="lazy"
                />
                <span v-else>{{ companyLogoLetters }}</span>
              </div>
              <div class="sidebar-company-meta">
                <NuxtLink
                  v-if="job.companyId"
                  :to="`/companies/${job.companyId}`"
                  class="sidebar-company-title sidebar-company-title-link"
                >
                  {{ job.companyName }}
                </NuxtLink>
                <h4 v-else class="sidebar-company-title">{{ job.companyName }}</h4>
                <span class="job-vldl-badge-verified">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
                  </svg>
                  Verified School
                </span>
              </div>
            </div>

            <p class="sidebar-company-desc !mb-0">
              {{ companyIntroText }}
            </p>
          </section>

          <!-- Sidebar Card 2: Notice for Applicants -->
          <section class="job-vldl-card job-vldl-notice-card">
            <div class="notice-card-header">
              <span class="notice-icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
              </span>
              <h4 class="notice-card-title">Notice for Applicants</h4>
            </div>
            <ul class="notice-card-list">
              <li>Never pay any application, processing, or visa deposit fees upfront to recruiters.</li>
              <li>Carefully verify school credentials, campus address, and contract terms prior to signing.</li>
            </ul>
          </section>

          <!-- Sidebar Card 4: Sticky Teacher Support Promo -->
          <section class="job-vldl-card job-vldl-support-sticky">
            <span class="support-sticky-pill">TEACHER SUPPORT</span>
            <h4 class="support-sticky-title">Need help getting legally ready for this job?</h4>
            <ul class="support-sticky-list">
              <li>3-month Work Visa (DN1) &amp; E-visa</li>
              <li>Apostille &amp; Consular Legalization</li>
              <li>Work Permit &amp; TRC (1-2 years)</li>
            </ul>
            <NuxtLink to="/teacher-support#assessment-form" class="support-sticky-btn">
              <span>Request Free Consultation &rarr;</span>
            </NuxtLink>
          </section>
        </aside>
      </div>

      <!-- Minimal Text List: More Teaching Opportunities -->
      <section v-if="moreJobsMinimalList.length" class="minimal-more-jobs">
        <div class="minimal-more-header">
          <h2 class="minimal-more-title">More Teaching Opportunities</h2>
          <NuxtLink to="/jobs/search" class="minimal-more-all">
            <span>Browse all teaching jobs &rarr;</span>
          </NuxtLink>
        </div>

        <div class="minimal-more-list">
          <NuxtLink
            v-for="item in moreJobsMinimalList"
            :key="item.id"
            :to="`/jobs/${item.id}`"
            class="minimal-job-row"
          >
            <div class="minimal-job-main">
              <span class="minimal-job-title">{{ item.title }}</span>
              <span class="minimal-job-sep">-</span>
              <span class="minimal-job-company">{{ item.companyName }}</span>
            </div>
            <div class="minimal-job-meta">
              <span v-if="item.location" class="minimal-job-loc">{{ item.location }}</span>
              <span v-if="item.salary" class="minimal-job-salary">{{ item.salary }}</span>
              <span class="minimal-job-arrow" aria-hidden="true">&rarr;</span>
            </div>
          </NuxtLink>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { JobModel } from '~/models/job'
import { hasRichTextContent } from '~/utils/rich-text'
import { formatDate } from '~/utils/helper'
import { formatSalaryRange } from '~/utils/formatSalary'

const props = withDefaults(
  defineProps<{
    job: JobModel
    preview?: boolean
    previewStatusLabel?: string
    showSimilarJobs?: boolean
    showApplyActions?: boolean
    hasApplied?: boolean
    similarJobs?: JobModel[]
    companyOtherJobs?: any[]
  }>(),
  {
    preview: false,
    previewStatusLabel: '',
    showSimilarJobs: false,
    showApplyActions: true,
    hasApplied: false,
    similarJobs: () => [],
    companyOtherJobs: () => [],
  },
)

const emit = defineEmits<{
  apply: [job: JobModel]
  viewSimilar: [job: JobModel]
}>()

const { ensureLoaded, hasAppliedToJob, canApplyToJobs } = useAppliedJobs()
const { locationEnumLabel, employmentTypesEnumLabel } = useJobFilters()

const effectiveShowApplyActions = computed(
  () => props.showApplyActions && canApplyToJobs.value,
)

onMounted(() => {
  if (effectiveShowApplyActions.value && !props.preview) {
    ensureLoaded()
  }
})

const jobRef = computed(() => props.job)

const hasDetailDescription = computed(() =>
  hasRichTextContent(props.job.detailDescription),
)
const hasJobAddress = computed(() =>
  hasRichTextContent(props.job.jobAddress || props.job.address),
)

const {
  companyLogoLetters,
  showReviewStatus,
  processedBenefits,
  requirementsList,
  salaryText,
  salaryTypeText,
  fullLocationText,
  postedText,
  deadlineText,
  categoryText,
  employmentTypeText,
  gradeText,
  qualificationText,
  experienceText,
  genderText,
  benefitsPreview,
  getFullLocationTextFor,
  timeAgoFor,
} = useJobDetailView(jobRef)

const isEmptyOverviewVal = (val: unknown): boolean => {
  if (val === null || val === undefined) return true
  const s = String(val).trim()
  return !s || s.toLowerCase() === 'n/a' || s === '-' || s === '—'
}

const combinedSalaryText = computed(() => {
  const sal = String(salaryText.value || '').trim()
  const freq = String(salaryTypeText.value || '').trim()
  if (isEmptyOverviewVal(sal)) return ''
  if (
    !isEmptyOverviewVal(freq) &&
    !sal.toLowerCase().includes('negotiable') &&
    !sal.toLowerCase().includes(freq.toLowerCase())
  ) {
    return `${sal} (${freq})`
  }
  return sal
})

const compactOverviewFields = computed(() => {
  const items = [
    { label: 'Subject', value: categoryText.value },
    { label: 'Employment Type', value: employmentTypeText.value },
    { label: 'Experience', value: experienceText.value },
    { label: 'Grade / Level', value: gradeText.value },
    { label: 'Gender Preference', value: genderText.value },
    { label: 'Date Posted', value: postedText.value },
  ]
  return items.filter((item) => !isEmptyOverviewVal(item.value))
})

const splitOverviewTags = (val: unknown): string[] => {
  if (isEmptyOverviewVal(val)) return []
  return String(val)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
}

const wideOverviewFields = computed(() => {
  const items = [
    {
      label: 'Required Degree',
      value: qualificationText.value,
      tags: splitOverviewTags(qualificationText.value),
    },
    {
      label: 'Benefits',
      value: benefitsPreview.value,
      tags: splitOverviewTags(benefitsPreview.value),
    },
  ]
  return items.filter((item) => !isEmptyOverviewVal(item.value))
})

const companyIntroText = computed(() => {
  if (props.job.note?.trim()) return props.job.note.trim()
  return `${props.job.companyName || 'Employer'} is a reputable educational institution recruiting via GetTeachingJobs.vn.`
})

const moreJobsMinimalList = computed(() => {
  const seen = new Set<string | number>([props.job.id])
  const result: Array<{ id: string | number; title: string; companyName: string; location: string; salary: string }> = []

  for (const oj of (props.companyOtherJobs || []).slice(0, 2)) {
    if (!oj?.id || seen.has(oj.id)) continue
    seen.add(oj.id)
    result.push({
      id: oj.id,
      title: oj.title || '',
      companyName: props.job.companyName || '',
      location: getOtherJobLocation(oj),
      salary: getOtherJobSalary(oj),
    })
  }

  if (props.showSimilarJobs) {
    for (const sj of props.similarJobs || []) {
      if (result.length >= 6) break
      if (!sj?.id || seen.has(sj.id)) continue
      seen.add(sj.id)
      const loc = getFullLocationTextFor(sj)
      result.push({
        id: sj.id,
        title: sj.title || '',
        companyName: sj.companyName || '',
        location: loc ? loc.split(',')[0] : '',
        salary: formatSalaryRange(sj),
      })
    }
  }

  return result
})

const getOtherJobLocation = (oj: any) => {
  if (!oj.location) return ''
  const loc = String(oj.location).split(',')[0]?.trim()
  if (!loc || loc === '0') return 'All Vietnam'
  return (
    (locationEnumLabel as Record<string, string>)?.[loc] ??
    (locationEnumLabel as Record<number, string>)?.[Number(loc)] ??
    loc
  )
}

const getOtherJobType = (oj: any) => {
  if (!oj.typeOfEmployment) return 'Full-time'
  const raw = String(oj.typeOfEmployment)
  const labels = raw
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean)
    .map((k) => {
      return (
        (employmentTypesEnumLabel as Record<string, string>)?.[k] ??
        (employmentTypesEnumLabel as Record<number, string>)?.[Number(k)] ??
        k
      )
    })
  return labels.length > 0 ? labels.join(' / ') : raw
}

const getOtherJobSalary = (oj: any) => {
  return formatSalaryRange(oj)
}

const formatOtherJobDate = (d?: Date | string) => {
  if (!d) return ''
  return formatDate(new Date(d))
}

const isCopied = ref(false)
const copyShareLink = async () => {
  try {
    if (typeof window !== 'undefined') {
      await navigator.clipboard.writeText(window.location.href)
      isCopied.value = true
      useNotify({ message: 'Job link copied to clipboard!', type: 'success' })
      setTimeout(() => {
        isCopied.value = false
      }, 3000)
    }
  } catch {
    // ignore
  }
}
</script>

<style scoped lang="scss">
.job-vldl-hero-card {
  background: linear-gradient(135deg, #0f274a 0%, #173665 58%, #1d4ed8 100%) !important;
  border: 1px solid rgba(255, 255, 255, 0.12) !important;
  box-shadow: 0 14px 32px -12px rgba(15, 39, 74, 0.42) !important;

  :deep(.job-vldl-company-logo) {
    background: #ffffff !important;
    border-color: rgba(255, 255, 255, 0.25) !important;
  }

  :deep(.job-vldl-company-name) {
    color: rgba(255, 255, 255, 0.88) !important;

    &:hover {
      color: #ffffff !important;
    }
  }

  :deep(.job-vldl-badge-verified) {
    background: rgba(255, 255, 255, 0.14) !important;
    border-color: rgba(255, 255, 255, 0.22) !important;
    color: #e0f2fe !important;
  }

  :deep(.job-vldl-job-title) {
    color: #ffffff !important;
  }

  :deep(.quick-meta-item) {
    color: rgba(255, 255, 255, 0.82) !important;

    svg {
      color: rgba(255, 255, 255, 0.72) !important;
    }

    &.is-salary {
      color: #fde047 !important;

      svg {
        color: #fde047 !important;
      }
    }
  }

  :deep(.job-vldl-share-icon-btn) {
    background: rgba(255, 255, 255, 0.12) !important;
    border-color: rgba(255, 255, 255, 0.22) !important;
    color: #ffffff !important;

    &:hover {
      background: rgba(255, 255, 255, 0.22) !important;
      border-color: rgba(255, 255, 255, 0.35) !important;
    }

    &.is-copied {
      background: rgba(34, 197, 94, 0.22) !important;
      border-color: #4ade80 !important;
      color: #4ade80 !important;
    }
  }
}

.minimal-more-jobs {
  margin-top: 36px;
  padding-top: 28px;
  border-top: 1px solid #e2e8f0;
}

.minimal-more-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 14px;
}

.minimal-more-title {
  font-size: 18px;
  font-weight: 700;
  color: #0f274a;
  margin: 0;
}

.minimal-more-all {
  font-size: 13.5px;
  font-weight: 600;
  color: #2563eb;
  text-decoration: none;
  white-space: nowrap;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

.minimal-more-list {
  display: flex;
  flex-direction: column;
}

.minimal-job-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 13px 8px;
  border-bottom: 1px solid #e2e8f0;
  text-decoration: none;
  transition: background 0.15s ease;

  &:first-child {
    border-top: 1px solid #e2e8f0;
  }

  &:hover {
    background: rgba(37, 99, 235, 0.03);

    .minimal-job-title {
      color: #2563eb;
    }

    .minimal-job-arrow {
      transform: translateX(3px);
      color: #2563eb;
    }
  }

  @media (max-width: 640px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }
}

.minimal-job-main {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 6px;
  min-width: 0;
}

.minimal-job-title {
  font-size: 14.5px;
  font-weight: 600;
  color: #0f172a;
  transition: color 0.15s ease;
}

.minimal-job-sep {
  color: #cbd5e1;
}

.minimal-job-company {
  font-size: 13.5px;
  color: #64748b;
}

.minimal-job-meta {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-shrink: 0;
  font-size: 13px;
}

.minimal-job-loc {
  color: #64748b;
}

.minimal-job-salary {
  font-weight: 600;
  color: #1d4ed8;
}

.minimal-job-arrow {
  color: #94a3b8;
  transition: transform 0.15s ease, color 0.15s ease;
}

.sidebar-company-title-link {
  display: inline-block;
  text-decoration: none;
  cursor: pointer;
  transition: color 0.15s ease;

  &:hover {
    color: #2563eb !important;
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

.overview-compact-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px 24px;

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

.overview-grid-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f5f9;
}

.overview-grid-label {
  font-size: 12px;
  font-weight: 500;
  color: #64748b;
  line-height: 1.3;
}

.overview-grid-value {
  font-size: 14px;
  font-weight: 500;
  color: #0f172a;
  line-height: 1.5;

  &.is-highlight {
    color: #1d4ed8;
    font-weight: 600;
  }
}

.overview-tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}

.overview-tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 6px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
  color: #334155;
  font-size: 12.5px;
  font-weight: 400;
  line-height: 1.45;
}

.overview-wide-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 14px;
}

.overview-wide-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f1f5f9;

  &:last-child {
    padding-bottom: 0;
    border-bottom: none;
  }
}

.job-vldl-support-sticky {
  position: sticky;
  top: 112px;
  background: linear-gradient(145deg, #0f274a 0%, #1d4ed8 65%, #2563eb 100%) !important;
  border: 1px solid rgba(255, 255, 255, 0.14) !important;
  box-shadow: 0 14px 30px -10px rgba(15, 39, 74, 0.45);
}

.support-sticky-pill {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: #fde047;
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 3px 9px;
  border-radius: 999px;
  margin-bottom: 10px;
}

.support-sticky-title {
  font-size: 15.5px;
  font-weight: 800;
  color: #ffffff;
  line-height: 1.35;
  margin: 0 0 10px;
}

.support-sticky-list {
  list-style: none;
  padding: 0;
  margin: 0 0 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;

  li {
    position: relative;
    padding-left: 14px;
    font-size: 13px;
    font-weight: 500;
    color: rgba(255, 255, 255, 0.92);
    line-height: 1.45;

    &::before {
      content: "•";
      position: absolute;
      left: 0;
      color: #4ade80;
      font-weight: 800;
    }
  }
}

.support-sticky-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 11px 14px;
  border-radius: 10px;
  background: #ffffff;
  color: #0f274a;
  font-size: 13.5px;
  font-weight: 800;
  text-decoration: none;
  box-shadow: 0 4px 12px rgba(15, 39, 74, 0.22);
  transition: background 0.15s ease, transform 0.15s ease;

  &:hover {
    background: #fde047;
    color: #0f274a;
    transform: translateY(-1px);
  }
}
</style>
