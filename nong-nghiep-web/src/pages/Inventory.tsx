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
    if (selectedIds.size === products.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(products.map((p) => p.id)))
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

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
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
            + Thêm sản phẩm
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-gray-400">Đang tải...</div>
        ) : products.length === 0 ? (
          <div className="p-6 text-center text-gray-400">Chưa có sản phẩm nào</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-gray-500 border-b border-gray-200 bg-gray-50">
                  <th className="p-4 w-10">
                    <input type="checkbox" checked={selectedIds.size === products.length} onChange={toggleAll}
                      className="accent-green-600" />
                  </th>
                  <th className="p-4 font-medium">Tên sản phẩm</th>
                  <th className="p-4 font-medium">Loại</th>
                  <th className="p-4 font-medium">Hoạt chất</th>
                  <th className="p-4 font-medium">Giá</th>
                  <th className="p-4 font-medium">Tồn kho</th>
                  <th className="p-4 font-medium w-24">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className={`border-b border-gray-100 hover:bg-gray-50 ${selectedIds.has(p.id) ? 'bg-green-50' : ''}`}>
                    <td className="p-4">
                      <input type="checkbox" checked={selectedIds.has(p.id)} onChange={() => toggleSelect(p.id)}
                        className="accent-green-600" />
                    </td>
                    <td className="p-4">
                      <p className="font-medium text-gray-800">{p.name}</p>
                      <p className="text-xs text-gray-400">{p.formulation_type ?? ''}</p>
                    </td>
                    <td className="p-4 text-gray-600">{p.type}</td>
                    <td className="p-4 text-xs text-gray-500">
                      {(p.concentrations ?? []).map((c) => `${c.name} ${c.volume_value}${c.volume_unit}`).join(', ')}
                    </td>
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
