import { useEffect, useState } from 'react'
import type { Bill } from '../types'
import { fetchBills, deleteBill } from '../services/billService'
import { formatCurrency, formatDateTime } from '../utils/format'
import ConfirmDialog from '../components/ConfirmDialog'

export default function History() {
  const [bills, setBills] = useState<Bill[]>([])
  const [loading, setLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const load = async () => {
    setLoading(true)
    try {
      const data = await fetchBills()
      setBills(data)
    } catch (err) {
      console.error('Lỗi tải hóa đơn:', err)
    }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const handleDelete = async () => {
    if (!deletingId) return
    await deleteBill(deletingId)
    setDeletingId(null)
    load()
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Lịch sử bán hàng</h1>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
        {loading ? (
          <div className="p-6 text-center text-gray-400">Đang tải...</div>
        ) : bills.length === 0 ? (
          <div className="p-6 text-center text-gray-400">Chưa có hóa đơn nào</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {bills.map((bill) => (
              <div key={bill.id}>
                <div
                  className="flex items-center justify-between p-4 hover:bg-gray-50 cursor-pointer"
                  onClick={() => setExpandedId(expandedId === bill.id ? null : bill.id)}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-800">
                      {bill.customer?.name ?? 'Khách vãng lai'}
                      {bill.customer?.phone && <span className="text-gray-400 font-normal ml-2">({bill.customer.phone})</span>}
                    </p>
                    <p className="text-xs text-gray-400">
                      {formatDateTime(new Date(bill.purchase_date).getTime())}
                      {' · '}{bill.products.length} sản phẩm
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-green-600">{formatCurrency(bill.total_amount)}</span>
                    <button onClick={(e) => { e.stopPropagation(); setDeletingId(bill.id) }}
                      className="text-red-400 hover:text-red-600 text-sm font-medium">Xoá</button>
                  </div>
                </div>

                {expandedId === bill.id && (
                  <div className="px-4 pb-4 pl-12">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="text-left text-gray-400 border-b border-gray-100">
                          <th className="pb-2 font-medium">Sản phẩm</th>
                          <th className="pb-2 font-medium">SL</th>
                          <th className="pb-2 font-medium">Đơn giá</th>
                          <th className="pb-2 font-medium text-right">Thành tiền</th>
                        </tr>
                      </thead>
                      <tbody>
                        {bill.products.map((item, i) => (
                          <tr key={i} className="border-b border-gray-50">
                            <td className="py-2 text-gray-800">{item.product_name}</td>
                            <td className="py-2 text-gray-600">{item.quantity}</td>
                            <td className="py-2 text-gray-600">{formatCurrency(item.price)}</td>
                            <td className="py-2 text-gray-800 text-right">{formatCurrency(item.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={!!deletingId}
        title="Xoá hóa đơn"
        message="Bạn có chắc muốn xoá hóa đơn này?"
        onConfirm={handleDelete}
        onCancel={() => setDeletingId(null)}
      />
    </div>
  )
}
