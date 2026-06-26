import { useEffect, useState } from 'react'
import type { Product, Bill } from '../types'
import { fetchProducts } from '../services/productService'
import { formatCurrency } from '../utils/format'

function StatsCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-white p-6 rounded-xl border border-gray-200">
      <p className="text-sm text-gray-500">{label}</p>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
    </div>
  )
}

export default function Dashboard() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const totalStock = products.reduce((s, p) => s + (p.quantity ?? 0), 0)
  const outOfStock = products.filter((p) => p.quantity === null || p.quantity === 0).length
  const lowStock = products.filter((p) => p.quantity !== null && p.quantity <= 20)

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>

      {loading ? (
        <div className="text-center text-gray-400 py-12">Đang tải...</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <StatsCard label="Tổng sản phẩm" value={String(products.length)} color="text-blue-600" />
            <StatsCard label="Tổng tồn kho" value={String(totalStock)} color="text-orange-600" />
            <StatsCard label="Sắp hết hàng" value={String(lowStock.length)} color="text-red-600" />
            <StatsCard label="Hết hàng" value={String(outOfStock)} color="text-gray-600" />
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200">
            <h2 className="text-lg font-semibold text-gray-800 mb-4">Sản phẩm gần hết hàng</h2>
            {lowStock.length === 0 ? (
              <p className="text-gray-400 text-sm">Không có</p>
            ) : (
              <div className="space-y-3">
                {lowStock.slice(0, 5).map((p) => (
                  <div key={p.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-800">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.type} - {p.formulation_type ?? ''}</p>
                    </div>
                    <span className="text-sm font-semibold text-red-500">{p.quantity}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}
