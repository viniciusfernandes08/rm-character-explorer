import { CharactersEntity } from "@/features/characters/domain/entities/characters.entity";

type QueryParams = Record<string, string | number | boolean>

export interface CharactersRepository {
  getAll(queryParams?: QueryParams): Promise<CharactersEntity>
}