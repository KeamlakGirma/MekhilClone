import { seedCourses } from './seedCourses.js'
import seedInstructors from './instructors.json'
import businessSeed from './businessDirectory.json' 
// Simple localStorage-backed store so admin + public share data.
const KEYS = {
  users: 'mekhil_users',
  enrollments: 'mekhil_enrollments',
  payments: 'mekhil_payments',
  coupons: 'mekhil_coupons',
  bundles: 'mekhil_bundles',
  tags: 'mekhil_tags',
  instructors: 'mekhil_instructors',
  courses: 'mekhil_courses', 
  businesses: 'mekhil_businesses', // New key for business directory
}

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

function write(key, value) {
  localStorage.setItem(key, JSON.stringify(value))
  window.dispatchEvent(new Event('mekhil-store-change'))
}

// ---- USERS ----
export function getUsers() {
  return read(KEYS.users, [])
}

export function createUser(user) {
  const users = getUsers()
  const newUser = {
    id: 'u_' + Date.now(),
    name: user.name || `${user.firstName} ${user.lastName}`,
    email: user.email,
    firstName: user.firstName || '',
    lastName: user.lastName || '',
    country: user.country || '',
    phone: user.phone || '',
    role: user.role || 'user',
    createdAt: user.createdAt || new Date().toISOString(),
    tags: user.tags || [],
  }
  users.push(newUser)
  write(KEYS.users, users)
  return newUser
}

export function updateUser(id, patch) {
  const users = getUsers().map(u => u.id === id ? { ...u, ...patch } : u)
  write(KEYS.users, users)
}

export function deleteUser(id) {
  write(KEYS.users, getUsers().filter(u => u.id !== id))
}

// ---- ENROLLMENTS ----
export function getEnrollments() {
  return read(KEYS.enrollments, [])
}

export function createEnrollment({ userId, userEmail, userName, courseId, courseTitle }) {
  const enr = getEnrollments()
  const newEnr = {
    id: 'e_' + Date.now(),
    userId,
    userEmail,
    userName,
    courseId,
    courseTitle,
    enrolledAt: new Date().toISOString(),
    progress: 0,
    status: 'active',
    certificateIssued: false,
  }
  enr.push(newEnr)
  write(KEYS.enrollments, enr)
  return newEnr
}

export function updateEnrollment(id, patch) {
  const enr = getEnrollments().map(e => e.id === id ? { ...e, ...patch } : e)
  write(KEYS.enrollments, enr)
}

export function deleteEnrollment(id) {
  write(KEYS.enrollments, getEnrollments().filter(e => e.id !== id))
}

// ---- PAYMENTS ----
export function getPayments() {
  return read(KEYS.payments, [])
}

export function createPayment({ userId, userEmail, userName, itemId, itemTitle, itemType, amount, discount, couponCode }) {
  const payments = getPayments()
  const newP = {
    id: 'p_' + Date.now(),
    transactionId: 'TXN-' + Math.random().toString(36).slice(2, 10).toUpperCase(),
    userId, userEmail, userName,
    itemId, itemTitle, itemType, // 'course' | 'bundle'
    amount,
    discount: discount || 0,
    net: amount - (discount || 0),
    couponCode: couponCode || null,
    status: 'paid',
    createdAt: new Date().toISOString(),
  }
  payments.push(newP)
  write(KEYS.payments, payments)
  return newP
}

export function updatePayment(id, patch) {
  const payments = getPayments().map(p => p.id === id ? { ...p, ...patch } : p)
  write(KEYS.payments, payments)
}

// ---- COUPONS ----
export function getCoupons() {
  return read(KEYS.coupons, [])
}

export function createCoupon(coupon) {
  const coupons = getCoupons()
  const newC = {
    id: 'c_' + Date.now(),
    code: coupon.code.toUpperCase(),
    discountType: coupon.discountType || 'percent', // 'percent' | 'flat'
    amount: Number(coupon.amount) || 0,
    appliesTo: coupon.appliesTo || 'all', // 'all' | courseId
    usageLimit: Number(coupon.usageLimit) || 0,
    perUserLimit: Number(coupon.perUserLimit) || 1,
    usageCount: 0,
    expiresAt: coupon.expiresAt || null,
    active: coupon.active !== false,
    createdAt: new Date().toISOString(),
  }
  coupons.push(newC)
  write(KEYS.coupons, coupons)
  return newC
}

