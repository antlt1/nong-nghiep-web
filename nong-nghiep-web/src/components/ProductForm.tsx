import { useState } from 'react'
import type { Product, Concentration } from '../types'

interface ProductFormProps {
  product?: Product | null
  onSubmit: (data: Omit<Product, 'id'>) => void
  onCancel: () => void
}

const emptyConcentration = (): Concentration => ({ name: '', volume_value: 0, volume_unit: 'g/l' })

const productTypes = ['bao', 'chai', 'gói', 'can', 'phi'] as const
const volumeUnits = ['g/l', 'g/kg', '%', 'ml', 'w/w']
const usageTargets = [
  { value: 'la', label: '🍃 Phun qua lá' },
  { value: 'goc', label: '🪵 Tưới dưới gốc' },
  { value: 'ca_hai', label: '🌿 Cả hai' },
] as const

const commonGroups = [
  'Azole', 'Gốc Đồng', 'Strobilurin', 'Lân hữu cơ', 'Pyrethroid',
  'Carbamate', 'Neonicotinoid', 'Dầu khoáng', 'Sinh học', 'Pyrazole',
  'Auxin', 'Phân bón', 'Dẫn xuất Benzen', 'Dẫn xuất Pyridine',
]
const commonIncompatible = ['Gốc Đồng', 'Azole', 'Dầu khoáng', 'Gốc Lân', 'Gốc Lưu huỳnh', 'Strobilurin']

export default function ProductForm({ product, onSubmit, onCancel }: ProductFormProps) {
  const [name, setName] = useState(product?.name ?? '')
  const [type, setType] = useState(product?.type ?? 'chai')
  const [formulationType, setFormulationType] = useState(product?.formulation_type ?? '')
  const [concentrations, setConcentrations] = useState<Concentration[]>(
    product?.concentrations ?? [emptyConcentration()]
  )
  const [quantity, setQuantity] = useState<string>(
    product?.quantity === null ? '' : String(product?.quantity ?? '')
  )
  const [description, setDescription] = useState(product?.description ?? '')
  const [price, setPrice] = useState(String(product?.price ?? ''))
  const [usageTarget, setUsageTarget] = useState(product?.usage_target ?? 'la')
  const [chemicalGroup, setChemicalGroup] = useState(product?.chemical_group ?? '')
  const [incompatibleGroups, setIncompatibleGroups] = useState<string[]>(product?.incompatible_groups ?? [])
  const [dosageGuide, setDosageGuide] = useState(product?.dosage_guide ?? '')
  const [notes, setNotes] = useState(product?.notes ?? '')

  const addConcentration = () => setConcentrations([...concentrations, emptyConcentration()])

  const removeConcentration = (i: number) => {
    if (concentrations.length > 1) setConcentrations(concentrations.filter((_, idx) => idx !== i))
  }

  const updateConcentration = (i: number, field: keyof Concentration, value: string | number) => {
    const updated = [...concentrations]
    updated[i] = { ...updated[i], [field]: value }
    setConcentrations(updated)
  }

  const toggleIncompatible = (group: string) => {
    setIncompatibleGroups((prev) =>
      prev.includes(group) ? prev.filter((g) => g !== group) : [...prev, group]
    )
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      name: name.trim(),
      type: type as Product['type'],
      formulation_type: formulationType.trim(),
      concentrations: concentrations.filter((c) => c.name.trim()),
      quantity: quantity === '' ? null : Number(quantity),
      description: description.trim(),
      price: Number(price),
      images: product?.images ?? [],
      usage_target: usageTarget,
      chemical_group: chemicalGroup.trim(),
      incompatible_groups: incompatibleGroups,
      dosage_guide: dosageGuide.trim(),
      notes: notes.trim(),
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Tên sản phẩm *</label>
        <input value={name} onChange={(e) => setName(e.target.value)} required
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Quy cách *</label>
          <select value={type} onChange={(e) => setType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500">
            {productTypes.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Dạng hoạt chất</label>
          <input value={formulationType} onChange={(e) => setFormulationType(e.target.value)} placeholder="VD: SC, WP, EC..."
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Nồng độ / Hoạt chất</label>
        {concentrations.map((c, i) => (
          <div key={i} className="flex gap-2 items-start mb-2">
            <input value={c.name} onChange={(e) => updateConcentration(i, 'name', e.target.value)} placeholder="Tên hoạt chất"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500" />
            <input type="number" value={c.volume_value} onChange={(e) => updateConcentration(i, 'volume_value', Number(e.target.value))} placeholder="0"
              className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500" />
            <select value={c.volume_unit} onChange={(e) => updateConcentration(i, 'volume_unit', e.target.value)}
              className="w-20 px-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-green-500">
              {volumeUnits.map((u) => <option key={u} value={u}>{u}</option>)}
            </select>
            <button type="button" onClick={() => removeConcentration(i)}
              className="px-2 py-2 text-red-500 hover:text-red-700 text-lg">&times;</button>
          </div>
        ))}
        <button type="button" onClick={addConcentration}
          className="text-sm text-green-600 hover:text-green-700 font-medium">+ Thêm hoạt chất</button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Giá bán *</label>
          <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Tồn kho</label>
          <input type="number" value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="Để trống nếu không giới hạn"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Cách sử dụng</label>
        <div className="flex gap-2">
          {usageTargets.map((t) => (
            <button key={t.value} type="button" onClick={() => setUsageTarget(t.value)}
              className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                usageTarget === t.value
                  ? 'border-green-500 bg-green-50 text-green-700'
                  : 'border-gray-200 text-gray-600 hover:border-gray-300'
              }`}>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Nhóm gốc thuốc</label>
          <input value={chemicalGroup} onChange={(e) => setChemicalGroup(e.target.value)} placeholder="VD: Azole, Gốc Đồng..."
            list="group-list"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
          <datalist id="group-list">
            {commonGroups.map((g) => <option key={g} value={g} />)}
          </datalist>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Liều lượng hướng dẫn</label>
          <input value={dosageGuide} onChange={(e) => setDosageGuide(e.target.value)} placeholder="VD: 20ml cho bình 25 lít"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">Nhóm không được phối cùng</label>
        <div className="flex flex-wrap gap-2">
          {commonIncompatible.map((g) => {
            const selected = incompatibleGroups.includes(g)
            return (
              <button key={g} type="button" onClick={() => toggleIncompatible(g)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                  selected
                    ? 'bg-red-50 border-red-300 text-red-600'
                    : 'border-gray-200 text-gray-500 hover:border-gray-300'
                }`}>
                {selected ? '✕ ' : '+ '}{g}
              </button>
            )
          })}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Mô tả</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none" />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Ghi chú</label>
        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none resize-none" />
      </div>

      <div className="flex justify-end gap-3 pt-2">
        <button type="button" onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-gray-600 hover:text-gray-800">Huỷ</button>
        <button type="submit"
          className="px-6 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 transition-colors">
          {product ? 'Cập nhật' : 'Thêm sản phẩm'}
        </button>
      </div>
    </form>
  )
}
