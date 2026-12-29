import { BadRequestException, Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { audit } from '../common/audit';
import { PrismaService } from '../database/prisma.service';
import { isOpen } from './hours';
import type { AreaInput, SettingsInput } from './shop.dto';

// The row is made by the migration and nothing deletes it
export const settings = (tx: Prisma.TransactionClient) => tx.shopSettings.findUniqueOrThrow({ where: { id: 1 } });

// What a visitor must know before ordering: hours, delivery areas with their fees, dollar rate, WhatsApp
@Injectable()
export class ShopService {
  constructor(private db: PrismaService) {}

  async get() {
    const [{ usdRate, opensAt, closesAt, whatsappMaarakeh, whatsappAbbasiyeh }, areas] = await Promise.all([
      settings(this.db),
      this.db.deliveryArea.findMany({ orderBy: { name: 'asc' } }),
    ]);
    const open = isOpen({ opensAt, closesAt });
    return { usdRate, opensAt, closesAt, whatsappMaarakeh, whatsappAbbasiyeh, areas, open };
  }

  async save(actorId: number, data: SettingsInput) {
    if (data.opensAt === data.closesAt) throw new BadRequestException('Opening and closing time are the same');
    await this.db.$transaction(async (tx) => {
      await tx.shopSettings.update({ where: { id: 1 }, data });
      await audit(tx, 'shop.settings', actorId);
    });
    return this.get();
  }

  addArea(actorId: number, data: AreaInput) {
    return this.db.$transaction(async (tx) => {
      const area = await tx.deliveryArea.create({ data });
      await audit(tx, 'area.created', actorId, area.id);
      return area;
    });
  }

  updateArea(actorId: number, id: number, data: AreaInput) {
    return this.db.$transaction(async (tx) => {
      const area = await tx.deliveryArea.update({ where: { id }, data });
      await audit(tx, 'area.updated', actorId, id);
      return area;
    });
  }

  removeArea(actorId: number, id: number) {
    return this.db.$transaction(async (tx) => {
      await tx.deliveryArea.delete({ where: { id } });
      await audit(tx, 'area.deleted', actorId, id);
      return { ok: true };
    });
  }
}