export function updateCoupon(id, patch) {
  const coupons = getCoupons().map(c => c.id === id ? { ...c, ...patch } : c)
  write(KEYS.coupons, coupons)
}

export function deleteCoupon(id) {
  write(KEYS.coupons, getCoupons().filter(c => c.id !== id))
}

// ---- BUNDLES ----
export function getBundles() {
  return read(KEYS.bundles, [])
}

export function createBundle(bundle) {
  const bundles = getBundles()
  const newB = {
    id: 'b_' + Date.now(),
    name: bundle.name,
    description: bundle.description || '',
    courseIds: bundle.courseIds || [],
    price: Number(bundle.price) || 0,
    originalPrice: Number(bundle.originalPrice) || 0,
    active: bundle.active !== false,
    createdAt: new Date().toISOString(),
  }
  bundles.push(newB)
  write(KEYS.bundles, bundles)
  return newB
}

export function updateBundle(id, patch) {
  const bundles = getBundles().map(b => b.id === id ? { ...b, ...patch } : b)
  write(KEYS.bundles, bundles)
}

export function deleteBundle(id) {
  write(KEYS.bundles, getBundles().filter(b => b.id !== id))
}

// ---- HELPERS ----
export function formatCurrency(n, currency = 'Br') {
  return `${currency}${new Intl.NumberFormat('en-US').format(n || 0)}`
}

