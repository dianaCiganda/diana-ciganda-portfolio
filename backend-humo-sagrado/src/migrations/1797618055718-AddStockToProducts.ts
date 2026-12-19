
import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class  AddStockToProducts1797618055718 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.addColumns('products', [
      new TableColumn({
        name: 'stock',
        type: 'int',
        isNullable: false,
        default: 0,
      }),
      new TableColumn({
        name: 'stockMinimo',
        type: 'int',
        isNullable: false,
        default: 5,
      }),
    ]);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropColumn('products', 'stockMinimo');
    await queryRunner.dropColumn('products', 'stock');
  }
}
