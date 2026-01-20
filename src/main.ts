import { Logger, ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { NestFactory } from "@nestjs/core";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import session from "express-session";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger("Bootstrap");

  // Global Validation Pipe for class-validator DTOs
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  // CORS Configuration
  const corsOrigin = configService.get<string>("cors.origin") || "*";
  const corsCredentials =
    configService.get<boolean>("cors.credentials") || true;

  app.enableCors({
    origin: corsOrigin,
    credentials: corsCredentials,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
  });

  // Session Configuration for guest carts
  const sessionSecret = configService.get<string>("session.secret");
  const sessionCookieName =
    configService.get<string>("session.cookieName") || "ecommerce_sid";
  const sessionMaxAge = configService.get<number>("session.maxAge") || 86400000;
  const sessionSecureCookie =
    configService.get<boolean>("session.secureCookie") || false;

  if (sessionSecret) {
    app.use(
      session({
        secret: sessionSecret,
        name: sessionCookieName,
        resave: false,
        saveUninitialized: true,
        cookie: {
          secure: sessionSecureCookie,
          httpOnly: true,
          maxAge: sessionMaxAge,
          sameSite: "lax",
        },
      }),
    );
  }

  // Swagger Configuration
  const swaggerEnabled = configService.get<boolean>("swagger.enabled") ?? true;

  if (swaggerEnabled) {
    const swaggerTitle =
      configService.get<string>("swagger.title") || "E-Commerce API";
    const swaggerDescription =
      configService.get<string>("swagger.description") ||
      "Backend API for E-Commerce Platform";
    const swaggerVersion =
      configService.get<string>("swagger.version") || "1.0";
    const swaggerPath = configService.get<string>("swagger.path") || "api/docs";

    const config = new DocumentBuilder()
      .setTitle(swaggerTitle)
      .setDescription(swaggerDescription)
      .setVersion(swaggerVersion)
      .addBearerAuth(
        {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your Supabase access token",
        },
        "bearer",
      )
      .addTag("Products", "Product management endpoints")
      .addTag("Reviews", "Product review endpoints")
      .addTag("Cart", "Shopping cart endpoints")
      .build();

    const document = SwaggerModule.createDocument(app, config);
    SwaggerModule.setup(swaggerPath, app, document, {
      swaggerOptions: {
        persistAuthorization: true,
      },
    });

    logger.log(`Swagger documentation available at /${swaggerPath}`);
  }

  // Start server
  const port = configService.get<number>("port") || 3000;
  await app.listen(port);

  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Environment: ${configService.get<string>("nodeEnv")}`);
}

bootstrap().catch((error) => {
  const logger = new Logger("Bootstrap");
  logger.error("Failed to start application", error);
  process.exit(1);
});
