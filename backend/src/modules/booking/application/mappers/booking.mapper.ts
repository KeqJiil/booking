import {
  BookingEntity,
  IBookingDbData,
} from '../../domain/entities/booking.entity';

export class BookingMapper {
  static toEntity(data: IBookingDbData) {
    return BookingEntity.fromDB(data);
  }
}
