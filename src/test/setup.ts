import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react/pure'
import { afterEach } from 'vitest'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

afterEach(cleanup)
