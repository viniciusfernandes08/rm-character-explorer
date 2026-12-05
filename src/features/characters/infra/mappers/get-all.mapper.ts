import { CharactersResponseDTO } from "@/features/characters/infra/dtos/characters.response.dto"
import { CharactersEntity } from "@/features/characters/domain/entities/characters.entity"

export const getAllMapper = {
  toDomain: (dto: CharactersResponseDTO): CharactersEntity => {
    return {
      info: dto.info,
      results: dto.results.map((character) => ({
        id: character.id,
        name: character.name,
          image: character.image,
          species: character.species,
      }))
    }
  }
}