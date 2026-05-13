import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Turno } from './entities/turno.entity';
import { HistorialTurnos } from './historial-turno/historial-turnos.entity';
import { CrearTurnoDto } from './dto/crear-turno.dto';
 
@Injectable()
export class TurnoService {
    constructor(
        @InjectRepository(Turno)
        private readonly turnoRepository: Repository<Turno>,
        @InjectRepository(HistorialTurnos)
        private readonly historialRepository: Repository<HistorialTurnos>,
    ) {}
 
    async crear(dto: CrearTurnoDto): Promise<Turno> {
        const existente = await this.turnoRepository.findOne({
            where: {
                usuario: { id: dto.id_usuario },
                fecha: dto.fecha,
                hora: dto.hora,
            },
        });
 
        if (existente) {
            throw new ConflictException('Ya existe un turno para ese dentista en esa fecha y hora');
        }
 
        const turno = this.turnoRepository.create({
            paciente: { id: dto.id_paciente },
            usuario: { id: dto.id_usuario },
            fecha: dto.fecha,
            hora: dto.hora,
            motivo: dto.motivo,
            estado: dto.estado || 'pendiente',
        });
 
        return this.turnoRepository.save(turno);
    }
 
    async obtenerTodos(idUsuario: number, rol: string): Promise<Turno[]> {
        if (rol === 'administrador') {
            return this.turnoRepository.find({
                relations: ['paciente', 'usuario'],
                order: { fecha: 'ASC', hora: 'ASC' },
            });
        }
        return this.turnoRepository.find({
            where: { usuario: { id: idUsuario } },
            relations: ['paciente', 'usuario'],
            order: { fecha: 'ASC', hora: 'ASC' },
        });
    }
 
    async obtenerPorPaciente(idPaciente: number): Promise<Turno[]> {
        return this.turnoRepository.find({
            where: { paciente: { id: idPaciente } },
            relations: ['paciente', 'usuario'],
            order: { fecha: 'ASC', hora: 'ASC' },
        });
    }
 
    async obtenerHistorialPorPaciente(idPaciente: number): Promise<HistorialTurnos[]> {
        return this.historialRepository.find({
            where: { paciente: { id: idPaciente } },
            relations: ['paciente', 'usuario'],
            order: { fecha: 'ASC', hora: 'ASC' },
        });
    }
 
    async obtenerPorId(id: number): Promise<Turno> {
        const turno = await this.turnoRepository.findOne({
            where: { id },
            relations: ['paciente', 'usuario'],
        });
        if (!turno) throw new NotFoundException(`Turno con id ${id} no encontrado`);
        return turno;
    }
 
    async actualizar(id: number, datos: Partial<Turno>): Promise<Turno> {
        const turno = await this.obtenerPorId(id);
        Object.assign(turno, datos);
        return this.turnoRepository.save(turno);
    }
 
    async cancelar(id: number): Promise<{ mensaje: string }> {
        const turno = await this.obtenerPorId(id);
 
        const historial = this.historialRepository.create({
            paciente: turno.paciente,
            usuario: turno.usuario,
            fecha: turno.fecha,
            hora: turno.hora,
            motivo: turno.motivo,
            estado: 'cancelado',
            asistencia: turno.asistencia,
        });
 
        await this.historialRepository.save(historial);
        await this.turnoRepository.remove(turno);
 
        return { mensaje: 'Turno cancelado y movido al historial' };
    }
 
    async eliminar(id: number): Promise<{ mensaje: string }> {
        const turno = await this.obtenerPorId(id);
        await this.turnoRepository.remove(turno);
        return { mensaje: 'Turno eliminado correctamente' };
    }
 
    async obtenerHorariosOcupados(idUsuario: number, fecha: string): Promise<string[]> {
        const turnos = await this.turnoRepository.find({
            where: {
                usuario: { id: idUsuario },
                fecha: fecha,
                estado: 'pendiente',
            },
        });
        return turnos.map(t => t.hora);
    }
 
    async eliminarVencidos(): Promise<void> {
        const ahora = new Date();
        const fecha = ahora.toISOString().split('T')[0];
        const hora = ahora.toTimeString().split(' ')[0];
 
        const turnos = await this.turnoRepository.find({
            where: { estado: 'pendiente' },
            relations: ['paciente', 'usuario'],
        });
 
        for (const turno of turnos) {
            if (turno.fecha < fecha || (turno.fecha === fecha && turno.hora < hora)) {
                const historial = this.historialRepository.create({
                    paciente: turno.paciente,
                    usuario: turno.usuario,
                    fecha: turno.fecha,
                    hora: turno.hora,
                    motivo: turno.motivo,
                    estado: 'completado',
                    asistencia: turno.asistencia,
                });
                await this.historialRepository.save(historial);
                await this.turnoRepository.remove(turno);
            }
        }
    }
 
    async obtenerEstadisticas(anio?: number): Promise<any> {
        const turnos = await this.turnoRepository.find({
            relations: ['usuario'],
        });
 
        const historial = await this.historialRepository.find({
            relations: ['usuario'],
        });
 
        const todos = [...turnos, ...historial];
 
        const añoFiltro = anio || new Date().getFullYear();
        const mesesNombres = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
        const mesesBase: Record<string, { mes: string; total: number }> = {};
        for (let i = 1; i <= 12; i++) {
            const key = `${añoFiltro}-${String(i).padStart(2, '0')}`;
            mesesBase[key] = { mes: mesesNombres[i - 1], total: 0 };
        }
 
        todos.forEach(t => {
            const key = t.fecha?.substring(0, 7);
            if (key && mesesBase[key]) {
                mesesBase[key].total += 1;
            }
        });
 
        const porDentista: Record<string, number> = {};
        todos.forEach(t => {
            const nombre = t.usuario?.nombre || 'Sin asignar';
            porDentista[nombre] = (porDentista[nombre] || 0) + 1;
        });
 
        const completados = historial.filter(t => t.estado === 'completado').length;
        const cancelados = historial.filter(t => t.estado === 'cancelado').length;
        const pendientes = turnos.filter(t => t.estado === 'pendiente').length;
 
        return {
            porMes: Object.values(mesesBase),
            porDentista: Object.entries(porDentista).map(([nombre, total]) => ({ nombre, total })),
            estados: [
                { nombre: 'Completados', valor: completados },
                { nombre: 'Cancelados', valor: cancelados },
                { nombre: 'Pendientes', valor: pendientes },
            ],
            totales: {
                turnos: turnos.length,
                historial: historial.length,
                todos: todos.length,
            },
        };
    }
 
    async obtenerEstadosPorUsuario(idUsuario?: number): Promise<any> {
        const turnos = await this.turnoRepository.find({
            relations: ['usuario'],
        });
 
        const historial = await this.historialRepository.find({
            relations: ['usuario'],
        });
 
        const turnosFiltrados = idUsuario
            ? turnos.filter(t => t.usuario?.id === idUsuario)
            : turnos;
        const historialFiltrado = idUsuario
            ? historial.filter(t => t.usuario?.id === idUsuario)
            : historial;
 
        const completados = historialFiltrado.filter(t => t.estado === 'completado').length;
        const cancelados = historialFiltrado.filter(t => t.estado === 'cancelado').length;
        const pendientes = turnosFiltrados.filter(t => t.estado === 'pendiente').length;
 
        return [
            { nombre: 'Completados', valor: completados },
            { nombre: 'Cancelados', valor: cancelados },
            { nombre: 'Pendientes', valor: pendientes },
        ];
    }
}