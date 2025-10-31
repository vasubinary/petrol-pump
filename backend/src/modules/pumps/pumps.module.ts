import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { PumpsController } from './pumps.controller';
import { PumpsService } from './pumps.service';
import { Pump, PumpSchema } from '../../schemas/pump.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Pump.name, schema: PumpSchema }]),
  ],
  controllers: [PumpsController],
  providers: [PumpsService],
  exports: [PumpsService],
})
export class PumpsModule {}
