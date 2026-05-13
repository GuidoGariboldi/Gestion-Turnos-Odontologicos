import { Controller, Get, Post, Put, Param, Body, ParseIntPipe, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { HistorialClinicoService } from './historial.clinico.services';
import { HistorialClinico } from './entities/historial-clinico.entity';

@UseGuards(AuthGuard('jwt'))
@Controller('historial-clinico')
export class HistorialClinicoController {
    constructor(private readonly historialService: HistorialClinicoService) {}

    @Get(':idPaciente')
    obtener(@Param('idPaciente', ParseIntPipe) idPaciente: number) {
        return this.historialService.obtenerPorPaciente(idPaciente);
    }

    @Post(':idPaciente')
    crear(@Param('idPaciente', ParseIntPipe) idPaciente: number, @Body() datos: Partial<HistorialClinico>) {
        return this.historialService.crear(idPaciente, datos);
    }

    @Put(':idPaciente')
    actualizar(@Param('idPaciente', ParseIntPipe) idPaciente: number, @Body() datos: Partial<HistorialClinico>) {
        return this.historialService.actualizar(idPaciente, datos);
    }
}