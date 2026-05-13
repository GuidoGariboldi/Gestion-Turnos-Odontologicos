import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { TurnoService } from './turno.service';
import { CrearTurnoDto } from './dto/crear-turno.dto';
import { Turno } from './entities/turno.entity';
 
@UseGuards(AuthGuard('jwt'))
@Controller('turno')
export class TurnoController {
    constructor(private readonly turnoService: TurnoService) {}
 
    @Post()
    crear(@Body() dto: CrearTurnoDto) {
        return this.turnoService.crear(dto);
    }
 
    @Get()
    obtenerTodos(@Request() req) {
        return this.turnoService.obtenerTodos(req.user.id, req.user.rol);
    }
 
    @Get('estadisticas/estados')
    obtenerEstadosPorUsuario(@Query('idUsuario') idUsuario?: string) {
        return this.turnoService.obtenerEstadosPorUsuario(
            idUsuario ? Number(idUsuario) : undefined,
        );
    }
 
    @Get('estadisticas')
    obtenerEstadisticas(@Query('anio') anio?: string) {
        return this.turnoService.obtenerEstadisticas(
            anio ? Number(anio) : undefined,
        );
    }
 
    @Get('forzar-vencidos')
    forzarVencidos() {
        return this.turnoService.eliminarVencidos();
    }
 
    @Get('paciente/:idPaciente')
    obtenerPorPaciente(@Param('idPaciente', ParseIntPipe) idPaciente: number) {
        return this.turnoService.obtenerPorPaciente(idPaciente);
    }
 
    @Get('historial/paciente/:idPaciente')
    obtenerHistorialPorPaciente(@Param('idPaciente', ParseIntPipe) idPaciente: number) {
        return this.turnoService.obtenerHistorialPorPaciente(idPaciente);
    }
 
    @Get('ocupados')
    obtenerOcupados(
        @Query('idUsuario', ParseIntPipe) idUsuario: number,
        @Query('fecha') fecha: string,
    ) {
        return this.turnoService.obtenerHorariosOcupados(idUsuario, fecha);
    }
 
    @Get(':id')
    obtenerPorId(@Param('id', ParseIntPipe) id: number) {
        return this.turnoService.obtenerPorId(id);
    }
 
    @Put(':id')
    actualizar(@Param('id', ParseIntPipe) id: number, @Body() datos: Partial<Turno>) {
        return this.turnoService.actualizar(id, datos);
    }
 
    @Put(':id/cancelar')
    cancelar(@Param('id', ParseIntPipe) id: number) {
        return this.turnoService.cancelar(id);
    }
 
    @Delete(':id')
    eliminar(@Param('id', ParseIntPipe) id: number) {
        return this.turnoService.eliminar(id);
    }
}