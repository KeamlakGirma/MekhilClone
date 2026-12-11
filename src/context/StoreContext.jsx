import { createContext, useContext, useEffect, useState } from 'react'
import seedCourses from '../data/courses.json'
import seedBundles from '../data/bundles.json'
import seedCoupons from '../data/coupons.json'
import seedJobs from '../data/jobs.json'
import seedBusiness from '../data/businessDirectory.json'
import seedUsers from '../data/users.json'
import seedComments from '../data/comments.json'

const KEY = 'mekhil_store_v1'
const StoreContext = createContext(null)

const defaults = {
  courses: seedCourses,
  bundles: seedBundles,
  coupons: seedCoupons,
  jobs: seedJobs,
  businessCategories: seedBusiness.categories,
  businesses: seedBusiness.listings,
  users: seedUsers,
  comments: seedComments,
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return JSON.parse(raw) 
  } catch { /* fallthrough */ }
  return defaults
}

export function StoreProvider({ children }) {
  const [store, setStore] = useState(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(store))
  }, [store])

  const update = (patch) => setStore((s) => ({ ...s, ...patch }))
  const reset = () => { localStorage.removeItem(KEY); setStore(defaults) }

  /* ---------- COURSES ---------- */
  const addCourse = (course) =>
    setStore((s) => ({
      ...s,
      courses: [
        {
          ...course,
          id: course.id || `course-${Date.now()}`,
          slug: course.slug || course.id || `course-${Date.now()}`,
        },
        ...s.courses,
      ],
    }))
  const updateCourse = (id, patch) =>
    setStore((s) => ({ ...s, courses: s.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
  const deleteCourse = (id) =>
    setStore((s) => ({
      ...s,
      courses: s.courses.filter((c) => c.id !== id),
      bundles: s.bundles.map((b) => ({ ...b, courseIds: b.courseIds.filter((cid) => cid !== id) })),
      comments: s.comments.filter((c) => c.courseId !== id),
    }))
  const toggleMasterclass = (id) =>
    setStore((s) => ({
      ...s,
      courses: s.courses.map((c) => (c.id === id ? { ...c, masterclass: !c.masterclass } : c)),
    }))

  /* ---------- BUNDLES ---------- */
  const addBundle = (b) =>
    setStore((s) => ({ ...s, bundles: [{ ...b, id: b.id || `bundle-${Date.now()}` }, ...s.bundles] }))
  const updateBundle = (id, patch) =>
    setStore((s) => ({ ...s, bundles: s.bundles.map((b) => (b.id === id ? { ...b, ...patch } : b)) }))
  const deleteBundle = (id) =>
    setStore((s) => ({ ...s, bundles: s.bundles.filter((b) => b.id !== id) }))

  /* ---------- COUPONS ---------- */
  const addCoupon = (c) =>
    setStore((s) => ({ ...s, coupons: [{ ...c, id: c.code }, ...s.coupons] }))
  const updateCoupon = (id, patch) =>
    setStore((s) => ({ ...s, coupons: s.coupons.map((c) => (c.id === id ? { ...c, ...patch } : c)) }))
  const deleteCoupon = (id) =>
    setStore((s) => ({ ...s, coupons: s.coupons.filter((c) => c.id !== id) }))
  const validateCoupon = (code, subtotal) => {
    const c = store.coupons.find((x) => x.active && x.code.toLowerCase() === code.trim().toLowerCase())
    if (!c) return { ok: false, amount: 0 }
    const amount = c.percent ? Math.round((subtotal * c.amount) / 100) : c.amount
    return { ok: true, amount }
  }

  /* ---------- JOBS ---------- */
  const addJob = (j) =>
    setStore((s) => ({
      ...s,
      jobs: [{ ...j, id: `job-${Date.now()}`, postedAt: new Date().toISOString().slice(0, 10) }, ...s.jobs],
    }))
  const updateJob = (id, patch) =>
    setStore((s) => ({ ...s, jobs: s.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)) }))
  const deleteJob = (id) =>
    setStore((s) => ({ ...s, jobs: s.jobs.filter((j) => j.id !== id) }))

  /* ---------- BUSINESSES ---------- */
  const addBusiness = (b) =>
    setStore((s) => ({ ...s, businesses: [{ ...b, id: `biz-${Date.now()}` }, ...s.businesses] }))
  const updateBusiness = (id, patch) =>
    setStore((s) => ({ ...s, businesses: s.businesses.map((b) => (b.id === id ? { ...b, ...patch } : b)) }))
  const deleteBusiness = (id) =>
    setStore((s) => ({ ...s, businesses: s.businesses.filter((b) => b.id !== id) }))

  /* ---------- COMMENTS ---------- */
  const addComment = ({ courseId, userId, text }) =>
    setStore((s) => ({
      ...s,
      comments: [
        { id: `c-${Date.now()}`, courseId, userId, text, createdAt: new Date().toISOString() },
        ...s.comments,
      ],
    }))
  const deleteComment = (id) =>
    setStore((s) => ({ ...s, comments: s.comments.filter((c) => c.id !== id) }))

  /* ---------- USERS / ENROLLMENT ---------- */
  const enrollUser = (userId, courseId) =>
    setStore((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === userId && !u.enrolled.includes(courseId)
          ? { ...u, enrolled: [...u.enrolled, courseId] }
          : u
      ),
    }))
  const batchEnroll = (emails, courseId) =>
    setStore((s) => {
      const existing = new Map(s.users.map((u) => [u.email.toLowerCase(), u]))
      const next = [...s.users]
      emails.forEach((raw, i) => {
        const email = raw.trim().toLowerCase()
        if (!email) return
        const found = existing.get(email)
        if (found) {
          if (!found.enrolled.includes(courseId)) {
            found.enrolled = [...found.enrolled, courseId]
          }
        } else {
          next.push({
            id: `u-batch-${Date.now()}-${i}`,
            name: email.split('@')[0],
            email,
            avatar: `https://i.pravatar.cc/60?u=${encodeURIComponent(email)}`,
            enrolled: [courseId],
          })
        }
      })
      return { ...s, users: next }
    })

  /* ---------- VIDEO LIBRARY ---------- */
  const allVideos = () =>
    store.courses.flatMap((c) =>
      (c.sections || []).flatMap((sec, si) =>
        (sec.lessons || []).map((l, li) => ({
          courseId: c.id,
          courseTitle: c.title,
          section: sec.title,
          sectionIndex: si,
          lessonIndex: li,
          title: l.title,
          duration: l.duration,
          youtubeUrl: l.youtubeUrl || '',
        }))
      )
    )

  const value = {
    store, update, reset,
    addCourse, updateCourse, deleteCourse, toggleMasterclass,
    addBundle, updateBundle, deleteBundle,
    addCoupon, updateCoupon, deleteCoupon, validateCoupon,
    addJob, updateJob, deleteJob,
    addBusiness, updateBusiness, deleteBusiness,
    addComment, deleteComment,
    enrollUser, batchEnroll,
    allVideos,
  }

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export const useStore = () => useContext(StoreContext)   // 👈 this is the missing export