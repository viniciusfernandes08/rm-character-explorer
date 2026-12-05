import { render, screen } from "@testing-library/react"
import { CharacterHeader } from "@/features/characters/ui/components/CharacterHeader"

describe("CharacterHeader", () => {
  it("deve exibir a imagem e o título da aplicação", () => {
    render(<CharacterHeader />)

    expect(screen.getByAltText("Rick and Morty")).toBeInTheDocument()
    expect(
      screen.getByRole("heading", { name: "Character Explorer" }),
    ).toBeInTheDocument()
  })
})
