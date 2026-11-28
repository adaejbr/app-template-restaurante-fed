import type * as domMatchers from '@testing-library/jest-dom/matchers'
import 'vitest'

type MatcherArguments<Matcher> = Matcher extends (
  received: unknown,
  ...args: infer Arguments
) => unknown
  ? Arguments
  : never

type DomMatchers<Result> = {
  [Name in keyof typeof domMatchers]: (
    ...args: MatcherArguments<(typeof domMatchers)[Name]>
  ) => Result
}

// O Vitest 5 exporta Matchers diretamente; jest-dom amplia @vitest/expect.
declare module 'vitest' {
  interface Matchers<
    R extends void | Promise<void> = void | Promise<void>,
    T = unknown
  > extends DomMatchers<R> {}
}
