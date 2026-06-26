import {
  collection,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
} from 'firebase/firestore'
import { db } from './firebase'
import type { Bill } from '../types'

const COLLECTION = 'bills'

export async function fetchBills(): Promise<Bill[]> {
  const q = query(collection(db, COLLECTION), orderBy('purchase_date', 'desc'))
  const snapshot = await getDocs(q)
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as Bill))
}

export async function createBill(data: Omit<Bill, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, COLLECTION), data)
  return docRef.id
}

export async function deleteBill(id: string): Promise<void> {
  await deleteDoc(doc(db, COLLECTION, id))
}
