import { IsString, IsNotEmpty, IsOptional, IsDateString } from 'class-validator';

export class CrearTurnoDto {
    @IsNotEmpty()
    id_paciente!: number;

    @IsNotEmpty()
    id_usuario!: number;

    @IsDateString()
    @IsNotEmpty()
    fecha!: string;

    @IsString()
    @IsNotEmpty()
    hora!: string;

    @IsString()
    @IsOptional()
    motivo?: string;

    @IsString()
    @IsOptional()
    estado?: string;

    @IsString()
    @IsOptional()
    asistencia?: string;
}