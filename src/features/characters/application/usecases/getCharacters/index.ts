import { CharactersRepository } from "@/features/characters/domain/repositories/characters.repository"

type QueryParams = Record<string, string | number | boolean >

export async function getCharactersUseCase(
  repository: CharactersRepository,
  queryParams?: QueryParams
) {
  return repository.getAll(queryParams)
}