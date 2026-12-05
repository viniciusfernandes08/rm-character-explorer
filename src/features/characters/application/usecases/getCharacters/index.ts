import { CharactersRepository } from "@/features/characters/domain/repositories/characters.repository"

type QueryParams = Record<string, string | number | boolean >

export async function getCharacters(
  repository: CharactersRepository,
  queryParams?: QueryParams
) {
  return repository.getAll(queryParams)
}