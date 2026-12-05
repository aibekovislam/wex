import { Controller, Get, Module } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthModule } from './auth/auth.module';
import { EnvironmentModule } from './config/environment';
import { DatabaseModule } from './database/database.module';
import { WorkspaceModule } from './workspace/workspace.module';

@ApiTags('health')
@Controller('health')
class HealthController {
  @Get()
  health() {
    return { status: 'ok' };
  }
}

@Module({
  imports: [EnvironmentModule, DatabaseModule, AuthModule, WorkspaceModule],
  controllers: [HealthController],
})
export class AppModule {}
