import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { TurnoService } from './turno.service';

@Injectable()
export class TurnoScheduler {
    constructor(private readonly turnoService: TurnoService) {}

    @Cron('*/30 * * * *') // corre cada 30 minutos
    async eliminarTurnosVencidos() {
        console.log('Verificando turnos vencidos...');
        await this.turnoService.eliminarVencidos();
    }
}