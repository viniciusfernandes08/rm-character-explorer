import { act, renderHook } from "@testing-library/react"
import { useApplyFilters } from "@/features/characters/ui/hooks/useApplyFilters"

const mockReplace = jest.fn()
let mockSearchParams = new URLSearchParams()

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
  }),
  useSearchParams: () => mockSearchParams,
}))

describe("useApplyFilters", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockSearchParams = new URLSearchParams(
      "status=alive&gender=male&species=human",
    )
  })

  it("deve retornar os filtros atuais da URL", () => {
    const { result } = renderHook(() => useApplyFilters())

    expect(result.current.status).toBe("alive")
    expect(result.current.gender).toBe("male")
    expect(result.current.species).toBe("human")
    expect(result.current.isOpen).toBe(false)
  })

  it("deve alternar o estado de abertura", () => {
    const { result } = renderHook(() => useApplyFilters())

    act(() => {
      result.current.toggleOpen()
    })

    expect(result.current.isOpen).toBe(true)

    act(() => {
      result.current.toggleOpen()
    })

    expect(result.current.isOpen).toBe(false)
  })

  it("deve aplicar os filtros, voltar para a primeira página e fechar", () => {
    const { result } = renderHook(() => useApplyFilters())

    act(() => {
      result.current.toggleOpen()
      result.current.onApplyFilters({
        status: "alive",
        gender: "male",
        species: "human",
      })
    })

    expect(mockReplace).toHaveBeenCalledWith(
      "/?status=alive&gender=male&species=human&page=1",
    )
    expect(result.current.isOpen).toBe(false)
  })

  it("deve incluir apenas a página um quando nenhum filtro for selecionado", () => {
    const { result } = renderHook(() => useApplyFilters())

    act(() => {
      result.current.onApplyFilters({
        status: null,
        gender: null,
        species: null,
      })
    })

    expect(mockReplace).toHaveBeenCalledWith("/?page=1")
    expect(result.current.isOpen).toBe(false)
  })

  it("deve limpar os filtros e fechar", () => {
    const { result } = renderHook(() => useApplyFilters())

    act(() => {
      result.current.toggleOpen()
      result.current.cleanFilters()
    })

    expect(mockReplace).toHaveBeenCalledWith("/")
    expect(result.current.isOpen).toBe(false)
  })
})
