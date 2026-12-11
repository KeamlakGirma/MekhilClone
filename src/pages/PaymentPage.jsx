import { useState } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import courses from '../data/courses.json'
import { useStore } from '../context/StoreContext.jsx'
export default function PaymentPage() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const productId = params.get('product_id')
  const course = store.courses.find((c) => c.id === productId) || store.courses[0]
  const { validateCoupon, store } = useStore()

  const [coupon, setCoupon] = useState('')
  const [applied, setApplied] = useState(0)
  const [processing, setProcessing] = useState(false)

  const fmt = (n) => new Intl.NumberFormat('en-US').format(n)
  const subtotal = course.priceOriginal || course.price
  const discount = (course.priceOriginal || course.price) - course.price + applied
  const total = Math.max(0, subtotal - discount)

  // const redeem = () => {
  //   if (coupon.trim().toLowerCase() === 'mekhil10') setApplied(400)
  //   else setApplied(0)
  // }

  const redeem = () => {
  const res = validateCoupon(coupon, subtotal)
  setApplied(res.ok ? res.amount : 0)
  if (!res.ok) setCouponError('Invalid or inactive coupon')
}
  const pay = () => {
    setProcessing(true)
    setTimeout(() => {
      navigate(`/path-player?course=${course.id}`)
    }, 900)
  }

  return (
    <div className="max-w-[1000px] mx-auto px-6 py-12 grid md:grid-cols-[1.2fr_1fr] gap-10">
      {/* Left: payment method */}
      <div>
        <h2 className="text-navy text-lg font-semibold mb-4">Payment Method</h2>

        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <label className="block text-sm text-navy mb-2">Have a coupon?</label>
          <div className="flex gap-2">
            <input
              value={coupon}
              onChange={(e) => setCoupon(e.target.value)}
              placeholder="Coupon code"
              className="flex-1 rounded-md bg-white border border-gray-200 px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-cyan"
            />
            <button onClick={redeem} className="btn-navy">Redeem</button>
          </div>
          {applied > 0 && (
            <p className="text-xs text-green-600 mt-2">Coupon applied — Br{fmt(applied)} off</p>
          )}
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <div className="flex justify-between text-sm py-1">
            <span>Sub total</span>
            <span>{course.currency}{fmt(subtotal)}</span>
          </div>
          <div className="flex justify-between text-sm py-1 text-green-600">
            <span>Discounts</span>
            <span>−{course.currency}{fmt(discount)}</span>
          </div>
          <div className="border-t border-gray-200 mt-2 pt-2 flex justify-between font-semibold text-navy">
            <span>Total</span>
            <span>{course.currency}{fmt(total)}</span>
          </div>
        </div>

        <div className="flex gap-3 mt-6">
          <button
            onClick={() => navigate(-1)}
            className="flex-1 rounded-full border border-navy text-navy py-2.5 font-medium hover:bg-navy/5"
          >
            Back
          </button>
          <button
            onClick={pay}
            disabled={processing}
            className="flex-1 btn-primary disabled:opacity-60"
          >
            {processing ? 'Processing…' : 'Pay Now'}
          </button>
        </div>
      </div>

      {/* Right: order details */}
      <aside className="bg-navy text-white rounded-lg p-6 h-fit">
        <h3 className="font-semibold mb-4">Order Details</h3>
        <div className="bg-white text-navy rounded-md overflow-hidden">
          <img src={course.thumbnail} alt="" className="w-full h-40 object-cover" />
          <div className="p-4">
            <div className="text-[10px] bg-cyan text-white inline-block px-2 py-0.5 rounded mb-2">
              {course.access}
            </div>
            <h4 className="text-sm font-semibold leading-snug mb-1">{course.title}</h4>
            <p className="text-[11px] text-gray-500 line-clamp-3">{course.subtitle}</p>
            <div className="mt-3 text-right">
              {course.priceOriginal && (
                <span className="line-through text-gray-400 text-xs mr-2">
                  {course.currency}{fmt(course.priceOriginal)}
                </span>
              )}
              <span className="font-bold">{course.currency}{fmt(course.price)}</span>
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}