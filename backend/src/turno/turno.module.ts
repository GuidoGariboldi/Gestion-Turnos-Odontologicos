import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Turno } from './entities/turno.entity';
import { HistorialTurnos } from './historial-turno/historial-turnos.entity';
import { TurnoService } from './turno.service';
import { TurnoController } from './turno.controller';
import { TurnoScheduler } from './turno.scheduler';

@Module({
    imports: [TypeOrmModule.forFeature([Turno, HistorialTurnos])],
    controllers: [TurnoController],
    providers: [TurnoService, TurnoScheduler],
    exports: [TurnoService],
})
export class TurnoModule {}