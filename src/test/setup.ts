import '@testing-library/jest-dom/vitest'
import { configure as configureDom } from '@testing-library/dom'
import { cleanup, getConfig } from '@testing-library/react/pure'
import { afterEach } from 'vitest'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

// React Testing Library e user-event resolvem versões diferentes de @testing-library/dom.
// Compartilhar os wrappers mantém os eventos e atualizações assíncronas dentro de act().
const { eventWrapper, asyncWrapper, unstable_advanceTimersWrapper } = getConfig()
configureDom({ eventWrapper, asyncWrapper, unstable_advanceTimersWrapper })

afterEach(cleanup)
