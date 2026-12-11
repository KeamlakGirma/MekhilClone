import { useState } from 'react'
import { useStore } from '../../context/StoreContext.jsx'

export default function AdminCoupons() {
  const { store, addCoupon, updateCoupon, deleteCoupon } = useStore()
  const [form, setForm] = useState({ code: '', amount: 0, percent: false, active: true })
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }))

  const submit = (e) => {
    e.preventDefault()
    if (!form.code.trim()) return
    addCoupon(form)
    setForm({ code: '', amount: 0, percent: false, active: true })
  }

  return (
    <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold text-navy mb-6">Coupons</h1>

      <form onSubmit={submit} className="bg-white border rounded-lg p-4 mb-8 space-y-3">
        <div className="grid grid-cols-4 gap-3">
          <input value={form.code} onChange={(e) => set('code', e.target.value)} placeholder="Code (e.g. mekhil10)" className="border rounded px-3 py-2 text-sm col-span-2" />
          <input type="number" value={form.amount} onChange={(e) => set('amount', Number(e.target.value))} placeholder="Amount" className="border rounded px-3 py-2 text-sm" />
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={form.percent} onChange={(e) => set('percent', e.target.checked)} />
            Percent (%)
          </label>
        </div>
        <button type="submit" className="btn-navy text-sm">Create coupon</button>
      </form>

      <div className="space-y-2">
        {store.coupons.map((c) => (
          <div key={c.id} className="bg-white border rounded-lg p-3 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-navy font-mono">{c.code}</div>
              <div className="text-xs text-gray-500">{c.percent ? `${c.amount}% off` : `Br${c.amount} off`} · {c.active ? 'active' : 'inactive'}</div>
            </div>
            <div className="flex gap-2 text-xs">
              <button onClick={() => updateCoupon(c.id, { active: !c.active })} className="px-3 py-1 border rounded">
                {c.active ? 'Disable' : 'Enable'}
              </button>
              <button onClick={() => deleteCoupon(c.id)} className="px-3 py-1 border border-red-400 text-red-600 rounded">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}