import { useEffect, useState } from 'react'
import type { Product, BillProduct } from '../types'
import { fetchProducts } from '../services/productService'
import { createBill } from '../services/billService'
import { formatCurrency } from '../utils/format'
import Modal from '../components/Modal'

interface CartItem extends BillProduct {
  product_id: string
  product_name: string
  type: string
  quantity: number
  price: number
  total: number
}

export default function POS() {
  const [products, setProducts] = useState<Product[]>([])
  const [search, setSearch] = useState('')
  const [cart, setCart] = useState<CartItem[]>([])
  const [showCustomer, setShowCustomer] = useState(false)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [showDone, setShowDone] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
      .then(setProducts)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  )

  const addToCart = (p: Product) => {
    setCart((prev) => {
      const exist = prev.find((item) => item.product_id === p.id)
      if (exist) {
        return prev.map((item) =>
          item.product_id === p.id
            ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price }
            : item
        )
      }
      return [
        ...prev,
        {
          product_id: p.id,
          product_name: p.name,
          type: p.type,
          quantity: 1,
          price: p.price,
          total: p.price,
        },
      ]
    })
  }

  const updateQty = (id: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((item) => item.product_id !== id))
      return
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product_id === id
          ? { ...item, quantity: qty, total: qty * item.price }
          : item
      )
    )
  }

  const removeFromCart = (id: string) => {
    setCart((prev) => prev.filter((item) => item.product_id !== id))
  }

  const totalAmount = cart.reduce((s, item) => s + item.total, 0)

  const handleBuy = async () => {
    await createBill({
      id: '',
      customer: customerName.trim()
        ? { name: customerName.trim(), phone: customerPhone.trim() || undefined }
        : null,
      purchase_date: new Date().toISOString(),
      products: cart,
      total_amount: totalAmount,
    })
    setCart([])
    setCustomerName('')
    setCustomerPhone('')
    setShowCustomer(false)
    setShowDone(true)
    setTimeout(() => setShowDone(false), 2500)
  }

  return (
    <div className="flex flex-col lg:flex-row gap-4 h-[calc(100vh-8rem)]">
      {/* Left: Products */}
      <div className="flex-1 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm sản phẩm..."
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="text-center text-gray-400 py-8">Đang tải...</div>
          ) : filtered.length === 0 ? (
            <div className="text-center text-gray-400 py-8">Không tìm thấy sản phẩm</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {filtered.map((p) => (
                <button
                  key={p.id}
                  onClick={() => addToCart(p)}
                  className="text-left p-4 rounded-xl border border-gray-200 hover:border-green-400 hover:shadow-sm transition-all"
                >
                  <p className="font-medium text-gray-800 text-sm line-clamp-2">{p.name}</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                      p.usage_target === 'goc' ? 'bg-amber-100 text-amber-700' :
                      p.usage_target === 'ca_hai' ? 'bg-blue-100 text-blue-700' :
                      'bg-green-100 text-green-700'
                    }`}>
                      {p.usage_target === 'goc' ? '🪵 Gốc' : p.usage_target === 'ca_hai' ? '🌿 Cả hai' : '🍃 Lá'}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">{p.chemical_group}</span>
                  </div>
                  <p className="text-xs text-green-600 font-medium mt-1">{p.dosage_guide ?? ''}</p>
                  <p className="text-sm font-bold text-green-700 mt-1">{formatCurrency(p.price)}</p>
                  <p className="text-xs text-gray-400">{p.type} {p.quantity !== null ? `· Tồn: ${p.quantity}` : '· Không giới hạn'}</p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-full lg:w-96 flex flex-col bg-white rounded-xl border border-gray-200 overflow-hidden">
        <div className="p-4 border-b border-gray-200">
          <h2 className="font-semibold text-gray-800">Giỏ hàng</h2>
          <p className="text-xs text-gray-400">{cart.length} sản phẩm</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 && (
            <p className="text-center text-gray-400 py-8">Chưa có sản phẩm</p>
          )}
          {cart.map((item) => (
            <div key={item.product_id} className="flex items-center gap-3 p-3 rounded-lg border border-gray-100">
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-800 truncate">{item.product_name}</p>
                <p className="text-xs text-gray-400">{formatCurrency(item.price)}</p>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => updateQty(item.product_id, item.quantity - 1)}
                  className="w-7 h-7 rounded border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm">-</button>
                <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
                <button onClick={() => updateQty(item.product_id, item.quantity + 1)}
                  className="w-7 h-7 rounded border border-gray-200 text-gray-600 hover:bg-gray-50 text-sm">+</button>
              </div>
              <p className="text-sm font-semibold text-gray-800 w-20 text-right">{formatCurrency(item.total)}</p>
              <button onClick={() => removeFromCart(item.product_id)}
                className="text-red-400 hover:text-red-600 text-lg">&times;</button>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-gray-200 space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm text-gray-500">Tổng cộng</span>
            <span className="text-xl font-bold text-green-600">{formatCurrency(totalAmount)}</span>
          </div>
          <button
            onClick={() => { if (cart.length > 0) setShowCustomer(true) }}
            disabled={cart.length === 0}
            className="w-full py-3 bg-green-600 text-white font-medium rounded-lg text-sm hover:bg-green-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Mua ({cart.length} sp)
          </button>
        </div>
      </div>

      {/* Customer Modal */}
      <Modal isOpen={showCustomer} onClose={() => setShowCustomer(false)} title="Thông tin khách hàng">
        <div className="space-y-4">
          <p className="text-sm text-gray-500">Nhập tên khách hoặc bỏ trống nếu là khách vãng lai.</p>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tên khách</label>
            <input value={customerName} onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Số điện thoại</label>
            <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button onClick={() => setShowCustomer(false)}
              className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800">Huỷ</button>
            <button onClick={handleBuy}
              className="px-6 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
              Xác nhận thanh toán
            </button>
          </div>
        </div>
      </Modal>

      {/* Success toast */}
      {showDone && (
        <div className="fixed top-4 right-4 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg text-sm font-medium z-50 animate-pulse">
          ✅ Đã tạo hoá đơn thành công!
        </div>
      )}
    </div>
  )
}
