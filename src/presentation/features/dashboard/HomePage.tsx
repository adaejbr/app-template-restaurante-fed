import { useRestaurantStore } from '@/data/mock'
import { Link } from 'react-router-dom'
// As cores são da apresentação. Os textos e as imagens vêm do mock.
const cardColors = [
  'bg-primary-900 text-white',
  'bg-secondary-500 text-text-inverse',
  'bg-cyan-950 text-white',
  'bg-green-800 text-white',
]

export default function HomePage() {
  // O Zustand renderiza a página novamente quando a lista de categorias muda.
  const categories = useRestaurantStore((state) => state.categories)

  return (
    <main className="min-w-0" aria-labelledby="home-title">
      <h1 id="home-title" className="mb-6 text-center text-heading-xl">
        Restaurante ADA
      </h1>

      {categories.length === 0 ? (
        <p>Nenhuma categoria cadastrada.</p>
      ) : (
                // Uma coluna no celular. A partir de 1024 px, a grade abre duas.
        <ul
          aria-label="Categorias do cardápio"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2"
        >
          {categories.map((category, index) => (
            <li key={category.id} className="min-w-0">
              {/* Envia o ID da categoria para o Cardápio pela URL. */}
              <Link
                to={`/cardapio?categoria=${encodeURIComponent(category.id)}`}
                className={`flex h-full min-h-40 items-center gap-3 rounded-xl p-4
                  focus-visible:outline focus-visible:outline-2
                  focus-visible:outline-offset-2 focus-visible:outline-white
                  active:brightness-90
                  ${cardColors[index % cardColors.length]}`}
              >
                {/* O texto pode quebrar linha e a imagem ocupa até um terço do card. */}
                <div className="min-w-0 flex-1 break-words">
                  <h2 className="text-heading-lg text-current">{category.name}</h2>
                  <p className="mt-2 text-body-sm">{category.description}</p>
                </div>
                <img
                  src={category.imageUrl}
                  alt=""
                  className="aspect-square w-1/3 max-w-32 shrink-0 rounded-md object-cover"
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}