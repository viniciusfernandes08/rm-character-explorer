import { render, screen } from "@testing-library/react"
import { CharactersEntity } from "@/features/characters/domain/entities/characters.entity"
import { getCharactersUseCase } from "@/features/characters/application/usecases/getCharacters"
import { CharactersList } from "@/features/characters/ui/components/CharactersList"

jest.mock("@/features/characters/application/usecases/getCharacters", () => ({
  getCharactersUseCase: jest.fn(),
}))

jest.mock("@/shared", () => ({
  PaginationControls: ({ lastPage }: { lastPage: number }) => (
    <div data-testid="pagination-controls">{lastPage}</div>
  ),
}))

jest.mock("@/features/characters/ui/components/Filters", () => ({
  Filters: () => <div data-testid="filters" />,
}))

describe("CharactersList", () => {
  it("deve buscar e renderizar personagens com os filtros e paginação", async () => {
    const characters: CharactersEntity = {
      info: {
        count: 2,
        pages: 3,
        next: "https://example.com/character?page=2",
        prev: null,
      },
      results: [
        {
          id: 1,
          name: "Rick Sanchez",
          image: "https://example.com/rick.png",
          species: "Human",
        },
        {
          id: 2,
          name: "Morty Smith",
          image: "https://example.com/morty.png",
          species: "Human",
        },
      ],
    }
    const getCharacters = jest.mocked(getCharactersUseCase)
    getCharacters.mockResolvedValue(characters)

    const element = await CharactersList({
      page: 2,
      status: "alive",
      gender: "male",
      species: "human",
    })
    render(element)

    expect(getCharacters).toHaveBeenCalledWith(
      expect.any(Object),
      { page: 2, status: "alive", gender: "male", species: "human" },
    )
    expect(screen.getByText("Rick Sanchez")).toBeInTheDocument()
    expect(screen.getByText("Morty Smith")).toBeInTheDocument()
    expect(screen.getByTestId("filters")).toBeInTheDocument()
    expect(screen.getByTestId("pagination-controls")).toHaveTextContent("3")
  })
})
