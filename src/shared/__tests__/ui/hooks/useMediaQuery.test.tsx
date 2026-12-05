import { act, renderHook } from "@testing-library/react"
import { useMediaQuery } from "@/shared/ui/hooks/useMediaQuery"

describe("useMediaQuery", () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(
    window,
    "matchMedia",
  )

  afterEach(() => {
    if (originalMatchMedia) {
      Object.defineProperty(window, "matchMedia", originalMatchMedia)
    } else {
      Reflect.deleteProperty(window, "matchMedia")
    }
  })

  it("deve retornar o estado inicial e atualizar quando a media query mudar", () => {
    const query = "(min-width: 640px)"
    const handlers: Array<(event: MediaQueryListEvent) => void> = []
    const mediaQueryList = {
      matches: true,
      addEventListener: jest.fn(
        (_event: string, handler: (event: MediaQueryListEvent) => void) => {
          handlers.push(handler)
        },
      ),
      removeEventListener: jest.fn(),
    } as unknown as MediaQueryList
    const matchMedia = jest.fn(() => mediaQueryList)
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: matchMedia,
    })

    const { result, unmount } = renderHook(() => useMediaQuery(query))

    expect(result.current).toBe(true)
    expect(matchMedia).toHaveBeenCalledWith(query)
    expect(mediaQueryList.addEventListener).toHaveBeenCalledWith(
      "change",
      handlers[0],
    )

    act(() => {
      handlers[0]({ matches: false } as MediaQueryListEvent)
    })

    expect(result.current).toBe(false)

    unmount()

    expect(mediaQueryList.removeEventListener).toHaveBeenCalledWith(
      "change",
      handlers[0],
    )
  })

  it("deve iniciar como false quando a media query não corresponde", () => {
    const mediaQueryList = {
      matches: false,
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
    } as unknown as MediaQueryList
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: jest.fn(() => mediaQueryList),
    })

    const { result } = renderHook(() => useMediaQuery("(min-width: 640px)"))

    expect(result.current).toBe(false)
  })
})
