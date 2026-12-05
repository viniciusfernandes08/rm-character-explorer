import { getCharactersUseCase } from '@/features/characters/application'
import { CharactersRepository } from "@/features/characters/domain/repositories/characters.repository";

describe('getCharacters', () => {
  it('deve retornar a lista de personagens', async () => {
    const mockResponse = {
      info: {
        count: 1,
        pages: 1
      },
      results: [
        {
          id: 1,
          name: 'Rick Sanchez',
          image: 'https://rick.com/image.png',
          species: 'Human'
        },
      ]
    }

    const repository: CharactersRepository = {
      getAll: jest.fn().mockResolvedValue(mockResponse)
    }

    const result = await getCharactersUseCase(repository)

    expect(repository.getAll).toHaveBeenCalledTimes(1)
    expect(result).toEqual(mockResponse)
  })

  it('deve chamar o repository com filtros', async () => {
    const mockResponse = {
      info: {
        count: 0,
        pages: 0
      },
      results: []
    }

    const repository: CharactersRepository = {
      getAll: jest.fn().mockResolvedValue(mockResponse)
    }

    const filters = {
      page: 2,
      status: 'alive'
    }

    await getCharactersUseCase(repository, filters)

    expect(repository.getAll).toHaveBeenCalledWith(filters)
  })

  it('deve propagar o erro do repository', async () => {
    const repository: CharactersRepository = {
      getAll: jest.fn().mockRejectedValue(new Error('Erro ao buscar personagens'))
    }

    await expect(getCharactersUseCase(repository)).rejects.toThrow('Erro ao buscar personagens')
  })
})