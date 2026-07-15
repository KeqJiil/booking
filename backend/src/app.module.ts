import { MiddlewareConsumer, Module, NestModule } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import { StripeModule } from "@/infrastructure/payments/stripe/stripe.module";
import { IdempotencyModule } from "@modules/idempotency/idempotency.module";
import { UploadModule } from "@modules/upload/upload.module";
import { MinioModule } from "@/infrastructure/minio/minio.module";
import { EventModule } from "@/infrastructure/bullmq/bull.module";
import { CqrsModule } from "@nestjs/cqrs";
import { AuthModule } from "@modules/auth/auth.module";
import { UserModule } from "@modules/user/user.module";
import { BookingModule } from "@modules/booking/booking.module";
import { PropertyModule } from "@modules/property/property.module";
import { ReviewModule } from "@modules/review/review.module";
import { PropertyTypeModule } from "@modules/propertyType/propertyType.module";
import { PassportModule } from "@nestjs/passport";
import { BullModule } from "@nestjs/bullmq";
import { ScheduleModule } from "@nestjs/schedule";
import { LoggerModule } from "nestjs-pino";
import { ChatModule } from "@modules/chat/chat.module";
import { BillingModule } from "@modules/billing/billing.module";
import { MyJwtStrategy } from "@modules/auth/strategies/jwt.strategy";
import { IdempotencyInterceptor } from "@/common/interceptors/idempotency.interceptor";
import { RedisModule } from "@/infrastructure/redis/redis.module";
import { CorrelationMiddleware } from "@/common/middlewares/correlation-middleware.service";
import { CorrelationModule } from "@modules/correlations/correlation.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    RedisModule,
    StripeModule.forRootAsync(true),
    IdempotencyModule,
    UploadModule,
    MinioModule,
    EventModule,
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 15,
        },
      ],
    }),
    CqrsModule.forRoot(),
    AuthModule,
    UserModule,
    BookingModule,
    PropertyModule,
    ReviewModule,
    PropertyTypeModule,
    PassportModule.register({
      defaultStrategy: "myJwt",
      global: true,
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        connection: {
          url: config.getOrThrow<string>("REDIS_URL"),
        },
      }),
    }),
    ScheduleModule.forRoot(),
    LoggerModule.forRoot({
      pinoHttp: {
        transport: {
          target: "pino-pretty",
          options: {
            colorize: true,
            translateTime: "SYS:standard",
            ignore: "pid,hostname",
          },
        },
      },
    }),
    ChatModule,
    BillingModule,
    CorrelationModule,
  ],
  providers: [MyJwtStrategy, IdempotencyInterceptor],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationMiddleware).forRoutes("*");
  }
}
