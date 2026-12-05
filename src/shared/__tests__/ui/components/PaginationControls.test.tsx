import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { PaginationControls } from "@/shared/ui/components"

const mockReplace = jest.fn()
const mockPrefetch = jest.fn()
let mockSearchParams = new URLSearchParams("page=2")

jest.mock("next/navigation", () => ({
  useRouter: () => ({
    replace: mockReplace,
    prefetch: mockPrefetch,
  }),
  useSearchParams: () => mockSearchParams,
}))

describe("PaginationControls", () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockSearchParams = new URLSearchParams("page=2")
  })

  it("deve exibir a página atual e habilitar a navegação no meio da paginação", async () => {
    const user = userEvent.setup()
    const { container } = render(
      <PaginationControls lastPage={3} className="custom-class" />,
    )
    const firstPage = screen.getByRole("button", {
      name: "Ir para a primeira página",
    })
    const previousPage = screen.getByRole("button", {
      name: "Ir para a página anterior",
    })
    const nextPage = screen.getByRole("button", {
      name: "Ir para a próxima página",
    })
    const lastPage = screen.getByRole("button", {
      name: "Ir para a última página",
    })

    expect(screen.getByText("Página atual: 2")).toBeInTheDocument()
    expect(container.firstChild).toHaveClass("custom-class")
    expect(firstPage).toBeEnabled()
    expect(previousPage).toBeEnabled()
    expect(nextPage).toBeEnabled()
    expect(lastPage).toBeEnabled()

    await user.click(firstPage)
    await user.click(previousPage)
    await user.click(nextPage)
    await user.click(lastPage)

    expect(mockReplace).toHaveBeenNthCalledWith(1, "?page=1")
    expect(mockReplace).toHaveBeenNthCalledWith(2, "?page=1")
    expect(mockReplace).toHaveBeenNthCalledWith(3, "?page=3")
    expect(mockReplace).toHaveBeenNthCalledWith(4, "?page=3")
  })

  it("deve desabilitar os controles de retorno na primeira página", () => {
    mockSearchParams = new URLSearchParams("page=1")

    render(<PaginationControls lastPage={3} />)

    expect(
      screen.getByRole("button", { name: "Ir para a primeira página" }),
    ).toBeDisabled()
    expect(
      screen.getByRole("button", { name: "Ir para a página anterior" }),
    ).toBeDisabled()
    expect(
      screen.getByRole("button", { name: "Ir para a próxima página" }),
    ).toBeEnabled()
    expect(
      screen.getByRole("button", { name: "Ir para a última página" }),
    ).toBeEnabled()
  })

  it("deve desabilitar os controles de avanço na última página", () => {
    mockSearchParams = new URLSearchParams("page=3")

    render(<PaginationControls lastPage={3} />)

    expect(
      screen.getByRole("button", { name: "Ir para a primeira página" }),
    ).toBeEnabled()
    expect(
      screen.getByRole("button", { name: "Ir para a página anterior" }),
    ).toBeEnabled()
    expect(
      screen.getByRole("button", { name: "Ir para a próxima página" }),
    ).toBeDisabled()
    expect(
      screen.getByRole("button", { name: "Ir para a última página" }),
    ).toBeDisabled()
  })
})
