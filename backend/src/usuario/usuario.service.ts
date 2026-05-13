import { Injectable, NotFoundException, ConflictException, UnauthorizedException } from '@nestjs/common';
import { CrearUsuarioDto } from './dto/crear-usuario.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Usuario } from './entities/usuario.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsuarioService {
    constructor(
        @InjectRepository(Usuario)
        private readonly usuarioRepository: Repository<Usuario>,
    ) {}
  // Crear usuario
        async crearUsuario(datos: CrearUsuarioDto): Promise<Usuario> {
            const existe = await this.usuarioRepository.findOne({ where: { email: datos.email } });
            if (existe) {
            throw new ConflictException('Ya existe un usuario con ese email');
        }
        const hash = await bcrypt.hash(datos.password, 10);
        const usuario = this.usuarioRepository.create({ ...datos, password: hash });
        return this.usuarioRepository.save(usuario);
    }
  // Obtener todos
        async obtenerTodos(): Promise<Usuario[]> {
            return this.usuarioRepository.find();
        }
  // Obtener por ID
        async obtenerUsuarioPorId(id: number): Promise<Usuario> {
            const usuario = await this.usuarioRepository.findOne({ where: { id } });
            if (!usuario) {
                throw new NotFoundException(`Usuario con id ${id} no encontrado`);
            }
            return usuario;
        }
  // Actualizar
        async actualizarUsuario(id: number, datos: Partial<Usuario>): Promise<Usuario> {
            const usuario = await this.obtenerUsuarioPorId(id);
            if (datos.password) {
                datos.password = await bcrypt.hash(datos.password, 10);
            }
            Object.assign(usuario, datos);
            return this.usuarioRepository.save(usuario);
        }
  // Eliminar
        async eliminarUsuario(id: number): Promise<{ mensaje: string }> {
            const usuario = await this.obtenerUsuarioPorId(id);
            await this.usuarioRepository.remove(usuario);
            return { mensaje: `Usuario con id ${id} eliminado correctamente` };
        }
  // Login
        async loginUsuario(email: string, password: string): Promise<Usuario> {
            const usuario = await this.usuarioRepository.findOne({ where: { email } });
            if (!usuario) {
                throw new UnauthorizedException('Credenciales incorrectas');
            }
            const passwordValida = await bcrypt.compare(password, usuario.password);
            if (!passwordValida) {
                throw new UnauthorizedException('Credenciales incorrectas');
            }
            return usuario;
        }
}