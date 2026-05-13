import { Controller, Get, Post, Delete, Put, Body, Param, Query, ParseIntPipe, UseGuards, Request } from '@nestjs/common';
import { PacienteService } from './paciente.service';
import { CrearPacienteDto } from './dto/crear-paciente.dto';
import { AuthGuard } from '@nestjs/passport';
import { Paciente } from './entities/paciente.entity';

@UseGuards(AuthGuard('jwt'))
@Controller('paciente')
export class PacienteController {
    constructor(private readonly pacienteService: PacienteService) {}

    @Post()
    crear(@Body() dto: CrearPacienteDto, @Request() req) {
        return this.pacienteService.crear(dto, req.user.id);
    }

    @Get()
    obtenerTodos(@Request() req) {
        return this.pacienteService.obtenerTodos(req.user.id, req.user.rol);
    }

    @Get('buscar')
    buscar(@Query('q') query: string, @Request() req) {
        return this.pacienteService.buscar(query, req.user.id, req.user.rol);
    }

    @Get(':id')
    obtenerPorId(@Param('id', ParseIntPipe) id: number) {
        return this.pacienteService.obtenerPorId(id);
    }

    @Put(':id')
    actualizar(@Param('id', ParseIntPipe) id: number, @Body() datos: Partial<Paciente>) {
        return this.pacienteService.actualizar(id, datos);
    }

    @Delete(':id')
    eliminar(@Param('id', ParseIntPipe) id: number) {
        return this.pacienteService.eliminar(id);
    }

    @Post(':id/compartir')
    compartir(@Param('id', ParseIntPipe) id: number, @Body('compartido') compartido: boolean) {
        return this.pacienteService.compartir(id, compartido);
    }
}