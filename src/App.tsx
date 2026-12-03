import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import LoginPage from '@/presentation/pages/LoginPage'
import DesignSystemPage from '@/presentation/pages/DesignSystemPage'
import FechamentoComandaDemoPage from '@/presentation/pages/FechamentoComandaDemoPage'
import PedidosPage from '@/presentation/pages/PedidosPage'
import { CardapioPage } from './presentation/features/cardapio/pages/CardapioPage'
import ModalComandaDemo from '@/presentation/pages/ModalComandaDemo'
import MesaComandasPage from '@/presentation/pages/MesaComandasPage'
import NovoPedidoPage from '@/presentation/pages/NovoPedidoPage'

const DocumentationRoute = () => {
  useEffect(() => {
    window.location.replace(
      'https://github.com/adaejbr/app-template-restaurante-fed/blob/develop/Documenta%C3%A7%C3%A3o/Documenta%C3%A7%C3%A3o/DOCUMENTACAO.md'
    )
  }, [])

  return null
}


function App() {
  return (
    <div className="min-h-screen bg-background text-text-primary p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-12">
          <BrowserRouter>
            <Routes>
              <Route path="/login" element={<LoginPage />}/>
              <Route path="/modalcomanda" element={<ModalComandaDemo />}/>
              <Route path="/documentacao" element={<DocumentationRoute />}/>
              <Route path="/comandas" element={<FechamentoComandaDemoPage />}/>
              <Route path="/pedidos" element={<PedidosPage />}/>
              {/* <Route path="/" element={ <PrivateRoute element={<DesignSystemPage />} />} />*/}
              <Route path="/" element={ <DesignSystemPage />}/>
              <Route path="/cardapio" element={<CardapioPage />} />
              <Route path="/mesas/:mesaId/comandas" element={<MesaComandasPage />} />
              <Route path="/mesas/:mesaId/comandas" element={<MesaComandasPage />} />
              <Route path="/mesas/:mesaId/comandas/:comandaId/pedidos/novo" element={<NovoPedidoPage />} />
            </Routes>
          </BrowserRouter>
        </div>
    </div>
  )
}

export default App