export function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDateTime(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function exportCSV(filename, rows, columns) {
  const header = columns.map(c => c.label).join(',')
  const body = rows.map(r =>
    columns.map(c => {
      const v = typeof c.value === 'function' ? c.value(r) : r[c.key]
      const s = String(v ?? '').replace(/"/g, '""')
      return `"${s}"`
    }).join(',')
  ).join('\n')
  const csv = `${header}\n${body}`
  downloadBlob(filename, 'text/csv', csv)
}

export function exportPDF(filename, title, rows, columns) {
  // Minimal PDF generation via HTML print. Opens print dialog in a new window.
  const html = `
    <html><head><title>${title}</title>
    <style>
      body { font-family: system-ui, sans-serif; padding: 24px; color: #1B3A6B; }
      h1 { font-size: 20px; margin-bottom: 16px; }
      table { width: 100%; border-collapse: collapse; font-size: 12px; }
      th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; }
      th { background: #f3f4f6; }
    </style></head><body>
    <h1>${title}</h1>
    <table><thead><tr>${columns.map(c => `<th>${c.label}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => `<tr>${columns.map(c => {
      const v = typeof c.value === 'function' ? c.value(r) : r[c.key]
      return `<td>${v ?? ''}</td>`
    }).join('')}</tr>`).join('')}</tbody></table>
    </body></html>
  `
  const w = window.open('', '_blank')
  w.document.write(html)
  w.document.close()
  setTimeout(() => w.print(), 250)
}

function downloadBlob(filename, type, content) {
  const blob = new Blob([content], { type })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
//////////////////

export function getTags() {
  return read(KEYS.tags, [
    { id: 'masterclass', name: 'Masterclass Access', description: 'Allows access to premium masterclass courses.', color: 'bg-navy' },
    { id: 'premium', name: 'Premium Member', description: 'Grants access to premium bundles and features.', color: 'bg-cyan' },
    { id: 'beta', name: 'Beta Tester', description: 'Can see experimental features.', color: 'bg-emerald-600' },
  ])
}

export function createTag(tag) {
  const tags = getTags()
  const newTag = {
    id: tag.id || 't_' + Date.now(),
    name: tag.name,
    description: tag.description || '',
    color: tag.color || 'bg-gray-500',
  }
  tags.push(newTag)
  write(KEYS.tags, tags)
  return newTag
}

export function deleteTag(id) {
  write(KEYS.tags, getTags().filter(t => t.id !== id))
  // Optional: Remove tag from all users
  const users = getUsers().map(u => ({
    ...u,
    tags: (u.tags || []).filter(t => t !== id)
  }))
  write(KEYS.users, users)
}
// ─── Business Directory ───────────────────────────────────────────────

export function getBusinesses() {
  return read(KEYS.businesses, [])
}

export function getBusinessCategories() {
  const list = getBusinesses()
  return Array.from(new Set(list.map(b => b.category).filter(Boolean)))
}

export function createBusiness(biz) {
  const list = getBusinesses()
  const newBiz = {
    id: 'b_' + Date.now(),
    category: biz.category || '',
    name: biz.name,
    telephone: biz.telephone || '',
    website: biz.website || '',
    email: biz.email || '',
    service: biz.service || '',
    contact: biz.contact || '',
    location: biz.location || '',
    logo: biz.logo || '',
    createdAt: new Date().toISOString(),
  }
  list.push(newBiz)
  write(KEYS.businesses, list)
  return newBiz
}

export function updateBusiness(id, patch) {
  const list = getBusinesses()
  const idx = list.findIndex(b => b.id === id)
  if (idx === -1) return null
  list[idx] = { ...list[idx], ...patch, id }
  write(KEYS.businesses, list)
  return list[idx]
}

export function deleteBusiness(id) {
  const list = getBusinesses()
  const next = list.filter(b => b.id !== id)
  write(KEYS.businesses, next)
  return next
}
// ============================================================
// INSTRUCTORS
// ============================================================

export function getInstructors() {
  return read(KEYS.instructors, [])
}

export function getInstructorById(id) {
  return getInstructors().find(i => i.id === id) || null
}

export function createInstructor(payload) {
  const instructors = getInstructors()
  const newInstructor = {
    id: payload.id || 'inst_' + Date.now(),
    name: payload.name || '',
    specialty: payload.specialty || '',
    email: payload.email || '',
    bio: payload.bio || '',
    photo: payload.photo || null,
    createdAt: new Date().toISOString(),
  }
  instructors.push(newInstructor)
  write(KEYS.instructors, instructors)
  return newInstructor
}

export function updateInstructor(id, patch) {
  const instructors = getInstructors().map(i => i.id === id ? { ...i, ...patch } : i)
  write(KEYS.instructors, instructors)
}

export function deleteInstructor(id) {
  write(KEYS.instructors, getInstructors().filter(i => i.id !== id))
}

// ─── Jobs ─────────────────────────────────────────────────────────────
export function getJobs() {
  return read(KEYS.jobs, [])
}

export function createJob(job) {
  const jobs = getJobs()
  const newJob = {
    id: job.id || 'j_' + Date.now(),
    title: job.title,
    location: job.location || '',
    type: job.type || 'Full-time',
    description: job.description || '',
    active: job.active !== false,
    postedAt: job.postedAt || new Date().toISOString().slice(0, 10),
  }
  jobs.unshift(newJob)          // newest first
  write(KEYS.jobs, jobs)
  return newJob
}

export function updateJob(id, patch) {
  const jobs = getJobs()
  const idx = jobs.findIndex((j) => j.id === id)
  if (idx === -1) return null
  const updated = { ...jobs[idx], ...patch, id }
  jobs[idx] = updated
  write(KEYS.jobs, jobs)
  return updated
}

export function deleteJob(id) {
  const jobs = getJobs()
  const next = jobs.filter((j) => j.id !== id)
  write(KEYS.jobs, next)
  return next
}

// ============================================================
// COURSES
// ============================================================

export function getCourses() {
  return read(KEYS.courses, [])
}

export function getCourseById(id) {
  return getCourses().find(c => c.id === id) || null
}

export function getCourseBySlug(slug) {
  return getCourses().find(c => c.slug === slug) || null
}

export function createCourse(payload) {
  const courses = getCourses()
  const now = new Date().toISOString()
  const id = payload.id || 'course_' + Date.now()
  const baseSlug = payload.slug || slugify(payload.title || 'untitled')
  const slug = ensureUniqueSlug(baseSlug, courses)

  const newCourse = {
    id,
    slug,
    title: payload.title || 'Untitled course',
    subtitle: payload.subtitle || '',
    description: payload.description || null,
    language: payload.language || 'English',
    category: payload.category || '',
    accessMode: payload.accessMode || 'draft',
    price: Number(payload.price) || 0,
    priceOriginal: Number(payload.priceOriginal) || 0,
    currency: payload.currency || 'Br',
    requiredTags: payload.requiredTags || [],
    thumbnail: payload.thumbnail || null,
    heroImage: payload.heroImage || null,
    badge: payload.badge || 'Access for 1 year',
    ribbon: payload.ribbon || 'Special offer',
    popular: !!payload.popular,
    free: !!payload.free,
    newest: true,
    instructorId: payload.instructorId || null,
    isMasterclass: !!payload.isMasterclass,
    sections: payload.sections || [],
    createdAt: now,
    updatedAt: now,
  }
  courses.push(newCourse)
  write(KEYS.courses, courses)
  return newCourse
}

export function updateCourse(id, patch) {
  const courses = getCourses().map(c => c.id === id
    ? { ...c, ...patch, updatedAt: new Date().toISOString() }
    : c)
  write(KEYS.courses, courses)
}

export function deleteCourse(id) {
  write(KEYS.courses, getCourses().filter(c => c.id !== id))
}

// ---- Sections ----

export function addSection(courseId, section) {
  const courses = getCourses()
  const course = courses.find(c => c.id === courseId)
  if (!course) return null
  const newSection = {
    id: 'sec_' + Date.now(),
    title: section.title || 'Untitled section',
    lessons: [],
  }
  course.sections = course.sections || []
  course.sections.push(newSection)
  write(KEYS.courses, courses)
  return newSection
}

export function updateSection(courseId, sectionId, patch) {
  const courses = getCourses()
  const course = courses.find(c => c.id === courseId)
  if (!course) return
  course.sections = (course.sections || []).map(s => s.id === sectionId ? { ...s, ...patch } : s)
  write(KEYS.courses, courses)
}

export function deleteSection(courseId, sectionId) {
  const courses = getCourses()
  const course = courses.find(c => c.id === courseId)
  if (!course) return
  course.sections = (course.sections || []).filter(s => s.id !== sectionId)
  write(KEYS.courses, courses)
}

export function reorderSections(courseId, from, to) {
  const courses = getCourses()
  const course = courses.find(c => c.id === courseId)
  if (!course || !course.sections) return
  const arr = [...course.sections]
  if (from < 0 || to < 0 || from >= arr.length || to >= arr.length) return
  const [moved] = arr.splice(from, 1)
  arr.splice(to, 0, moved)
  course.sections = arr
  write(KEYS.courses, courses)
}

// ---- Lessons ----

export function addLesson(courseId, sectionId, lesson) {
  const courses = getCourses()
  const course = courses.find(c => c.id === courseId)
  if (!course) return null
  const section = (course.sections || []).find(s => s.id === sectionId)
  if (!section) return null
  const newLesson = {
    id: 'lsn_' + Date.now(),
    title: lesson.title || 'Untitled lesson',
    type: lesson.type || 'video',
    duration: lesson.duration || '',
    videoUrl: lesson.videoUrl || '',
    thumbnail: lesson.thumbnail || null,
    description: lesson.description || '',
    isFreePreview: !!lesson.isFreePreview,
  }
  section.lessons = section.lessons || []
  section.lessons.push(newLesson)
  write(KEYS.courses, courses)
  return newLesson
}

export function updateLesson(courseId, sectionId, lessonId, patch) {
  const courses = getCourses()
  const course = courses.find(c => c.id === courseId)
  if (!course) return
  const section = (course.sections || []).find(s => s.id === sectionId)
  if (!section) return
  section.lessons = (section.lessons || []).map(l => l.id === lessonId ? { ...l, ...patch } : l)
  write(KEYS.courses, courses)
}

export function deleteLesson(courseId, sectionId, lessonId) {
  const courses = getCourses()
  const course = courses.find(c => c.id === courseId)
  if (!course) return
  const section = (course.sections || []).find(s => s.id === sectionId)
  if (!section) return
  section.lessons = (section.lessons || []).filter(l => l.id !== lessonId)
  write(KEYS.courses, courses)
}

export function reorderLessons(courseId, sectionId, from, to) {
  const courses = getCourses()
  const course = courses.find(c => c.id === courseId)
  if (!course) return
  const section = (course.sections || []).find(s => s.id === sectionId)
  if (!section) return
  const arr = [...(section.lessons || [])]
  if (from < 0 || to < 0 || from >= arr.length || to >= arr.length) return
  const [moved] = arr.splice(from, 1)
  arr.splice(to, 0, moved)
  section.lessons = arr
  write(KEYS.courses, courses)
}

// ============================================================
// PROGRESS TRACKING
// ============================================================

export function getCourseLessonIds(courseId) {
  const course = getCourseById(courseId)
  if (!course) return []
  return (course.sections || []).flatMap(s => (s.lessons || []).map(l => l.id))
}

export function markLessonComplete(enrollmentId, lessonId) {
  const enrollments = getEnrollments()
  const enr = enrollments.find(e => e.id === enrollmentId)
  if (!enr) return
  const completed = enr.completedLessons || []
  if (!completed.includes(lessonId)) {
    completed.push(lessonId)
    enr.completedLessons = completed
    const total = getCourseLessonIds(enr.courseId).length
    enr.progress = total > 0 ? Math.round((completed.length / total) * 100) : 0
    enr.status = enr.progress >= 100 ? 'completed' : 'active'
    write(KEYS.enrollments, enrollments)
  }
}

export function markLessonIncomplete(enrollmentId, lessonId) {
  const enrollments = getEnrollments()
  const enr = enrollments.find(e => e.id === enrollmentId)
  if (!enr) return
  enr.completedLessons = (enr.completedLessons || []).filter(id => id !== lessonId)
  const total = getCourseLessonIds(enr.courseId).length
  enr.progress = total > 0 ? Math.round((enr.completedLessons.length / total) * 100) : 0
  enr.status = enr.progress >= 100 ? 'completed' : 'active'
  write(KEYS.enrollments, enrollments)
}

// ============================================================
// HELPERS
// ============================================================

function slugify(str) {
  return String(str)
    .toLowerCase()
    .trim()
    .replace(/[^\w\u1200-\u137F]+/g, '-') // keep latin + ethiopic
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'untitled'
}

function ensureUniqueSlug(base, existingCourses) {
  let slug = base
  let n = 1
  while (existingCourses.some(c => c.slug === slug)) {
    slug = `${base}-${n++}`
  }
  return slug
}
// ============================================================
// COURSE VISIBILITY HELPERS
// ============================================================

/**
 * Is this course visible on the public catalog for this user?
 * - Draft: never visible
 * - Public / Free / Paid: visible
 * - Closed: visible but not purchasable (past enrollees only)
 * - Private: only visible if user enrolled OR user has required tag
 */
export function isCourseVisible(course, user, enrollments) {
  if (!course) return false
  if (course.accessMode === 'draft') return false
  if (course.accessMode === 'private') {
    const enrolled = enrollments?.some(e => e.courseId === course.id && e.userEmail === user?.email)
    if (enrolled) return true
    if (!course.requiredTags?.length) return false
    if (user?.role === 'admin') return true
    return course.requiredTags.some(t => (user?.tags || []).includes(t))
  }
  return true
}

/** Can this user access the course content (path player)? */
export function canAccessCourse(course, user, enrollments) {
  if (!course) return false
  if (user?.role === 'admin') return true
  if (!user) return false

  const enrolled = enrollments?.some(e => e.courseId === course.id && e.userEmail === user.email)
  if (enrolled) return true

  // Non-enrolled: only allowed if free/public and no required tags block
  if (course.accessMode === 'draft') return false
  if (course.accessMode === 'private') {
    if (!course.requiredTags?.length) return false
    return course.requiredTags.some(t => (user?.tags || []).includes(t))
  }
  if (course.accessMode === 'closed') return false
  if (course.requiredTags?.length) {
    return course.requiredTags.some(t => (user?.tags || []).includes(t))
  }
  return false // public/free/paid → still requires enrollment to view content
}

// ============================================================
// MIGRATION — run once on first load
// ============================================================

let migrated = false
export function ensureMigration() {
  if (migrated) return
  migrated = true

  // Seed instructors if empty
  const existingInstructors = getInstructors()
  if (existingInstructors.length === 0) {
    write(KEYS.instructors, seedInstructors)
  }

  // Seed courses if empty
  const existingCourses = getCourses()
  if (existingCourses.length === 0) {
    write(KEYS.courses, seedCourses)
  }

  // Upgrade enrollments: add completedLessons + recalc progress
  const enrollments = getEnrollments()
  let changed = false
  const upgraded = enrollments.map(e => {
    if (e.completedLessons === undefined) {
      changed = true
      return { ...e, completedLessons: [] }
    }
    return e
  })
  if (changed) write(KEYS.enrollments, upgraded)
}