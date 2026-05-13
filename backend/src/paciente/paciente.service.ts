import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Paciente } from './entities/paciente.entity';
import { CrearPacienteDto } from './dto/crear-paciente.dto';
import { Usuario } from '../usuario/entities/usuario.entity';

@Injectable()
export class PacienteService {
    constructor(
        @InjectRepository(Paciente)
        private readonly pacienteRepository: Repository<Paciente>,
    ) {}

    // Crear paciente asignado al usuario logueado
    async crear(dto: CrearPacienteDto, idUsuario: number): Promise<Paciente> {
        const { usuariosCompartidos, ...datosPaciente } = dto;
        const paciente = this.pacienteRepository.create({
            ...datosPaciente,
            usuario: { id: idUsuario } as Usuario,
        });
        if (dto.compartido && usuariosCompartidos && usuariosCompartidos.length > 0) {
            paciente.usuariosCompartidos = usuariosCompartidos.map(id => ({ id } as Usuario));
        }
        return this.pacienteRepository.save(paciente);
    }

    // Obtener pacientes del usuario + los compartidos con él
    async obtenerTodos(idUsuario: number, rol: string): Promise<Paciente[]> {
        if (rol === 'administrador') {
            return this.pacienteRepository.find({ 
                relations: ['usuario', 'usuariosCompartidos'] 
            });
        }
        return this.pacienteRepository.find({
            where: [
                { usuario: { id: idUsuario } },
                { usuariosCompartidos: { id: idUsuario } }, // solo compartidos CON este usuario
            ],
            relations: ['usuario', 'usuariosCompartidos'],
        });
    }

    // Buscar paciente por nombre, apellido o DNI
    async buscar(query: string, idUsuario: number, rol: string): Promise<Paciente[]> {
        const todos = await this.obtenerTodos(idUsuario, rol);
        const q = query.toLowerCase();
        return todos.filter(p =>
            p.nombre.toLowerCase().includes(q) ||
            p.apellido.toLowerCase().includes(q) ||
            p.dni.includes(q)
        );
    }

    // Obtener por ID
    async obtenerPorId(id: number): Promise<Paciente> {
        const paciente = await this.pacienteRepository.findOne({ where: { id }, relations: ['usuario'] });
        if (!paciente) throw new NotFoundException(`Paciente con id ${id} no encontrado`);
        return paciente;
    }

    // Actualizar
    async actualizar(id: number, datos: Partial<Paciente>): Promise<Paciente> {
        const paciente = await this.obtenerPorId(id);
        Object.assign(paciente, datos);
        return this.pacienteRepository.save(paciente);
    }

    // Eliminar
    async eliminar(id: number): Promise<{ mensaje: string }> {
        const paciente = await this.obtenerPorId(id);
        await this.pacienteRepository.remove(paciente);
        return { mensaje: `Paciente eliminado correctamente` };
    }

    // Compartir/descompartir
    async compartir(id: number, compartido: boolean): Promise<Paciente> {
        const paciente = await this.obtenerPorId(id);
        paciente.compartido = compartido;
        return this.pacienteRepository.save(paciente);
    }
}