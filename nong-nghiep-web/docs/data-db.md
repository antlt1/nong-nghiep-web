# Cấu Trúc Chi Tiết Database (Firestore Schema)

## Collection: `products`

```typescript
interface Concentration {
  name: string
  volume_value: number
  volume_unit: string
}

interface Product {
  id: string
  name: string
  type: 'bao' | 'chai' | 'gói' | 'can' | 'phi'
  formulation_type: string       // WP, EC, SC, SL, WG...
  concentrations: Concentration[]
  quantity: number | null        // null = không giới hạn
  price: number                  // Giá bán
  images: string[]

  usage_target: 'la' | 'goc' | 'ca_hai'
  chemical_group: string         // Nhóm gốc thuốc: Azole, Gốc Đồng, Strobilurin...
  incompatible_groups: string[]  // Các nhóm không được phối cùng
  dosage_guide: string           // Hướng dẫn liều lượng
  notes: string
}
```

## Collection: `bills`

```typescript
interface BillProduct {
  product_id: string
  product_name: string
  type: string
  quantity: number
  price: number
  total: number
}

interface Bill {
  id: string
  customer: { name: string; phone?: string } | null
  purchase_date: string        // ISO string
  products: BillProduct[]
  total_amount: number
}
```

## Collection: `customers`

```typescript
interface Customer {
  id: string
  name: string
  phone: string
  address: string
  debt: number
}
```
