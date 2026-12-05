/** @jest-environment node */

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useState: (initializer: () => boolean) => [initializer(), jest.fn()],
  useEffect: (effect: () => void | (() => void)) => {
    effect()
  },
}))

import { useMediaQuery } from "@/shared/ui/hooks/useMediaQuery"

describe("useMediaQuery server rendering", () => {
  it("deve retornar false e pular o efeito sem window", () => {
    expect(useMediaQuery("(min-width: 640px)")).toBe(false)
  })
})
