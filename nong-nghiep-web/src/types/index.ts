export interface Concentration {
  name: string
  volume_value: number
  volume_unit: string
}

export interface Product {
  id: string
  name: string
  type: 'bao' | 'chai' | 'gói' | 'can' | 'phi'
  formulation_type: string
  concentrations: Concentration[]
  quantity: number | null
  description: string
  price: number
  images: string[]
  usage_target: 'la' | 'goc' | 'ca_hai'
  chemical_group: string
  incompatible_groups: string[]
  dosage_guide: string
  notes: string
}

export interface BillProduct {
  product_id: string
  product_name: string
  type: string
  quantity: number
  price: number
  total: number
}

export interface Bill {
  id: string
  customer: { name: string; phone?: string } | null
  purchase_date: string
  products: BillProduct[]
  total_amount: number
}

export interface Customer {
  id: string
  name: string
  phone: string
  address: string
  debt: number
}

export interface User {
  uid: string
  email: string
  displayName: string
}
