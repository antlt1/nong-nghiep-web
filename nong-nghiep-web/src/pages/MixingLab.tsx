import { useEffect, useState } from 'react'
import { fetchProducts } from '../services/productService'
import type { Product } from '../types'

const usageLabels: Record<string, { icon: string; label: string; color: string }> = {
  la: { icon: '🍃', label: 'Phun qua lá', color: 'bg-green-100 text-green-700' },
  goc: { icon: '🪵', label: 'Tưới dưới gốc', color: 'bg-amber-100 text-amber-700' },
  ca_hai: { icon: '🌿', label: 'Cả hai', color: 'bg-blue-100 text-blue-700' },
}

const usageTag = (target?: string) => usageLabels[target ?? ''] ?? { icon: '', label: '', color: '' }

interface Slot {
  product: Product | null
}

function MixingResult({ a, b }: { a: Product; b: Product }) {
  const aGroup = a.chemical_group ?? ''
  const bGroup = b.chemical_group ?? ''
  const aIncompat = a.incompatible_groups ?? []
  const bIncompat = b.incompatible_groups ?? []

  const conflictAB = aGroup ? aIncompat.includes(bGroup) : false
  const conflictBA = bGroup ? bIncompat.includes(aGroup) : false
  const conflict = conflictAB || conflictBA

  return (
    <div className={`p-4 rounded-xl border-2 ${conflict ? 'border-red-300 bg-red-50' : 'border-green-300 bg-green-50'}`}>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xl">{conflict ? '❌' : '✅'}</span>
        <span className={`font-semibold ${conflict ? 'text-red-700' : 'text-green-700'}`}>
          {conflict ? 'CẢNH BÁO: Không nên phối trộn!' : 'Phối trộn tốt! An toàn khi pha chung.'}
        </span>
      </div>
      <div className="text-sm text-gray-600 space-y-1">
        <p><strong>{a.name}</strong> (gốc <em>{aGroup}</em>)</p>
        <p><strong>{b.name}</strong> (gốc <em>{bGroup}</em>)</p>
        {conflict && (
          <p className="text-red-600 mt-2">
            {conflictAB && conflictBA
              ? `⚠️ Cả 2 sản phẩm đều không tương thích với nhau. Không pha chung bình.`
              : conflictAB
                ? `⚠️ "${a.name}" không tương thích với nhóm "${bGroup}". Không nên pha chung.`
                : `⚠️ "${b.name}" không tương thích với nhóm "${aGroup}". Không nên pha chung.`}
            {` Có thể gây kết tủa, giảm hiệu lực hoặc cháy lá.`}
          </p>
        )}
        {!conflict && (
          <p className="text-green-600 mt-2">✓ Có thể pha chung vào một bình để phun tiết kiệm công.</p>
        )}
      </div>
    </div>
  )
}

export default function MixingLab() {
  const [products, setProducts] = useState<Product[]>([])
  const [slots, setSlots] = useState<Slot[]>([{ product: null }, { product: null }])
  const [showSelector, setShowSelector] = useState<{ slotIndex: number } | null>(null)
  const [search, setSearch] = useState('')

  useEffect(() => {
    fetchProducts().then(setProducts).catch(console.error)
  }, [])

  const selectProduct = (p: Product) => {
    if (!showSelector) return
    setSlots((prev) => {
      const next = [...prev]
      next[showSelector.slotIndex] = { product: p }
      return next
    })
    setShowSelector(null)
    setSearch('')
  }

  const clearSlot = (i: number) => {
    setSlots((prev) => {
      const next = [...prev]
      next[i] = { product: null }
      return next
    })
  }

  const addSlot = () => setSlots([...slots, { product: null }])

  const removeSlot = (i: number) => {
    if (slots.length > 2) setSlots(slots.filter((_, idx) => idx !== i))
  }

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const filled = slots.filter((s) => s.product !== null)
  const canCheck = filled.length >= 2

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">🧪 Phòng Thí Nghiệm</h1>
        <p className="text-sm text-gray-500 mt-1">Kiểm tra khả năng phối trộn giữa các sản phẩm</p>
      </div>

      {/* Slots */}
      <div className="flex flex-wrap gap-4 mb-6">
        {slots.map((slot, i) => (
          <div key={i} className="flex-1 min-w-[200px] bg-white rounded-xl border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-400 uppercase">Sản phẩm {String.fromCharCode(65 + i)}</span>
              {slot.product && (
                <button onClick={() => clearSlot(i)} className="text-xs text-red-500 hover:text-red-700">Xoá</button>
              )}
            </div>
            {slot.product ? (
              <div>
                <p className="font-medium text-gray-800 text-sm">{slot.product.name}</p>
                <p className="text-xs text-gray-400">{slot.product.chemical_group}</p>
                <span className={`inline-block mt-2 px-2 py-0.5 rounded text-xs font-medium ${usageLabels[slot.product.usage_target]?.color}`}>
{usageTag(slot.product.usage_target).icon} {usageTag(slot.product.usage_target).label}
              </span>
              </div>
            ) : (
              <button onClick={() => { setShowSelector({ slotIndex: i }); setSearch('') }}
                className="w-full py-8 border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:border-green-400 hover:text-green-500 text-sm font-medium transition-colors">
                + Chọn sản phẩm
              </button>
            )}
            {slots.length > 2 && (
              <button onClick={() => removeSlot(i)} className="mt-2 text-xs text-red-400 hover:text-red-600">Bỏ slot này</button>
            )}
          </div>
        ))}
        <button onClick={addSlot}
          className="px-4 py-2 border-2 border-dashed border-gray-200 rounded-xl text-gray-400 hover:border-green-400 hover:text-green-500 text-sm font-medium self-start transition-colors">
          + Thêm sản phẩm
        </button>
      </div>

      {/* Result */}
      {canCheck && (
        <div className="space-y-4 mb-6">
          {filled.flatMap((s, i) =>
            filled.slice(i + 1).map((t, j) => (
              <MixingResult key={`${i}-${j}`} a={s.product!} b={t.product!} />
            ))
          )}
        </div>
      )}

      {slots.some((s) => s.product) && !canCheck && (
        <div className="bg-gray-50 rounded-xl border border-gray-200 p-6 text-center text-sm text-gray-400">
          Chọn thêm ít nhất {2 - filled.length} sản phẩm nữa để kiểm tra.
        </div>
      )}

      {/* Product Selector Modal */}
      {showSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="fixed inset-0 bg-black/40" onClick={() => setShowSelector(null)} />
          <div className="relative bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[80vh] flex flex-col">
            <div className="p-4 border-b border-gray-200">
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm sản phẩm..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500" autoFocus />
            </div>
            <div className="flex-1 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="p-6 text-center text-gray-400 text-sm">Không tìm thấy</div>
              ) : (
                filtered.map((p) => (
                  <button key={p.id} onClick={() => selectProduct(p)}
                    className="w-full text-left p-3 rounded-lg hover:bg-gray-50 transition-colors">
                    <p className="font-medium text-gray-800 text-sm">{p.name}</p>
                    <p className="text-xs text-gray-400">{p.chemical_group} · {p.dosage_guide}</p>
                    <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium ${usageTag(p.usage_target).color}`}>
                      {usageTag(p.usage_target).icon} {usageTag(p.usage_target).label}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
