import { Controller, Get, Post, Body, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { HorarioService } from './horario.service';
import { CrearHorarioDto } from './dto/crear-horario.dto';

@UseGuards(AuthGuard('jwt'))
@Controller('horario')
export class HorarioController {
    constructor(private readonly horarioService: HorarioService) {}

    // Obtener horarios de un usuario
    @Get(':idUsuario')
    obtenerPorUsuario(@Param('idUsuario', ParseIntPipe) idUsuario: number) {
        return this.horarioService.obtenerPorUsuario(idUsuario);
    }

    // Guardar o actualizar horario de un día
    @Post(':idUsuario')
    guardar(
        @Param('idUsuario', ParseIntPipe) idUsuario: number,
        @Body() dto: CrearHorarioDto,
    ) {
        return this.horarioService.guardar(idUsuario, dto);
    }

    // Obtener horarios disponibles de un usuario en una fecha
    @Get(':idUsuario/disponibles')
    obtenerDisponibles(
        @Param('idUsuario', ParseIntPipe) idUsuario: number,
        @Query('fecha') fecha: string,
    ) {
        return this.horarioService.obtenerDisponibles(idUsuario, fecha);
    }
}