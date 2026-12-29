import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Req } from '@nestjs/common';
import { CurrentUser, Public, Roles } from '../auth/auth.guard';
import { AreaId, AreaInput, SettingsInput } from './shop.dto';
import { ShopService } from './shop.service';

type SignedIn = { user: CurrentUser };

@Controller('shop')
export class ShopController {
  constructor(private shop: ShopService) {}

  @Public()
  @Get()
  get() {
    return this.shop.get();
  }

  @Put()
  @Roles('ADMIN')
  save(@Req() { user }: SignedIn, @Body() data: SettingsInput) {
    return this.shop.save(user.id, data);
  }

  @Post('areas')
  @Roles('ADMIN')
  addArea(@Req() { user }: SignedIn, @Body() data: AreaInput) {
    return this.shop.addArea(user.id, data);
  }

  @Patch('areas/:id')
  @Roles('ADMIN')
  updateArea(@Req() { user }: SignedIn, @Param() { id }: AreaId, @Body() data: AreaInput) {
    return this.shop.updateArea(user.id, id, data);
  }

  @Delete('areas/:id')
  @Roles('ADMIN')
  removeArea(@Req() { user }: SignedIn, @Param() { id }: AreaId) {
    return this.shop.removeArea(user.id, id);
  }
}
