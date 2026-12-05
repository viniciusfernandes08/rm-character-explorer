import { CharacterEntity } from "./character.entity"
import { InfoEntity } from "./info.entity"

export interface CharactersEntity {
  info: InfoEntity
  results: CharacterEntity[]
}