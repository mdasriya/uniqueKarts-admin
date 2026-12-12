import type { Product } from '@/features/products/types/product.types'

export const PRODUCTS: Product[] = [
  {
    id: 'p-1',
    name: 'Aura Baroque Pearl Drop Earrings',
    sku: 'EAR-PRL-008',
    category: 'Earrings',
    price: 340.0,
    stock: 48,
    status: 'active',
    lastUpdated: '12 mins ago',
    lowStockThreshold: 5,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuC1_DA4sOX54mR2gkzMALDySe7o_ye0KrIrk0hWFcjQDJwie0VAP6cqYQ6IU7s1kwmeXJkdWBhnuRFoOzYPHU9SzX1EtsahAhHX0I4kndx3jFMqJlv3zID6mOYj9_TEgnMZI-VIyNOOkoLOmHl1458p1dzwyR9S9uw2V0Qp0VNVF99J9hbKt6mUOdcRvBz_4pMtvpZ-7Fh_3Z8o8ImACwIJGaomgJSyQ59b0jxz5jP-/',
  },
  {
    id: 'p-2',
    name: 'Solid Walnut Minimalist Art Frame',
    sku: 'FRM-WLN-041',
    category: 'Frames',
    price: 195.0,
    stock: 120,
    status: 'active',
    lastUpdated: '2 hours ago',
    lowStockThreshold: 5,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDJKSzch5kSLgHOtC1-Q3ob4PfsZM8ogB5eglp8NhW5lRqAuB7QG0J7cc1Be8PULVGtDxmFxWstJsQgLRvODo5_e-bWjOPFVskEYZob6XF95g3dSOKNJHk0WXiUjcHUkrZp9fUfwlGoB9AQRLkXIwz1yrI7dcQ8-bXv2IR2Cs1YOtg97z_lMo5fInkg8V2f8uWeXz7Ifk316Eyp2nHD0MwuHAz5aVhrPiLc1zhoBfIx-/',
  },
  {
    id: 'p-3',
    name: 'Sculpted Vermeil Hoop Earrings',
    sku: 'EAR-HUP-019',
    category: 'Earrings',
    price: 280.0,
    stock: 3,
    status: 'active',
    lastUpdated: 'Yesterday',
    lowStockThreshold: 5,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuArxZkpnJLKWySkPzNh9eDdxcfx3dTASFlJhZ4LmXDc4oLUqWnttigym5EeMd27HZ-pgK-YS52sCG9Etzq9yySLneFc3sfyqNFaTd4wpnQzqL6HIKjsec1g0vXnrSQhnmGLIfFjhxcgGl8GzVb0JMrh-OTFbgjDKnxwzEpqp3UPJ2iDkmMN37zBxCSb0kouWXslOxscTnOGU6nVOMNFbeAj7gKDucU3QDgrG6LrI9VS-/',
  },
  {
    id: 'p-4',
    name: 'Brushed Aluminum Gallery Frame A2',
    sku: 'FRM-ALU-088',
    category: 'Frames',
    price: 145.0,
    stock: 0,
    status: 'draft',
    lastUpdated: '3 days ago',
    lowStockThreshold: 5,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuDiI8XP9DSpw4eVxyGtkO9LhnXIrbW9qs2ZVGfLJz6dlRRsj_O1eLyi6y7beLVH_TqocwOGwvyn9I375UsJKr0WeSWG8ANL1v0LXvflwt86XLhOUM1okYGWhlYfB_knP2Z2aBfviOqPv1HLWnvl7yg-GoUSnAuKejxw1wifqaYyX7Y6EeRW95LpfwqZPRuvwFyJcyySCFwQfFbePNMjNR50NV13tQhThKjNmMbJ0r_T-/',
  },
  {
    id: 'p-5',
    name: 'Raw Obsidian Stud Earrings',
    sku: 'EAR-OBS-003',
    category: 'Earrings',
    price: 210.0,
    stock: 64,
    status: 'active',
    lastUpdated: '4 days ago',
    lowStockThreshold: 5,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD3ZcCnvE-6V6klJq4UT34FDd-RtuV9lmb9_Gw0CnHefMjSYIoJYQel3vtfdW1pLjVXUDDV4dzdUgc67SrpuLKhqm0q5901s-MSEMouKvvSkVXgEsw9x5AAisDWTOTbbIOhP_nleN3E6j4ifm1ZO-unJq0XnUQEmOQLY53iJiuRftNY6H6sw31gwti3Du6W2JAjUcXJKYsRBpON9ws5YH8BovWyCOhr0ylS_hb7o0Se-/',
  },
  {
    id: 'p-6',
    name: 'Nordic White Ash Floating Frame',
    sku: 'FRM-WHT-012',
    category: 'Frames',
    price: 180.0,
    stock: 82,
    status: 'active',
    lastUpdated: 'May 14, 2024',
    lowStockThreshold: 5,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuD1O_EW6FV8KWATE6SWclH8pUbM7SiyJ1ykNmiqVz7iLTzhcr37i4DoAQjvzTcWeUapbWvP7iUd--m6ZP-OJuBr3Sf84dirmBnSWrbihsYSXdRMx1t3yvYOUVI_1ly4m-ohH1nat7Slc0yKxn4mjY8gvqFSyuH3s6FBRDiyx5ox6KS0u9aMJmFY6wVQxyzoqBHjMUU6dd-iecBCaMxFqQZA4cYRwSq_g__bxu2KLDX6-/',
  },
  {
    id: 'p-7',
    name: 'Teardrop Malachite Pendant Earring',
    sku: 'EAR-MAL-021',
    category: 'Earrings',
    price: 390.0,
    stock: 0,
    status: 'archived',
    lastUpdated: 'Apr 28, 2024',
    lowStockThreshold: 5,
    imageUrl:
      'https://lh3.googleusercontent.com/aida-public/AB6AXuCkcXMNSkzKypbC9qFEST-GRpiGbVptzmE2Ww5MUSA_02eTg9xfDDF1byUl74j9JXCuefGGP_D65nxtFntzNe7PKE12Oojs0CPTvrrKcryoVRcmk5Mqf7S5GWGlg0bIBp26KMSkioZkGC3dhWp7PT1AgZ9UbVswuRBjJxUQecqaw1F4-61k1aCGEKjXreQfxSX3RqfTIjsvT1q9omTQtypfTiMC81YwvxYJeM0R8_T4-/',
  },
]

export const CSV_HEADER =
  'id,name,sku,category,price,stock,status,lastUpdated,lowStockThreshold'

export const CSV_TEMPLATE =
  'id,name,sku,category,price,stock,status,lastUpdated,lowStockThreshold\np-8,Example Product,EAR-EX-001,Earrings,250.00,10,active,1 day ago,5'
