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
import { AppHeader } from '@/presentation/components/layout/AppHeader'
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

function DashboardLayout() {
  return (
    <div className="pb-20">
      <Outlet />
      <BottomNavigation />
    </div>
  )
}

function AppContent() {
  return (
    <>
      <a
        href="#main-content"
        className="sr-only z-50 rounded-md bg-secondary-500 p-3 text-background focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Pular para o conteúdo
      </a>
      <div className="min-h-screen bg-background text-text-primary">
        <AppHeader />
        <main
          id="main-content"
          tabIndex={-1}
          className="mx-auto max-w-6xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8 lg:py-8"
        >
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/modalcomanda" element={<ModalComandaDemo />} />
            <Route path="/documentacao" element={<DocumentationRoute />} />
            <Route path="/mesas" element={<MesasPage />} />
            <Route path="/mesas/:mesaId/comandas" element={<MesaComandasPage />} />
            <Route path="/mesas/:mesaId/comandas/:comandaId/pedidos/novo" element={<NovoPedidoPage />} />
            <Route path="/cardapio" element={<CardapioPage />} />
            <Route path="/mesas/:mesaId/comandas" element={<MesaComandasPage />} />
            <Route path="/mesas/:mesaId/comandas/:comandaId/pedidos/novo" element={<NovoPedidoPage />} />
            <Route path="/comandas" element={<FechamentoComandaDemoPage />} />
            <Route path="/design-system" element={<DesignSystemPage />} />

            <Route element={<DashboardLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/cardapio" element={<CardapioPage />} />
              <Route path="/mesas" element={<MesasPage />} />
              <Route path="/pedidos" element={<PedidosPage />} />
            </Route>
          </Routes>
        </main>
      </div>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  )
}
