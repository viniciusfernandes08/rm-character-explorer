import { render } from "@testing-library/react"
import { Skeleton } from "@/features/characters/ui/components/CharactersList/skeleton"

describe("Skeleton", () => {
  it("deve renderizar a quantidade solicitada de placeholders", () => {
    const { container } = render(<Skeleton length={3} />)

    expect(container.querySelectorAll("section > div")).toHaveLength(3)
    expect(container.querySelectorAll(".animate-pulse")).toHaveLength(6)
  })

  it("não deve renderizar placeholders com comprimento zero", () => {
    const { container } = render(<Skeleton length={0} />)

    expect(container.querySelectorAll("section > div")).toHaveLength(0)
  })
})
