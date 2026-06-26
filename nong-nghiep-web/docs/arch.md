# Kiến trúc dự án - Nông Nghiệp Web

## Tech Stack
- **Frontend:** React 19 + TypeScript 6
- **Build:** Vite 8
- **CSS:** Tailwind CSS v4
- **Router:** React Router DOM v7
- **State:** Zustand
- **Backend:** Firebase (Auth, Firestore, Storage)

## Cấu trúc thư mục src/
```
src/
├── assets/          # Hình ảnh tĩnh, CSS/SCSS tổng
├── components/      # UI Component dùng chung (Button, Input, Table...)
├── layouts/         # Layout chính (Sidebar PC, BottomNav Mobile)
├── pages/           # Các trang (Login, Dashboard, Inventory, POS...)
├── services/        # Firebase config + API services
├── store/           # Zustand stores
├── types/           # TypeScript types
├── utils/           # Hàm format tiền tệ, ngày tháng
├── App.tsx          # Root component + Router
└── main.tsx         # Entry point
```

## Responsive Layout
- **PC (>=768px):** Sidebar trái + Content
- **Mobile (<768px):** Bottom Navigation + Content
