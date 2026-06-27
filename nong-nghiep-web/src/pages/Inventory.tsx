import { useEffect, useState } from 'react'
import type { Product } from '../types'
import { fetchProducts, createProduct, updateProduct, deleteProduct } from '../services/productService'
import { formatCurrency } from '../utils/format'
import Modal from '../components/Modal'
import ProductForm from '../components/ProductForm'
import ConfirmDialog from '../components/ConfirmDialog'

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [showForm, setShowForm] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [showBatchDelete, setShowBatchDelete] = useState(false)
  const [search, setSearch] = useState('')
  const [filterUsage, setFilterUsage] = useState('')
  const [filterType, setFilterType] = useState('')

  const load = async () => {
    setLoading(true)
    try {
      const data = await fetchProducts()
      setProducts(data)
    } catch (err) {
      console.error('Lỗi tải sản phẩm:', err)
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleCreate = async (data: Omit<Product, 'id'>) => {
    await createProduct(data)
    setShowForm(false)
    load()
  }

  const handleUpdate = async (data: Omit<Product, 'id'>) => {
    if (!editingProduct) return
    await updateProduct(editingProduct.id, data)
    setEditingProduct(null)
    setShowForm(false)
    load()
  }

  const handleDelete = async () => {
    if (!deletingId) return
    await deleteProduct(deletingId)
    setDeletingId(null)
    load()
  }

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const toggleAll = () => {
    if (selectedIds.size === filteredProducts.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredProducts.map((p) => p.id)))
    }
  }

  const handleBatchDelete = async () => {
    for (const id of selectedIds) {
      await deleteProduct(id)
    }
    setSelectedIds(new Set())
    setShowBatchDelete(false)
    load()
  }

  const filteredProducts = products.filter((p) => {
    if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false
    if (filterUsage && p.usage_target !== filterUsage) return false
    if (filterType && p.type !== filterType) return false
    return true
  })

  const productTypes = ['bao', 'chai', 'gói', 'can', 'phi']
  const usageFilters = [
    { value: '', label: 'Tất cả' },
    { value: 'la', label: '🍃 Lá' },
    { value: 'goc', label: '🪵 Gốc' },
    { value: 'ca_hai', label: '🌿 Cả hai' },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-800">Kho hàng</h1>
        <div className="flex gap-3">
          {selectedIds.size > 0 && (
            <button onClick={() => setShowBatchDelete(true)}
              className="px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition-colors">
              Xoá ({selectedIds.size})
            </button>
          )}
          <button onClick={() => { setEditingProduct(null); setShowForm(true) }}
            className="bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
            + Thêm
          </button>
        </div>
      </div>

      {/* Search + Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-4">
        <div className="flex flex-wrap gap-3 items-center">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="🔍 Tìm tên sản phẩm..."
            className="flex-1 min-w-[200px] px-4 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500" />
          <select value={filterUsage} onChange={(e) => setFilterUsage(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500">
            {usageFilters.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <select value={filterType} onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500">
            <option value="">Tất cả loại</option>
            {productTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          {(search || filterUsage || filterType) && (
            <button onClick={() => { setSearch(''); setFilterUsage(''); setFilterType('') }}
              className="text-sm text-red-500 hover:text-red-700 font-medium">Xoá lọc</button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-gray-400">Đang tải...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-6 text-center text-gray-400">Không tìm thấy sản phẩm phù hợp</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-200 bg-gray-50">
                  <th className="p-4 w-10">
                    <input type="checkbox" checked={selectedIds.size === filteredProducts.length} onChange={toggleAll}
                      className="accent-green-600" />
                  </th>
                  <th className="p-4 font-medium">Tên sản phẩm</th>
                  <th className="p-4 font-medium">SD</th>
                  <th className="p-4 font-medium">Nhóm</th>
                  <th className="p-4 font-medium">Loại</th>
                  <th className="p-4 font-medium">Giá</th>
                  <th className="p-4 font-medium">Tồn</th>
                  <th className="p-4 font-medium w-24">Tác vụ</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id} className={`border-b border-gray-100 hover:bg-gray-50 ${selectedIds.has(p.id) ? 'bg-green-50' : ''}`}>
                    <td className="p-4">
                      <input type="checkbox" checked={selectedIds.has(p.id)} onChange={() => toggleSelect(p.id)}
                        className="accent-green-600" />
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-gray-800">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.formulation_type ?? ''}</p>
                      <p className="text-[10px] text-green-600 mt-0.5">{p.dosage_guide ?? ''}</p>
                    </td>
                    <td className="p-4">
                      <span className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                        p.usage_target === 'goc' ? 'bg-amber-100 text-amber-700' :
                        p.usage_target === 'ca_hai' ? 'bg-blue-100 text-blue-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {p.usage_target === 'goc' ? '🪵' : p.usage_target === 'ca_hai' ? '🌿' : '🍃'}
                      </span>
                    </td>
                    <td className="p-4 text-xs text-gray-500">{p.chemical_group ?? ''}</td>
                    <td className="p-4 text-gray-600">{p.type}</td>
                    <td className="p-4 text-gray-800 whitespace-nowrap">{formatCurrency(p.price)}</td>
                    <td className="p-4">
                      <span className={p.quantity !== null && p.quantity <= 20 ? 'text-red-500 font-semibold' : 'text-gray-600'}>
                        {p.quantity ?? '∞'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button onClick={() => { setEditingProduct(p); setShowForm(true) }}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium">Sửa</button>
                        <button onClick={() => setDeletingId(p.id)}
                          className="text-red-500 hover:text-red-700 text-sm font-medium">Xoá</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingProduct(null) }}
        title={editingProduct ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm mới'}
      >
        <ProductForm
          product={editingProduct}
          onSubmit={editingProduct ? handleUpdate : handleCreate}
          onCancel={() => { setShowForm(false); setEditingProduct(null) }}
        />
      </Modal>

      <ConfirmDialog
        isOpen={!!deletingId}
        title="Xoá sản phẩm"
        message="Bạn có chắc muốn xoá sản phẩm này?"
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />

      <ConfirmDialog
        isOpen={showBatchDelete}
        title={`Xoá ${selectedIds.size} sản phẩm`}
        message={`Bạn có chắc muốn xoá ${selectedIds.size} sản phẩm đã chọn? Hành động này không thể hoàn tác.`}
        confirmLabel={`Xoá tất cả`}
        onConfirm={handleBatchDelete}
        onCancel={() => setShowBatchDelete(false)}
      />
    </div>
  )
}
