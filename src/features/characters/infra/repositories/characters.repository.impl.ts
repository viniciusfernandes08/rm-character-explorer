import { httpRequest } from "@/shared/lib/httpRequest";
import { CharactersRepository } from "@/features/characters/domain/repositories/characters.repository";
import { CharactersResponseDTO } from "../dtos/CharactersResponseDTO";

type QueryParams = Record<string, string | number | boolean>

export class CharactersRepositoryImpl implements CharactersRepository {
  async getAll(queryParams?: QueryParams): Promise<CharactersResponseDTO> {
    return httpRequest.get<CharactersResponseDTO>('character', queryParams)
  }
}