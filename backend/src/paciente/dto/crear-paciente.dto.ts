import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsArray } from 'class-validator';

export class CrearPacienteDto {
    @IsString()
    @IsNotEmpty()
    nombre!: string;

    @IsString()
    @IsNotEmpty()
    apellido!: string;

    @IsString()
    @IsNotEmpty()
    dni!: string;

    @IsString()
    @IsOptional()
    telefono?: string;

    @IsString()
    @IsOptional()
    obra_social?: string;

    @IsOptional()
    fecha_nacimiento?: Date;

    @IsBoolean()
    @IsOptional()
    compartido?: boolean;

    @IsArray()
    @IsOptional()
    usuariosCompartidos?: number[];
}