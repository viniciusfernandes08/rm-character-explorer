import { httpRequest } from "@/shared/lib/httpRequest";
import { CharactersRepository } from "@/features/characters/domain/repositories/characters.repository";
import { CharactersResponseDTO } from "../dtos/characters.response.dto";
import { CharactersEntity } from "@/features/characters/domain/entities/characters.entity";
import { getAllMapper } from "../mappers/get-all.mapper";

type QueryParams = Record<string, string | number | boolean>

export class CharactersRepositoryImpl implements CharactersRepository {
  async getAll(queryParams?: QueryParams): Promise<CharactersEntity> {
    const response = await httpRequest.get<CharactersResponseDTO>('character', queryParams);
    return getAllMapper.toDomain(response);
  }
}

export const charactersRepositoryImpl = new CharactersRepositoryImpl();