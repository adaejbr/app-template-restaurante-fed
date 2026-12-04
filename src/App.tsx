import { BrowserRouter, Routes, Route, Outlet } from 'react-router-dom'
import BottomNavigation from '@/presentation/components/navigation/BottomNavigation'
import { useEffect } from 'react'
import LoginPage from '@/presentation/pages/LoginPage'
import DesignSystemPage from '@/presentation/pages/DesignSystemPage'
import HomePage from './presentation/features/dashboard/HomePage'
import MesasPage from '@/presentation/features/mesas/MesasPage'
import PedidosPage from '@/presentation/pages/PedidosPage'
import {CardapioPage} from '@/presentation/features/cardapio/pages/CardapioPage'

import FechamentoComandaDemoPage from '@/presentation/pages/FechamentoComandaDemoPage'
import PedidosPage from '@/presentation/pages/PedidosPage'
import { CardapioPage } from './presentation/features/cardapio/pages/CardapioPage'
import ModalComandaDemo from '@/presentation/pages/ModalComandaDemo'

const DocumentationRoute = () => {
  useEffect(() => {
    window.location.replace(
      'https://github.com/adaejbr/app-template-restaurante-fed/blob/develop/Documenta%C3%A7%C3%A3o/Documenta%C3%A7%C3%A3o/DOCUMENTACAO.md'
    )
  }, [])

  return null
}

function DashboardLayout() {
  return (
    <div className="pb-20">
      {/* O Outlet mostra a página da rota atual, como Home ou Cardápio. */}
      <Outlet />

      {/* A barra é montada uma vez para todas as telas deste layout. */}
      <BottomNavigation />
    </div>
  )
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
              <Route element={<DashboardLayout />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/cardapio" element={<CardapioPage />} />
                <Route path="/mesas" element={<MesasPage />} />
                <Route path="/pedidos" element={<PedidosPage />} />
              </Route>
              <Route path="/design-system" element={ <DesignSystemPage />}/>
            </Routes>
          </BrowserRouter>
        </div>
    </div>
  )
}

export default App
