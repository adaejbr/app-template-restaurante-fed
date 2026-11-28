import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react/pure'
import { afterEach } from 'vitest'

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })

// jsdom não implementa os métodos do dialog nativo.
if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
  }
}

afterEach(cleanup)
