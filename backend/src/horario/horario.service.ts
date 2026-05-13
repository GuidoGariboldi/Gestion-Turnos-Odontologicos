import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Horario } from './entities/horario.entity';
import { CrearHorarioDto } from './dto/crear-horario.dto';

@Injectable()
export class HorarioService {
    constructor(
        @InjectRepository(Horario)
        private readonly horarioRepository: Repository<Horario>,
    ) {}

    // Obtener horarios de un usuario
    async obtenerPorUsuario(idUsuario: number): Promise<Horario[]> {
        return this.horarioRepository.find({
            where: { usuario: { id: idUsuario } },
            relations: ['usuario'],
        });
    }

    // Guardar o actualizar horario de un día
    async guardar(idUsuario: number, dto: CrearHorarioDto): Promise<Horario> {
        const existente = await this.horarioRepository.findOne({
            where: {
                usuario: { id: idUsuario },
                dia_semana: dto.dia_semana,
            },
        });

        if (existente) {
            Object.assign(existente, dto);
            return this.horarioRepository.save(existente);
        }

        const horario = this.horarioRepository.create({
            ...dto,
            usuario: { id: idUsuario },
        });
        return this.horarioRepository.save(horario);
    }

    // Obtener horarios disponibles de un usuario en un día especifico
    async obtenerDisponibles(idUsuario: number, fecha: string): Promise<string[]> {
        const dias = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
        const [year, month, day] = fecha.split('-').map(Number);
        const diaSemana = dias[new Date(year, month - 1, day).getDay()];

        const horario = await this.horarioRepository.findOne({
            where: {
                usuario: { id: idUsuario },
                dia_semana: diaSemana,
            },
        });

        if (!horario) return [];

        const slots: string[] = [];

        if (horario.hora_inicio_manana && horario.hora_fin_manana) {
            slots.push(...this.generarSlots(horario.hora_inicio_manana, horario.hora_fin_manana));
        }

        if (horario.hora_inicio_tarde && horario.hora_fin_tarde) {
            slots.push(...this.generarSlots(horario.hora_inicio_tarde, horario.hora_fin_tarde));
        }

        return slots;
    }

    private generarSlots(inicio: string, fin: string): string[] {
        const slots: string[] = [];
        const [hInicio, mInicio] = inicio.split(':').map(Number);
        const [hFin, mFin] = fin.split(':').map(Number);

        let minutos = hInicio * 60 + mInicio;
        const finMinutos = hFin * 60 + mFin;

        while (minutos < finMinutos) {
            const h = Math.floor(minutos / 60).toString().padStart(2, '0');
            const m = (minutos % 60).toString().padStart(2, '0');
            slots.push(`${h}:${m}`);
            minutos += 30;
        }

        return slots;
    }
}