import {IsInt, IsEmail, IsString, IsNumber} from "class-validator";

export class CrearUsuarioDto {
    @IsString()
    nombre: string;
    @IsEmail()
    email: string;
    @IsString()
    password: string;
    @IsString()
    rol: string;
}