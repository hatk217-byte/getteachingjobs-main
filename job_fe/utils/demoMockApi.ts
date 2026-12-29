import {
  DEMO_ADMIN_STATS,
  DEMO_ADMIN_USER,
  DEMO_APPLICATIONS,
  DEMO_BLOGS,
  DEMO_COMPANIES,
  DEMO_JOBS,
  DEMO_USERS,
} from '~/data/demo-mock-data'

function clone<T>(data: T): T {
  return JSON.parse(JSON.stringify(data))
}

function normalizePath(url: string): string {
  return String(url || '')
    .replace(/^https?:\/\/[^/]+/, '')
    .replace(/^\/+/, '')
    .split('?')[0]
}

export async function handleDemoMockRequest(
  method: string,
  url: string,
  options?: any,
): Promise<any> {
  const path = normalizePath(url)
  const query = { ...(options?.query || {}), ...(options?.params || {}) }
  const upper = method.toUpperCase()

  // Auth
  if (path === 'auth/me') return clone(DEMO_ADMIN_USER)
  if (path === 'auth/login') {
    return { access_token: 'demo-token', user: clone(DEMO_ADMIN_USER) }
  }

  // Public admin contact
  if (path === 'users/public/admin-contact') {
    return { email: 'support@getteachingjobs.vn', phoneNumber: '+84 946 682 798' }
  }

  // Admin stats & applications
  if (path === 'admin/stats') return clone(DEMO_ADMIN_STATS)
  if (path === 'admin/applications') return clone(DEMO_APPLICATIONS)
  if (path.startsWith('admin/applications/') && upper === 'DELETE') {
    return { success: true }
  }

  // Jobs
  if (path === 'jobs' && upper === 'GET') {
    return clone(DEMO_JOBS.filter(j => j.status === 'APPROVED'))
  }
  if (path === 'jobs/admin') {
    let list = clone(DEMO_JOBS)
    if (query.status) {
      list = list.filter((j: any) => j.status === query.status)
    }
    if (query.keyword) {
      const q = String(query.keyword).toLowerCase()
      list = list.filter((j: any) => j.title.toLowerCase().includes(q))
    }
    return list
  }
  if (path === 'jobs/search') {
    let list = clone(DEMO_JOBS.filter(j => j.status === 'APPROVED'))
    if (query.keyword) {
      const q = String(query.keyword).toLowerCase()
      list = list.filter(
        (j: any) =>
          j.title.toLowerCase().includes(q) ||
          (j.companyName || '').toLowerCase().includes(q),
      )
    }
    if (query.location) {
      const loc = String(query.location)
      list = list.filter((j: any) => String(j.location).split(',').includes(loc))
    }
    if (query.category) {
      const cat = String(query.category)
      list = list.filter((j: any) => String(j.category).split(',').includes(cat))
    }
    return list
  }
  if (path === 'jobs/categories') {
    return [
      { category: '1', count: 3 },
      { category: '2', count: 1 },
      { category: '4', count: 1 },
    ]
  }
  if (path === 'jobs/locations') {
    return [
      { location: '1', count: 3 },
      { location: '2', count: 1 },
      { location: '3', count: 1 },
    ]
  }
  if (path.startsWith('jobs/applications/') && path.endsWith('/status') && upper === 'PATCH') {
    const id = Number(path.split('/')[2])
    const app = DEMO_APPLICATIONS.find(a => a.id === id)
    if (app && options?.body?.status) {
      app.status = options.body.status
    }
    return { success: true, data: app ? clone(app) : null }
  }
  if (path === 'jobs/applications' && upper === 'POST') {
    return { success: true, message: 'Application submitted (Demo Mode)' }
  }
  if (/^jobs\/\d+$/.test(path) && upper === 'GET') {
    const id = Number(path.split('/')[1])
    const found = DEMO_JOBS.find(j => j.id === id) || DEMO_JOBS[0]
    return clone(found)
  }

  // Companies
  if (path === 'companies' && upper === 'GET') {
    return clone(DEMO_COMPANIES.filter(c => !c.isWaiting))
  }
  if (path === 'companies/admin') {
    return clone(DEMO_COMPANIES)
  }
  if (path === 'companies/search') {
    let list = clone(DEMO_COMPANIES.filter(c => !c.isWaiting))
    if (query.keyword) {
      const q = String(query.keyword).toLowerCase()
      list = list.filter((c: any) => c.name.toLowerCase().includes(q))
    }
    return list
  }
  if (path === 'companies/applications') {
    return clone(DEMO_APPLICATIONS)
  }
  if (/^companies\/\d+$/.test(path) && upper === 'GET') {
    const id = Number(path.split('/')[1])
    const found = DEMO_COMPANIES.find(c => c.id === id) || DEMO_COMPANIES[0]
    return {
      ...clone(found),
      jobs: clone(DEMO_JOBS.filter(j => j.companyId === found.id && j.status === 'APPROVED')),
    }
  }

  // Users
  if (path === 'users' || path === 'users/admin/all') {
    return clone(DEMO_USERS)
  }
  if (path === 'users/profile') {
    return clone(DEMO_ADMIN_USER)
  }

  // Blogs
  if (path === 'blogs' && upper === 'GET') {
    return clone(DEMO_BLOGS)
  }
  if (/^blogs\/\d+$/.test(path) && upper === 'GET') {
    const id = Number(path.split('/')[1])
    return clone(DEMO_BLOGS.find(b => b.id === id) || DEMO_BLOGS[0])
  }

  // Contact messages
  if (path === 'contact/messages' && upper === 'POST') {
    return { success: true, message: 'Inquiry received (Demo Mode)' }
  }

  // Fallback for any other demo write/read
  if (upper === 'GET') return []
  return { success: true, message: 'Saved (Demo Mode)' }
}
