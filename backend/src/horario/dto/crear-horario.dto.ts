import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class CrearHorarioDto {
    @IsString()
    @IsNotEmpty()
    dia_semana!: string;

    @IsString()
    @IsOptional()
    hora_inicio_manana?: string;

    @IsString()
    @IsOptional()
    hora_fin_manana?: string;

    @IsString()
    @IsOptional()
    hora_inicio_tarde?: string;

    @IsString()
    @IsOptional()
    hora_fin_tarde?: string;
}