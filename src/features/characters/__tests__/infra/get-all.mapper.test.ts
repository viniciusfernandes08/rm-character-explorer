import { CharactersResponseDTO } from "@/features/characters/infra/dtos/characters.response.dto"
import { getAllMapper } from "@/features/characters/infra/mappers/get-all.mapper"

describe("getAllMapper", () => {
  it("deve mapear a resposta da API para a entidade de personagens", () => {
    const response: CharactersResponseDTO = {
      info: {
        count: 1,
        pages: 1,
        next: null,
        prev: null,
      },
      results: [
        {
          id: 1,
          name: "Rick Sanchez",
          status: "Alive",
          species: "Human",
          type: "",
          gender: "Male",
          origin: { name: "Earth", url: "https://example.com/earth" },
          location: { name: "Earth", url: "https://example.com/earth" },
          image: "https://example.com/rick.png",
          episode: ["https://example.com/episode/1"],
          url: "https://example.com/character/1",
          created: "2017-11-04T18:48:46.250Z",
        },
      ],
    }

    expect(getAllMapper.toDomain(response)).toEqual({
      info: response.info,
      results: [
        {
          id: 1,
          name: "Rick Sanchez",
          image: "https://example.com/rick.png",
          species: "Human",
        },
      ],
    })
  })

  it("deve preservar a informação de paginação quando não há personagens", () => {
    const response: CharactersResponseDTO = {
      info: {
        count: 0,
        pages: 0,
        next: null,
        prev: null,
      },
      results: [],
    }

    expect(getAllMapper.toDomain(response)).toEqual({
      info: response.info,
      results: [],
    })
  })
})
