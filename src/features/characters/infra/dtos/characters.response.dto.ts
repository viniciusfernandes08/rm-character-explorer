import { CharacterDTO } from "./character.dto"
import { InfoDTO } from "./info.dto"

export interface CharactersResponseDTO {
  info: InfoDTO
  results: CharacterDTO[]
}