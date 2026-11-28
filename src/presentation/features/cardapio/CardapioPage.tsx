import { useSearchParams } from 'react-router-dom'
import { useRestaurantStore } from '@/data/mock'

const formatPrice = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

export default function CardapioPage() {
  // Lê o ID que o Link da Home colocou depois de ?categoria=.
  const [searchParams] = useSearchParams()
  const categoryId = searchParams.get('categoria')

  const categories = useRestaurantStore((state) => state.categories)
  const products = useRestaurantStore((state) => state.products)

  // O nome da categoria aparece no título. O ID serve para o filtro.
  const category = categories.find((item) => item.id === categoryId)

  // Ao abrir o Cardápio pela barra, a URL vem sem filtro e mostra todos.
  const visibleProducts = categoryId
    ? products.filter((product) => product.categoryId === categoryId)
    : products

  return (
    <main aria-labelledby="cardapio-title">
      <h1 id="cardapio-title" className="mb-4 text-heading-xl">
        {category ? `Cardápio · ${category.name}` : 'Cardápio'}
      </h1>

      {visibleProducts.length === 0 ? (
        <p>
          {categoryId
            ? 'Nenhum produto nesta categoria.'
            : 'Nenhum produto cadastrado.'}
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {visibleProducts.map((product) => (
            <li key={product.id} className="rounded-lg bg-background-secondary p-4">
              <h2 className="text-heading-lg">{product.name}</h2>
              <p className="text-body-sm">{product.description}</p>
              <p className="mt-2 font-semibold">{formatPrice.format(product.price)}</p>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}