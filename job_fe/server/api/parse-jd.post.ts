import mammoth from 'mammoth'

interface ParsedJobData {
  title?: string | null
  description?: string | null
  categories?: string[] | null
  employmentType?: string | null
  grades?: string[] | null
  locations?: string[] | null
  nationalityPreference?: string | null
  qualifications?: string[] | null
  certificates?: string[] | null
  experience?: string | null
  benefits?: string[] | null
  workMode?: 'On-site' | 'Hybrid' | 'Online' | null
  vacancies?: number | null
  startDate?: string | null
  contractLength?: string | null
  workingSchedule?: string | null
  currency?: 'VND' | 'USD' | null
  salaryPeriod?: 'month' | 'hour' | 'year' | null
  isNegotiable?: boolean
  salaryMin?: number | null
  salaryMax?: number | null
  salaryRateType?: 'Net' | 'Gross' | null
  address?: string | null
  email?: string | null
  phone?: string | null
}

const EXTRACTION_PROMPT = `You are a recruitment assistant for GetTeachingJobs.vn (a Vietnam teaching job board).
Extract ALL structured job posting details from the provided Job Description (JD) document.
Return ONLY a valid JSON object with these exact keys (use null or [] if not mentioned):
{
  "title": "Concise job title",
  "description": "Clean HTML summary of responsibilities, requirements, and benefits using <p>, <strong>, <ul>, <li> tags only",
  "categories": ["e.g. English Teacher", "IELTS", "ESL", "Math", "Science", "Kindergarten", "Academic Manager"],
  "employmentType": "Full-time" | "Part-time" | "Contract" | "Internship" | null,
  "grades": ["e.g. Kindergarten", "Primary", "Secondary", "High School", "Adults", "University"],
  "locations": ["Vietnam city/province names in English, e.g. Ho Chi Minh City, Hanoi, Da Nang"],
  "nationalityPreference": "Native Only" | "Native Preferred" | "Open to All" | "No Preference" | null,
  "qualifications": ["e.g. Bachelor's Degree", "Master's Degree", "Teaching License"],
  "certificates": ["e.g. TEFL", "TESOL", "CELTA", "IELTS 7.5+", "DELTA", "PGCE"],
  "experience": "e.g. No experience" | "1 year" | "2 years" | "3 years" | "5+ years" | null,
  "benefits": ["e.g. Work Permit", "Health Insurance", "Flight Allowance", "Housing", "Paid Leave", "Bonus", "Visa"],
  "workMode": "On-site" | "Hybrid" | "Online" | null,
  "vacancies": number or null,
  "startDate": "e.g. August 2026 or Immediate" or null,
  "contractLength": "e.g. 1 Year (Renewable)" or null,
  "workingSchedule": "e.g. 20 teaching hours/week, Mon-Fri" or null,
  "currency": "VND" | "USD" | null,
  "salaryPeriod": "month" | "hour" | "year" | null,
  "isNegotiable": boolean (true ONLY if no salary numbers are mentioned),
  "salaryMin": number or null (raw numeric value, e.g. 35000000 for 35 million VND or 1500 for $1500 USD),
  "salaryMax": number or null (raw numeric value),
  "salaryRateType": "Net" | "Gross" | null,
  "address": "Campus or work address" or null,
  "email": "Contact email for applications" or null,
  "phone": "Contact phone number" or null
}`

export default defineEventHandler(async (event) => {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw createError({
      statusCode: 500,
      statusMessage: 'GEMINI_API_KEY is not configured on the server.',
    })
  }

  const contentType = getHeader(event, 'content-type') || ''
  const geminiParts: Array<Record<string, any>> = [{ text: EXTRACTION_PROMPT }]

  if (contentType.includes('application/json')) {
    const body = (await readBody(event)) as { text?: string }
    const rawText = (body?.text || '').trim()
    if (!rawText || rawText.length < 20) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Please paste a job description (at least 20 characters).',
      })
    }
    geminiParts.push({ text: `JOB DESCRIPTION DOCUMENT:\n\n${rawText.slice(0, 30000)}` })
  } else {
    const parts = await readMultipartFormData(event)
    const filePart = parts?.find((p) => p.name === 'file' && p.data)
    if (!filePart || !filePart.data) {
      throw createError({
        statusCode: 400,
        statusMessage: 'Please upload a PDF or DOCX file.',
      })
    }

    const filename = (filePart.filename || '').toLowerCase()
    const mimeType = filePart.type || ''
    const maxBytes = 8 * 1024 * 1024 // 8MB
    if (filePart.data.length > maxBytes) {
      throw createError({
        statusCode: 400,
        statusMessage: 'File size must be under 8 MB.',
      })
    }

    if (filename.endsWith('.pdf') || mimeType === 'application/pdf') {
      geminiParts.push({
        inlineData: {
          mimeType: 'application/pdf',
          data: filePart.data.toString('base64'),
        },
      })
    } else if (
      filename.endsWith('.docx') ||
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      const result = await mammoth.extractRawText({ buffer: filePart.data })
      const rawText = (result.value || '').trim()
      if (!rawText) {
        throw createError({
          statusCode: 400,
          statusMessage: 'Could not read text from this DOCX file.',
        })
      }
      geminiParts.push({ text: `JOB DESCRIPTION DOCUMENT:\n\n${rawText}` })
    } else if (filename.endsWith('.txt') || mimeType.startsWith('text/')) {
      const rawText = filePart.data.toString('utf-8').trim()
      geminiParts.push({ text: `JOB DESCRIPTION DOCUMENT:\n\n${rawText}` })
    } else {
      throw createError({
        statusCode: 400,
        statusMessage: 'Unsupported format. Please upload a .pdf or .docx file.',
      })
    }
  }

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: geminiParts }],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    }),
  })

  if (!response.ok) {
    const errText = await response.text().catch(() => '')
    throw createError({
      statusCode: 502,
      statusMessage: `AI extraction failed (${response.status}): ${errText.slice(0, 200)}`,
    })
  }

  const payload = (await response.json()) as any
  const textOutput = payload?.candidates?.[0]?.content?.parts?.[0]?.text || ''

  try {
    const parsed = JSON.parse(textOutput) as ParsedJobData
    return {
      success: true,
      data: parsed,
    }
  } catch {
    throw createError({
      statusCode: 502,
      statusMessage: 'AI returned an unexpected format. Please try again.',
    })
  }
})
