import { Controller, Get, Post, Body, Param, Delete, Put, ParseIntPipe, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsuarioService } from './usuario.service';
import { Usuario } from './entities/usuario.entity';
import { CrearUsuarioDto } from './dto/crear-usuario.dto';

@Controller('usuario')
export class UsuarioController {
    constructor(private readonly usuarioService: UsuarioService) {}

    @Post()
    create(@Body() usuario: CrearUsuarioDto): Promise<Usuario> {
        return this.usuarioService.crearUsuario(usuario);
    }

    @Get()
    @UseGuards(AuthGuard('jwt'))
    findAll(): Promise<Usuario[]> {
        return this.usuarioService.obtenerTodos();
    }

    @Get(':id')
    @UseGuards(AuthGuard('jwt'))
    findOne(@Param('id', ParseIntPipe) id: number): Promise<Usuario> {
        return this.usuarioService.obtenerUsuarioPorId(id);
    }

    @Put(':id')
    @UseGuards(AuthGuard('jwt'))
    update(@Param('id', ParseIntPipe) id: number, @Body() usuario: Usuario): Promise<Usuario> {
        return this.usuarioService.actualizarUsuario(id, usuario);
    }

    @Delete(':id')
    @UseGuards(AuthGuard('jwt'))
    delete(@Param('id', ParseIntPipe) id: number): Promise<{ mensaje: string }> {
        return this.usuarioService.eliminarUsuario(id);
    }
}