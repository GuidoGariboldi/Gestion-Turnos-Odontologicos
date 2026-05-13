import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsuarioService } from '../usuario/usuario.service';

@Injectable()
export class AuthService {
    constructor(
        private readonly usuarioService: UsuarioService,
        private readonly jwtService: JwtService,
    ) {}

    async login(email: string, password: string) {
        const usuario = await this.usuarioService.loginUsuario(email, password);

        const payload = {
            sub: usuario.id,
            nombre: usuario.nombre,
            rol: usuario.rol,
        };

        return {
            accessToken: this.jwtService.sign(payload),
            nombre: usuario.nombre,
            rol: usuario.rol,
        };
    }
}