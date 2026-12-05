import { CharactersResponseDTO } from "@/features/characters/infra/dtos/characters.response.dto"
import { CharactersRepositoryImpl } from "@/features/characters/infra/repositories/characters.repository.impl"
import { httpRequest } from "@/shared/lib/httpRequest"

describe("CharactersRepositoryImpl", () => {
  const repository = new CharactersRepositoryImpl()

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it("deve buscar os personagens e retornar os dados mapeados", async () => {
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
    const getSpy = jest
      .spyOn(httpRequest, "get")
      .mockImplementation(async <T>() => response as T)

    const result = await repository.getAll({ page: 2, species: "Human" })

    expect(getSpy).toHaveBeenCalledWith("character", {
      page: 2,
      species: "Human",
    })
    expect(result).toEqual({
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

  it("deve buscar sem filtros quando não forem informados", async () => {
    const response: CharactersResponseDTO = {
      info: {
        count: 0,
        pages: 0,
        next: null,
        prev: null,
      },
      results: [],
    }
    const getSpy = jest
      .spyOn(httpRequest, "get")
      .mockImplementation(async <T>() => response as T)

    await repository.getAll()

    expect(getSpy).toHaveBeenCalledWith("character", undefined)
  })

  it("deve propagar erros da requisição", async () => {
    const error = new Error("Falha ao buscar personagens")
    jest.spyOn(httpRequest, "get").mockRejectedValue(error)

    await expect(repository.getAll()).rejects.toBe(error)
  })
})
