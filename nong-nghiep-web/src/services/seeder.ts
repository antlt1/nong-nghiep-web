import { readFileSync, existsSync } from 'fs'
import { resolve } from 'path'
import { fileURLToPath } from 'url'
import admin from 'firebase-admin'

const __filename = fileURLToPath(import.meta.url)
const __dirname = resolve(__filename, '..')
const PROJECT_ROOT = resolve(__dirname, '../..')
const SERVICE_ACCOUNT_PATH = resolve(PROJECT_ROOT, '.service-account/service-account.json')

function loadJSON<T>(filename: string): T {
  const fullPath = resolve(__dirname, '../mock-data', filename)
  return JSON.parse(readFileSync(fullPath, 'utf-8'))
}

async function seed() {
  if (!existsSync(SERVICE_ACCOUNT_PATH)) {
    console.error('❌ Không tìm thấy file .service-account/service-account.json')
    console.error('→ Tải service account từ Firebase Console: Project Settings > Service Accounts > Generate New Private Key')
    console.error('→ Lưu vào .service-account/service-account.json (đã có trong .gitignore)')
    process.exit(1)
  }

  const serviceAccount = JSON.parse(readFileSync(SERVICE_ACCOUNT_PATH, 'utf-8'))

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  })

  const db = admin.firestore()

  // Seed categories
  const categories = loadJSON<{ id: string; name: string; description: string }[]>('categories.json')
  const catBatch = db.batch()
  for (const cat of categories) {
    catBatch.set(db.collection('categories').doc(cat.id), cat)
    console.log(`  📁 Danh mục: ${cat.name}`)
  }
  await catBatch.commit()

  // Seed products
  const products = loadJSON<any[]>('products.json')
  const prodBatch = db.batch()
  for (const prod of products) {
    prodBatch.set(db.collection('products').doc(prod.id), {
      ...prod,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    })
    console.log(`  📦 Sản phẩm: ${prod.name}`)
  }
  await prodBatch.commit()

  // Seed customers
  const customers = loadJSON<{ id: string; name: string; phone: string; address: string; debt: number }[]>('customers.json')
  const cusBatch = db.batch()
  for (const cus of customers) {
    cusBatch.set(db.collection('customers').doc(cus.id), {
      ...cus,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
    })
    console.log(`  👤 Khách hàng: ${cus.name}`)
  }
  await cusBatch.commit()

  // Seed bills
  const bills = loadJSON<any[]>('bills.json')
  const billBatch = db.batch()
  for (const bill of bills) {
    billBatch.set(db.collection('bills').doc(bill.id), bill)
    console.log(`  🧾 Hóa đơn: ${bill.id}`)
  }
  await billBatch.commit()

  console.log('\n✅ Seed hoàn tất! (categories, products, customers, bills)')
}

seed().catch((err) => {
  console.error('❌ Seed thất bại:', err)
  process.exit(1)
})
