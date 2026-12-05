import { ReactNode } from "react"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { FiltersOptions } from "@/features/characters"
import { SheetFilters } from "@/features/characters/ui/components/SheetFilters"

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

describe("SheetFilters", () => {
  const defaultProps = {
    isOpen: true,
    toggleOpen: jest.fn(),
    cleanFilters: jest.fn(),
    onApplyFilters: jest.fn(),
    statusSelected: "alive",
    genderSelected: "male",
    specieSelected: "human",
  }

  beforeEach(() => {
    jest.clearAllMocks()
  })

  it("deve alternar as opções e aplicar os filtros selecionados", async () => {
    const user = userEvent.setup()
    render(<SheetFilters {...defaultProps} />)

    expect(screen.getByRole("button", { name: "Alive" })).toHaveClass(
      "bg-blue-500",
    )
    expect(screen.getByRole("button", { name: "Dead" })).toHaveClass(
      "bg-gray-300",
    )

    await user.click(screen.getByRole("button", { name: "Alive" }))
    await user.click(screen.getByRole("button", { name: "Dead" }))
    await user.click(screen.getByRole("button", { name: "Female" }))
    await user.click(screen.getByRole("button", { name: "Female" }))
    await user.click(screen.getByRole("button", { name: "Human" }))
    await user.click(screen.getByRole("button", { name: "Alien" }))
    await user.click(screen.getByRole("button", { name: "Filtrar" }))

    expect(defaultProps.onApplyFilters).toHaveBeenCalledWith({
      status: "dead",
      gender: null,
      species: "alien",
    } satisfies FiltersOptions)
  })

  it("deve chamar a ação de limpar filtros", async () => {
    const user = userEvent.setup()
    render(<SheetFilters {...defaultProps} />)

    await user.click(screen.getByRole("button", { name: "Limpar" }))

    expect(defaultProps.cleanFilters).toHaveBeenCalledTimes(1)
  })
})
