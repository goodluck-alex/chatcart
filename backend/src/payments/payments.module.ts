import { Module } from '@nestjs/common';
import { PaymentsController } from './payments.controller';
import { PaymentsService } from './payments.service';
import { MtnMomoService } from './providers/mtn-momo.service';
import { AirtelService } from './providers/airtel.service';
import { FlutterwaveService } from './providers/flutterwave.service';

@Module({
  controllers: [PaymentsController],
  providers: [PaymentsService, MtnMomoService, AirtelService, FlutterwaveService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
