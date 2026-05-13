import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { HistorialClinico } from './entities/historial-clinico.entity';
import { HistorialClinicoService } from './historial.clinico.services';
import { HistorialClinicoController } from './historial-clinico.controller';

@Module({
    imports: [TypeOrmModule.forFeature([HistorialClinico])],
    controllers: [HistorialClinicoController],
    providers: [HistorialClinicoService],
    exports: [HistorialClinicoService],
})
export class HistorialClinicoModule {}