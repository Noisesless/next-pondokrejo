# Tech Stack & Inventaris Dependensi — Portal Resmi Kalurahan Pondokrejo

## 1. Ringkasan Stack Utama
- **Framework:** Next.js `^16.4.6` (App Router, Turbopack, Dynamic IO `cacheComponents: true`)
- **UI Library:** React `^19.3.1` & React DOM `^19.3.1`
- **Bahasa:** TypeScript `^5`
- **Styling:** Tailwind CSS `^4` (`@tailwindcss/postcss`), `tw-animate-css`, `class-variance-authority`, `tailwind-merge`
- **Komponen & Ikon:** Radix UI Primitives (`@radix-ui/react-*`), `lucide-react` (`^0.546.0`), `sonner`
- **Visualisasi & Peta:** `recharts` (`^2.15.4`), `leaflet` (`^1.9.4`), `react-leaflet` (`^5.0.0`)
- **Cuaca & Tanggal:** `openmeteo` (`^1.2.2`), `date-fns` (`^4.1.0`), `date-fns-tz` (`^3.2.0`)
- **Database & Auth:** Prisma ORM (`^6.18.0`), NextAuth (`^5.0.0-beta.32`), `bcryptjs`, `zod` (`^4.6.7`)

## 2. Inventaris Dependensi (`package.json`)
- **Production Dependencies (`38` paket):**
  `@hookform/resolvers`, `@prisma/client`, `@radix-ui/react-accordion`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-aspect-ratio`, `@radix-ui/react-avatar`, `@radix-ui/react-checkbox`, `@radix-ui/react-collapsible`, `@radix-ui/react-context-menu`, `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-hover-card`, `@radix-ui/react-label`, `@radix-ui/react-menubar`, `@radix-ui/react-navigation-menu`, `@radix-ui/react-popover`, `@radix-ui/react-progress`, `@radix-ui/react-radio-group`, `@radix-ui/react-scroll-area`, `@radix-ui/react-select`, `@radix-ui/react-separator`, `@radix-ui/react-slider`, `@radix-ui/react-slot`, `@radix-ui/react-switch`, `@radix-ui/react-tabs`, `@radix-ui/react-toggle`, `@radix-ui/react-toggle-group`, `@radix-ui/react-tooltip`, `@types/leaflet`, `bcryptjs`, `cheerio`, `class-variance-authority`, `clsx`, `cmdk`, `date-fns`, `date-fns-tz`, `embla-carousel-react`, `framer-motion`, `input-otp`, `leaflet`, `lucide-react`, `next`, `next-auth`, `next-themes`, `openmeteo`, `react`, `react-day-picker`, `react-dom`, `react-hook-form`, `react-leaflet`, `react-resizable-panels`, `recharts`, `simple-icons`, `sonner`, `tailwind-merge`, `tailwindcss-animate`, `vaul`, `ws`, `zod`.
- **Development Dependencies (`25` paket):**
  `@eslint/eslintrc`, `@next/eslint-plugin-next`, `@tailwindcss/postcss`, `@trivago/prettier-plugin-sort-imports`, `@types/node`, `@types/react`, `@types/react-dom`, `@types/sharp`, `@types/ws`, `@typescript-eslint/eslint-plugin`, `@typescript-eslint/parser`, `babel-plugin-react-compiler`, `eslint`, `eslint-config-next`, `eslint-config-prettier`, `eslint-plugin-import`, `eslint-plugin-prettier`, `prettier`, `prettier-plugin-tailwindcss`, `prisma`, `sharp`, `tailwindcss`, `tsx`, `tw-animate-css`, `typescript`.
