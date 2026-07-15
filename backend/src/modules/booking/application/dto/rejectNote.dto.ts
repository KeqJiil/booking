import { IsDefined, IsString, ValidateIf } from 'class-validator';

export class RejectNoteDto {
  @IsDefined()
  @ValidateIf((object, value) => value !== null)
  @IsString()
  note: string | null;
}
