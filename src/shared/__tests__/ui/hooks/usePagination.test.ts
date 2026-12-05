import { usePagination } from "@/shared/ui"
import { act, renderHook } from "@testing-library/react"

const mockReplace = jest.fn()
const mockPrefetch = jest.fn()
let mockSearchParams = new URLSearchParams("page=2&status=alive")

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    prefetch: mockPrefetch
  }),
  useSearchParams: () => mockSearchParams
}))

describe('usePagination', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockSearchParams = new URLSearchParams("page=2&status=alive")
  })

  it('deve ler a página atual e preservar os parâmetros ao navegar', () => {
    const { result } = renderHook(() => usePagination(10))

    expect(result.current.currentPage).toBe(2)

    act(() => {
      result.current.goNextPage()
    })

    expect(mockReplace).toHaveBeenCalledWith("?page=3&status=alive")
  })

  it('deve navegar para as páginas anterior, inicial e final', () => {
    const { result } = renderHook(() => usePagination(10))

    act(() => {
      result.current.goPrevPage()
      result.current.goFirstPage()
      result.current.goLastPage()
    })

    expect(mockReplace).toHaveBeenNthCalledWith(1, "?page=1&status=alive")
    expect(mockReplace).toHaveBeenNthCalledWith(2, "?page=1&status=alive")
    expect(mockReplace).toHaveBeenNthCalledWith(3, "?page=10&status=alive")
  })

  it('deve assumir a primeira página e não fazer prefetch na última página', () => {
    mockSearchParams = new URLSearchParams("status=alive")

    const { result } = renderHook(() => usePagination(1))

    expect(result.current.currentPage).toBe(1)
    expect(mockPrefetch).not.toHaveBeenCalled()
  })

  it('deve fazer prefetch da próxima página quando ainda há páginas', () => {
    renderHook(() => usePagination(10))

    expect(mockPrefetch).toHaveBeenCalledWith("?page=3&status=alive")
  })
})