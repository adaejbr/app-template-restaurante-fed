import { selectProductStockStatus, useRestaurantStore } from '@/data/mock'
import { Link } from 'react-router-dom'

const cardColors = [
  'bg-primary-900 text-white',
  'bg-secondary-500 text-text-inverse',
  'bg-cyan-950 text-white',
  'bg-green-800 text-white',
]

export default function HomePage() {
  const categories = useRestaurantStore((state) => state.categories)
  const products = useRestaurantStore((state) => state.products)

  return (
    <main className="min-w-0" aria-labelledby="home-title">
      <h1 id="home-title" className="mb-6 text-center text-heading-xl">
        Restaurante ADA
      </h1>

      {categories.length === 0 ? (
        <p>Nenhuma categoria cadastrada.</p>
      ) : (
        <ul
          aria-label="Categorias do cardápio"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          {categories.map((category, index) => {
            const hasAvailableProducts = products.some(
              (product) =>
                product.categoryId === category.id &&
                selectProductStockStatus(product) !== 'Esgotado',
            )

            return (
              <li key={category.id} className="min-w-0">
                <Link
                  to={`/cardapio?categoria=${encodeURIComponent(category.id)}`}
                  className={`flex h-full min-h-40 items-center gap-3 rounded-xl p-4
                    focus-visible:outline focus-visible:outline-2
                    focus-visible:outline-offset-2 focus-visible:outline-white
                    motion-safe:transition-[transform,filter,box-shadow] motion-safe:duration-150
                    hover:brightness-110 hover:shadow-md
                    motion-safe:active:scale-[0.98] active:brightness-90
                    ${cardColors[index % cardColors.length]}`}
                >
                  <div className="min-w-0 flex-1 break-words">
                    <h2 className="text-heading-lg text-current">
                      {category.name}
                    </h2>
                    <p className="mt-2 text-body-sm">{category.description}</p>

                    {!hasAvailableProducts && (
                      <p className="mt-2 text-caption font-semibold">
                        Sem itens disponíveis
                      </p>
                    )}
                  </div>

                  <img
                    src={category.imageUrl}
                    alt=""
                    className="aspect-square w-1/3 max-w-32 shrink-0 rounded-md object-cover"
                  />
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </main>
  )
}