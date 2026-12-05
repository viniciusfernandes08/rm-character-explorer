import { ReactNode } from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Filters } from "@/features/characters/ui/components/Filters"

const mockReplace = jest.fn()

jest.mock("next/navigation", () => ({
  useRouter: () => ({ replace: mockReplace }),
  useSearchParams: () => new URLSearchParams("status=alive"),
}))

jest.mock("@/shared/ui/components/Sheet", () => ({
  Sheet: ({
    isOpen,
    children,
    title,
  }: {
    isOpen: boolean
    children: ReactNode
    title: string
  }) =>
    isOpen ? (
      <div role="dialog" aria-label={title}>
        {children}
      </div>
    ) : null,
}))

describe("Filters", () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("deve abrir os filtros e limpar a seleção", async () => {
    const user = userEvent.setup()
    const { container } = render(<Filters className="custom-class" />)

    expect(container.querySelector("aside")).toHaveClass("custom-class")

    await user.click(screen.getByRole("button", { name: "Filtros" }))
    expect(screen.getByRole("dialog", { name: "Filtros" })).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Limpar" }))

    expect(mockReplace).toHaveBeenCalledWith("/")
    expect(screen.queryByRole("dialog", { name: "Filtros" })).not.toBeInTheDocument()
  })
})
