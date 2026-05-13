import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { HistorialClinico } from './entities/historial-clinico.entity';

@Injectable()
export class HistorialClinicoService {
    constructor(
        @InjectRepository(HistorialClinico)
        private readonly historialRepository: Repository<HistorialClinico>,
    ) {}

    async obtenerPorPaciente(idPaciente: number): Promise<HistorialClinico | null> {
        return this.historialRepository.findOne({
            where: { paciente: { id: idPaciente } },
            relations: ['paciente'],
        });
    }

    async crear(idPaciente: number, datos: Partial<HistorialClinico>): Promise<HistorialClinico> {
        const historial = this.historialRepository.create({
            ...datos,
            paciente: { id: idPaciente },
        });
        return this.historialRepository.save(historial);
    }

    async actualizar(idPaciente: number, datos: Partial<HistorialClinico>): Promise<HistorialClinico> {
        const historial = await this.obtenerPorPaciente(idPaciente);
        if (!historial) throw new NotFoundException('Historial clínico no encontrado');
        Object.assign(historial, datos);
        return this.historialRepository.save(historial);
    }
}